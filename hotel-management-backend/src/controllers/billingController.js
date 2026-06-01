const db = require("../config/database");

// Get all occupied rooms for checkout
exports.getOccupiedRoomsForCheckout = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT 
        r.id as room_id,
        r.room_number,
        r.room_type,
        r.price as room_price,
        b.id as booking_id,
        b.booking_id as booking_number,
        b.guest_name,
        b.guest_phone,
        b.guest_id_type,
        b.guest_id_number,
        b.check_in,
        b.check_out,
        b.number_of_guests,
        b.status as booking_status
       FROM rooms r
       INNER JOIN bookings b ON r.id = b.room_id
       WHERE r.status = 'occupied' 
       AND b.status = 'checked-in'
       ORDER BY r.room_number`,
    );

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// Get walk-in KOTs for checkout
exports.getWalkinKotsForCheckout = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT
        k.id as kot_id,
        k.kot_number,
        k.total_amount,
        k.status,
        k.created_at,
        k.walkin_name,
        u.name as created_by_name
       FROM kot k
       LEFT JOIN users u ON k.created_by = u.id
       LEFT JOIN billing b ON b.kot_id = k.id
       WHERE k.guest_type = 'walkin'
       AND k.status != 'cancelled'
       AND b.id IS NULL
       ORDER BY k.created_at DESC`,
    );

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to calculate invoice data
const calculateInvoice = async (bookingId) => {
  console.log("calculateInvoice called with:", bookingId);

  // Get booking details with room info
  const bookingResult = await db.query(
    `SELECT 
      b.*,
      r.room_number,
      r.room_type,
      r.price as room_price
     FROM bookings b
     INNER JOIN rooms r ON b.room_id = r.id
     WHERE b.id = $1`,
    [bookingId],
  );

  console.log("Query returned rows:", bookingResult.rows.length);

  if (bookingResult.rows.length === 0) {
    console.log("No booking found for ID:", bookingId);
    return null;
  }

  const booking = bookingResult.rows[0];

  // Calculate number of nights based on actual checkout (or today for in-progress)
  const checkInDate = new Date(booking.check_in);
  const scheduledCheckOutDate = new Date(booking.check_out);
  const actualCheckoutAt = booking.actual_check_out
    ? new Date(booking.actual_check_out)
    : new Date();
  const actualCheckoutDate = new Date(actualCheckoutAt);

  // Set time to midnight for accurate day calculation
  checkInDate.setHours(0, 0, 0, 0);
  actualCheckoutDate.setHours(0, 0, 0, 0);

  // Calculate nights from check-in to TODAY (actual checkout)
  // Use floor to count complete nights (midnights crossed)
  const calculatedNights = Math.floor(
    (actualCheckoutDate - checkInDate) / (1000 * 60 * 60 * 24),
  );

  // Check for late checkout (after 12:00 PM cutoff time)
  const checkoutHour = actualCheckoutAt.getHours();
  const checkoutMinute = actualCheckoutAt.getMinutes();
  const checkoutTimeInMinutes = checkoutHour * 60 + checkoutMinute;
  const cutoffTimeInMinutes = 12 * 60; // 12:00 PM

  // Set scheduled checkout to midnight for comparison
  scheduledCheckOutDate.setHours(0, 0, 0, 0);

  // Calculate total nights: if checking out after 12:00 PM, count that day as a full night
  // Otherwise, only count complete midnights crossed
  const isAfterNoon = checkoutTimeInMinutes > cutoffTimeInMinutes;
  const additionalNight = isAfterNoon ? 1 : 0;
  const totalNights = Math.max(1, calculatedNights + additionalNight);

  // Calculate room charges - ensure all values are numbers
  const roomPricePerNight = parseFloat(booking.room_price);
  const roomCharges = roomPricePerNight * totalNights;

  // Log checkout information
  console.log(`Checkout Calculation for Booking ${booking.booking_id}:`);
  console.log(
    `  Checkout Time: ${checkoutHour}:${checkoutMinute.toString().padStart(2, "0")}`,
  );
  console.log(`  Midnights Crossed: ${calculatedNights}`);
  console.log(
    `  Checkout After Noon: ${isAfterNoon ? "Yes (+1 night)" : "No"}`,
  );
  console.log(`  Total Nights Billed: ${totalNights}`);
  console.log(`  Total Room Charges: ₹${roomCharges}`);

  // Get all KOT charges for this booking
  const kotResult = await db.query(
    `SELECT 
      k.id,
      k.kot_number,
      k.total_amount,
      k.created_at,
      k.status
     FROM kot k
     WHERE k.booking_id = $1 AND k.status != 'cancelled'
     ORDER BY k.created_at`,
    [bookingId],
  );

  const kotItemsResult = await db.query(
    `SELECT
      k.kot_number,
      ki.item_name,
      ki.quantity,
      ki.price,
      ki.subtotal
     FROM kot_items ki
     INNER JOIN kot k ON k.id = ki.kot_id
     WHERE k.booking_id = $1 AND k.status != 'cancelled'
     ORDER BY k.created_at, ki.id`,
    [bookingId],
  );

  const kotCharges = kotResult.rows.reduce(
    (sum, kot) => sum + parseFloat(kot.total_amount || 0),
    0,
  );

  // Calculate total (room charges + KOT charges only, no tax)
  const total = roomCharges + kotCharges;

  // Prepare invoice data
  return {
    booking: {
      id: booking.id,
      booking_id: booking.booking_id,
      guest_name: booking.guest_name,
      guest_phone: booking.guest_phone,
      guest_id_type: booking.guest_id_type,
      guest_id_number: booking.guest_id_number,
      room_number: booking.room_number,
      room_type: booking.room_type,
      check_in: booking.check_in,
      check_out: booking.check_out,
      actual_checkout: actualCheckoutAt.toISOString(),
      nights: totalNights,
      checkout_after_noon: isAfterNoon,
      checkout_time: actualCheckoutAt.toLocaleTimeString("en-US", {
        hour12: false,
      }),
    },
    charges: {
      room_charges: parseFloat(roomCharges.toFixed(2)),
      kot_charges: parseFloat(kotCharges.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
    },
    kot_summary: kotResult.rows,
    kot_line_items: kotItemsResult.rows,
  };
};

// Helper function to calculate walk-in invoice data
const calculateWalkinInvoice = async (kotId) => {
  const kotResult = await db.query(
    `SELECT
      k.id,
      k.kot_number,
      k.total_amount,
      k.created_at,
      k.status,
      k.walkin_name
     FROM kot k
     WHERE k.id = $1 AND k.guest_type = 'walkin' AND k.status != 'cancelled'`,
    [kotId],
  );

  if (kotResult.rows.length === 0) {
    return null;
  }

  const kot = kotResult.rows[0];
  const kotCharges = parseFloat(kot.total_amount || 0);
  const total = kotCharges;

  const kotItemsResult = await db.query(
    `SELECT
      k.kot_number,
      ki.item_name,
      ki.quantity,
      ki.price,
      ki.subtotal
     FROM kot_items ki
     INNER JOIN kot k ON k.id = ki.kot_id
     WHERE k.id = $1
     ORDER BY ki.id`,
    [kotId],
  );

  return {
    guest_type: "walkin",
    walkin: {
      kot_id: kot.id,
      kot_number: kot.kot_number,
      guest_name: kot.walkin_name || "Walk-in",
      created_at: kot.created_at,
    },
    charges: {
      room_charges: 0,
      kot_charges: parseFloat(kotCharges.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
    },
    kot_summary: [
      {
        id: kot.id,
        kot_number: kot.kot_number,
        total_amount: kot.total_amount,
        created_at: kot.created_at,
        status: kot.status,
      },
    ],
    kot_line_items: kotItemsResult.rows,
  };
};

// Get checkout invoice for a specific booking
exports.getCheckoutInvoice = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    console.log("getCheckoutInvoice called with bookingId:", bookingId);
    console.log("Type of bookingId:", typeof bookingId);

    const invoice = await calculateInvoice(bookingId);

    console.log("Invoice result:", invoice ? "Found" : "Not found");

    if (!invoice) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error("Error in getCheckoutInvoice:", error);
    next(error);
  }
};

