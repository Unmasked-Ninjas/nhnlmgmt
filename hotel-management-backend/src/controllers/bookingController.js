const db = require("../config/database");

// Generate booking ID
const generateBookingId = () => {
  return "BK" + Date.now().toString().slice(-8);
};

// Get all bookings
exports.getAllBookings = async (req, res, next) => {
  try {
    const { status } = req.query;

    let query = `
      SELECT b.*, r.room_number, r.room_type 
      FROM bookings b
      LEFT JOIN rooms r ON b.room_id = r.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      params.push(status);
      query += ` AND b.status = $${params.length}`;
    }

    query += " ORDER BY b.created_at DESC";

    const result = await db.query(query, params);

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// Get booking by ID
exports.getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT b.*, r.room_number, r.room_type, r.price 
       FROM bookings b
       LEFT JOIN rooms r ON b.room_id = r.id
       WHERE b.id = $1`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Create booking
exports.createBooking = async (req, res, next) => {
  try {
    const {
      guest_name,
      guest_email,
      guest_phone,
      room_id,
      check_in,
      check_out,
      number_of_guests,
      special_requests,
    } = req.body;

    const booking_id = generateBookingId();

    // Calculate total amount (basic calculation based on nights)
    const roomResult = await db.query("SELECT price FROM rooms WHERE id = $1", [
      room_id,
    ]);
    if (roomResult.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    const checkInDate = new Date(check_in);
    const checkOutDate = new Date(check_out);
    const nights = Math.ceil(
      (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24),
    );
    const total_amount = roomResult.rows[0].price * nights;

    const result = await db.query(
      `INSERT INTO bookings 
       (booking_id, guest_name, guest_email, guest_phone, room_id, check_in, check_out, 
        number_of_guests, special_requests, total_amount, created_by, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'confirmed') 
       RETURNING *`,
      [
        booking_id,
        guest_name,
        guest_email,
        guest_phone,
        room_id,
        check_in,
        check_out,
        number_of_guests,
        special_requests,
        total_amount,
        req.user.id,
      ],
    );

    // Update room status to reserved
    await db.query("UPDATE rooms SET status = $1 WHERE id = $2", [
      "reserved",
      room_id,
    ]);

    res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Update booking
exports.updateBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      guest_name,
      guest_email,
      guest_phone,
      check_in,
      check_out,
      number_of_guests,
      special_requests,
    } = req.body;

    const result = await db.query(
      `UPDATE bookings 
       SET guest_name = $1, guest_email = $2, guest_phone = $3, check_in = $4, 
           check_out = $5, number_of_guests = $6, special_requests = $7, 
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $8 
       RETURNING *`,
      [
        guest_name,
        guest_email,
        guest_phone,
        check_in,
        check_out,
        number_of_guests,
        special_requests,
        id,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Check-in
exports.checkIn = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `UPDATE bookings 
       SET status = 'checked-in', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 AND status = 'confirmed'
       RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Booking not found or already checked-in" });
    }

    // Update room status to occupied
    await db.query("UPDATE rooms SET status = $1 WHERE id = $2", [
      "occupied",
      result.rows[0].room_id,
    ]);

    res.json({
      success: true,
      message: "Check-in successful",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Check-out
exports.checkOut = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `UPDATE bookings 
       SET status = 'checked-out', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 AND status = 'checked-in'
       RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Booking not found or not checked-in" });
    }

    // Update room status to available
    await db.query("UPDATE rooms SET status = $1 WHERE id = $2", [
      "available",
      result.rows[0].room_id,
    ]);

    res.json({
      success: true,
      message: "Check-out successful",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Cancel booking
exports.cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `UPDATE bookings 
       SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 AND status IN ('pending', 'confirmed')
       RETURNING *`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Cannot cancel this booking" });
    }

    // Update room status to available
    await db.query("UPDATE rooms SET status = $1 WHERE id = $2", [
      "available",
      result.rows[0].room_id,
    ]);

    res.json({
      success: true,
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    next(error);
  }
};
