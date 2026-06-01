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
      guest_phone,
      guest_id_type,
      guest_id_number,
      room_id,
      check_in,
      check_out,
      number_of_guests,
      special_requests,
    } = req.body;

    console.log("=== CREATE BOOKING REQUEST ===");
    console.log("Guest Name:", guest_name);
    console.log("Guest ID Type:", guest_id_type);
    console.log("Room ID received:", room_id, typeof room_id);

    const booking_id = generateBookingId();

    // Calculate total amount (basic calculation based on nights)
    const roomResult = await db.query(
      "SELECT id, price, room_number FROM rooms WHERE id = $1",
      [room_id],
    );

    console.log("Room query result:", roomResult.rows[0]);

    if (roomResult.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    const checkInDate = new Date(check_in);
    const checkOutDate = new Date(check_out);
    const nights = Math.ceil(
      (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24),
    );
    const total_amount = roomResult.rows[0].price * nights;

    // Store the actual room number, not the database ID
    const room_number = roomResult.rows[0].room_number;
    const room_db_id = roomResult.rows[0].id;

    console.log("Creating booking with:");
    console.log("  booking_id:", booking_id);
    console.log("  guest_name:", guest_name);
    console.log("  room_id (storing room_number):", room_number);
    console.log("  room_db_id (for status update):", room_db_id);
    console.log("  total_amount:", total_amount);

    const result = await db.query(
      `INSERT INTO bookings 
       (booking_id, guest_name, guest_phone, guest_id_type, guest_id_number, room_id, check_in, check_out, 
        number_of_guests, special_requests, total_amount, created_by, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'confirmed') 
       RETURNING *`,
      [
        booking_id,
        guest_name,
        guest_phone,
        guest_id_type,
        guest_id_number,
        room_db_id, // Store database ID, not room_number
        check_in,
        check_out,
        number_of_guests,
        special_requests,
        total_amount,
        req.user.id,
      ],
    );

    console.log("Booking created:", result.rows[0]);

    // Update room status to reserved using database ID
    await db.query("UPDATE rooms SET status = $1 WHERE id = $2", [
      "reserved",
      room_db_id,
    ]);

    console.log(
      "Room status updated to 'reserved' for room_number:",
      room_number,
    );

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
      guest_phone,
      guest_id_type,
      guest_id_number,
      check_in,
      check_out,
      number_of_guests,
      special_requests,
    } = req.body;

    const result = await db.query(
      `UPDATE bookings 
       SET guest_name = $1, guest_phone = $2, guest_id_type = $3, guest_id_number = $4, 
           check_in = $5, check_out = $6, number_of_guests = $7, special_requests = $8, 
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $9 
       RETURNING *`,
      [
        guest_name,
        guest_phone,
        guest_id_type,
        guest_id_number,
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
       SET status = 'checked-in', 
           actual_check_in = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP 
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
       SET status = 'checked-out', actual_check_out = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP 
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

// Delete booking
exports.deleteBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if booking exists and get its status
    const bookingCheck = await db.query(
      "SELECT status, room_id FROM bookings WHERE id = $1",
      [id],
    );

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Prevent deletion of checked-in or checked-out bookings
    if (
      bookingCheck.rows[0].status === "checked-in" ||
      bookingCheck.rows[0].status === "checked-out"
    ) {
      return res.status(400).json({
        message: "Cannot delete bookings that are checked-in or checked-out",
      });
    }

    const result = await db.query(
      "DELETE FROM bookings WHERE id = $1 RETURNING *",
      [id],
    );

    // Update room status to available if booking had a room
    if (result.rows[0].room_id) {
      await db.query("UPDATE rooms SET status = $1 WHERE id = $2", [
        "available",
        result.rows[0].room_id,
      ]);
    }

    res.json({
      success: true,
      message: "Booking deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