// Get checkout invoice for a walk-in KOT
exports.getWalkinCheckoutInvoice = async (req, res, next) => {
  try {
    const { kotId } = req.params;

    const invoice = await calculateWalkinInvoice(kotId);

    if (!invoice) {
      return res.status(404).json({ message: "Walk-in KOT not found" });
    }

    res.json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
};

// Process checkout and create bill
exports.processCheckout = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod, transactionId } = req.body;

    // Get invoice data
    const invoice = await calculateInvoice(bookingId);

    if (!invoice) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Generate invoice number
    const invoiceNumber = "INV" + Date.now().toString().slice(-8);

    // Create billing record
    const billingResult = await db.query(
      `INSERT INTO billing 
       (invoice_number, booking_id, room_charges, service_charges, kot_charges, 
        tax, total_amount, payment_method, payment_status, transaction_id, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        invoiceNumber,
        bookingId,
        invoice.charges.room_charges,
        0, // service_charges
        invoice.charges.kot_charges,
        0, // tax (not applied)
        invoice.charges.total,
        paymentMethod,
        "paid",
        transactionId || null,
        req.user.id,
      ],
    );

    // Update booking status to checked-out and set actual checkout timestamp
    await db.query(
      `UPDATE bookings 
       SET status = 'checked-out', actual_check_out = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [bookingId],
    );

    // Update room status to available
    const bookingData = await db.query(
      "SELECT room_id FROM bookings WHERE id = $1",
      [bookingId],
    );
    if (bookingData.rows.length > 0) {
      await db.query("UPDATE rooms SET status = $1 WHERE id = $2", [
        "available",
        bookingData.rows[0].room_id,
      ]);
    }

    res.json({
      success: true,
      message: "Checkout successful",
      data: {
        invoice: billingResult.rows[0],
        booking: invoice.booking,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Process checkout for walk-in KOTs
exports.processWalkinCheckout = async (req, res, next) => {
  try {
    const { kotId, paymentMethod, transactionId } = req.body;

    const existingBill = await db.query(
      "SELECT id FROM billing WHERE kot_id = $1",
      [kotId],
    );

    if (existingBill.rows.length > 0) {
      return res.status(400).json({ message: "Walk-in KOT already billed" });
    }

    const invoice = await calculateWalkinInvoice(kotId);

    if (!invoice) {
      return res.status(404).json({ message: "Walk-in KOT not found" });
    }

    const invoiceNumber = "INV" + Date.now().toString().slice(-8);

    const billingResult = await db.query(
      `INSERT INTO billing
       (invoice_number, booking_id, kot_id, room_charges, service_charges, kot_charges,
        tax, total_amount, payment_method, payment_status, transaction_id, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        invoiceNumber,
        null,
        kotId,
        0,
        0,
        invoice.charges.kot_charges,
        0,
        invoice.charges.total,
        paymentMethod,
        "paid",
        transactionId || null,
        req.user.id,
      ],
    );

    res.json({
      success: true,
      message: "Checkout successful",
      data: {
        invoice: billingResult.rows[0],
        walkin: invoice.walkin,
      },
    });
  } catch (error) {
    next(error);
  }
};
