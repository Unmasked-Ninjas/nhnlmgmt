const db = require("../config/database");

// Get all rooms
exports.getAllRooms = async (req, res, next) => {
  try {
    const { status, type } = req.query;

    let query = "SELECT * FROM rooms WHERE 1=1";
    const params = [];

    if (status) {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    if (type) {
      params.push(type);
      query += ` AND room_type = $${params.length}`;
    }

    query += " ORDER BY room_number";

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

// Get room by ID
exports.getRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query("SELECT * FROM rooms WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Create room
exports.createRoom = async (req, res, next) => {
  try {
    const {
      room_number,
      room_type,
      price,
      floor,
      capacity,
      amenities,
      description,
    } = req.body;

    const result = await db.query(
      `INSERT INTO rooms (room_number, room_type, price, floor, capacity, amenities, description) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [room_number, room_type, price, floor, capacity, amenities, description],
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Update room
exports.updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      room_number,
      room_type,
      price,
      floor,
      capacity,
      amenities,
      description,
      status,
    } = req.body;

    const result = await db.query(
      `UPDATE rooms 
       SET room_number = $1, room_type = $2, price = $3, floor = $4, 
           capacity = $5, amenities = $6, description = $7, status = $8, 
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $9 
       RETURNING *`,
      [
        room_number,
        room_type,
        price,
        floor,
        capacity,
        amenities,
        description,
        status,
        id,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Delete room
exports.deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      "DELETE FROM rooms WHERE id = $1 RETURNING *",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({
      success: true,
      message: "Room deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Check room availability
exports.checkAvailability = async (req, res, next) => {
  try {
    const { check_in, check_out } = req.query;

    const result = await db.query(
      `SELECT r.* FROM rooms r
       WHERE r.status = 'available' 
       AND r.id NOT IN (
         SELECT room_id FROM bookings 
         WHERE status IN ('confirmed', 'checked-in')
         AND (
           (check_in <= $1 AND check_out >= $1) OR
           (check_in <= $2 AND check_out >= $2) OR
           (check_in >= $1 AND check_out <= $2)
         )
       )
       ORDER BY r.room_number`,
      [check_in, check_out],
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
