const db = require("../config/database");

// Generate KOT number
const generateKOTNumber = () => {
  return "KOT" + Date.now().toString().slice(-8);
};

// Get all KOTs
exports.getAllKOTs = async (req, res, next) => {
  try {
    const { status } = req.query;

    let query = `
      SELECT k.*, r.room_number, u.name as created_by_name,
             COALESCE(b.guest_name, k.walkin_name) AS guest_name
      FROM kot k
      LEFT JOIN rooms r ON k.room_id = r.id
      LEFT JOIN users u ON k.created_by = u.id
      LEFT JOIN bookings b ON k.booking_id = b.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      params.push(status);
      query += ` AND k.status = $${params.length}`;
    }

    query += " ORDER BY k.created_at DESC";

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

// Get KOT by ID
exports.getKOTById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const kotResult = await db.query(
      `SELECT k.*, r.room_number, u.name as created_by_name,
              COALESCE(b.guest_name, k.walkin_name) AS guest_name
       FROM kot k
       LEFT JOIN rooms r ON k.room_id = r.id
       LEFT JOIN users u ON k.created_by = u.id
       LEFT JOIN bookings b ON k.booking_id = b.id
       WHERE k.id = $1`,
      [id],
    );

    if (kotResult.rows.length === 0) {
      return res.status(404).json({ message: "KOT not found" });
    }

    // Get KOT items
    const itemsResult = await db.query(
      "SELECT * FROM kot_items WHERE kot_id = $1",
      [id],
    );

    const kot = {
      ...kotResult.rows[0],
      items: itemsResult.rows,
    };

    res.json({
      success: true,
      data: kot,
    });
  } catch (error) {
    next(error);
  }
};

// Get all menu items
exports.getMenuItems = async (req, res, next) => {
  try {
    const result = await db.query(
      "SELECT * FROM menu_items WHERE available = true ORDER BY category, name",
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

// Get occupied rooms
exports.getOccupiedRooms = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT r.id, r.room_number, r.room_type, b.guest_name
       FROM rooms r
       LEFT JOIN bookings b ON r.id = b.room_id AND b.status = 'checked-in'
       WHERE r.status = 'occupied'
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

// Create KOT
exports.createKOT = async (req, res, next) => {
  try {
    const { room_id, items, guest_type, walkin_name } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items selected" });
    }

    const normalizedGuestType = guest_type === "walkin" ? "walkin" : "booking";
    let booking_id = null;
    let finalRoomId = room_id || null;

    const kot_number = generateKOTNumber();

    if (normalizedGuestType === "booking") {
      if (!finalRoomId) {
        return res.status(400).json({ message: "Room is required" });
      }

      // Get the booking_id for the room
      const bookingResult = await db.query(
        `SELECT id FROM bookings 
         WHERE room_id = $1 AND status = 'checked-in' 
         ORDER BY created_at DESC 
         LIMIT 1`,
        [finalRoomId],
      );

      if (bookingResult.rows.length === 0) {
        return res
          .status(400)
          .json({ message: "No active booking for selected room" });
      }

      booking_id = bookingResult.rows[0].id;
    } else {
      finalRoomId = null;
    }

    // Calculate total amount
    let total_amount = 0;
    items.forEach((item) => {
      total_amount += item.price * item.quantity;
    });

    // Create KOT
    const kotResult = await db.query(
      `INSERT INTO kot (kot_number, room_id, booking_id, guest_type, walkin_name, status, total_amount, created_by)
       VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7)
       RETURNING *`,
      [
        kot_number,
        finalRoomId,
        booking_id,
        normalizedGuestType,
        walkin_name || null,
        total_amount,
        req.user.id,
      ],
    );

    const kot = kotResult.rows[0];

    // Insert KOT items
    for (const item of items) {
      await db.query(
        `INSERT INTO kot_items (kot_id, menu_item_id, item_name, quantity, price, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          kot.id,
          item.id,
          item.name,
          item.quantity,
          item.price,
          item.price * item.quantity,
        ],
      );
    }

    res.status(201).json({
      success: true,
      data: kot,
    });
  } catch (error) {
    next(error);
  }
};

// Update KOT status
exports.updateKOTStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await db.query(
      `UPDATE kot 
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "KOT not found" });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Update KOT
exports.updateKOT = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { room_id, items, guest_type, walkin_name } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items selected" });
    }

    const normalizedGuestType = guest_type === "walkin" ? "walkin" : "booking";
    let booking_id = null;
    let finalRoomId = room_id || null;

    if (normalizedGuestType === "booking") {
      if (!finalRoomId) {
        return res.status(400).json({ message: "Room is required" });
      }

      // Get the booking_id for the room
      const bookingResult = await db.query(
        `SELECT id FROM bookings 
         WHERE room_id = $1 AND status = 'checked-in' 
         ORDER BY created_at DESC 
         LIMIT 1`,
        [finalRoomId],
      );

      if (bookingResult.rows.length === 0) {
        return res
          .status(400)
          .json({ message: "No active booking for selected room" });
      }

      booking_id = bookingResult.rows[0].id;
    } else {
      finalRoomId = null;
    }

    // Calculate total amount
    let total_amount = 0;
    items.forEach((item) => {
      total_amount += item.price * item.quantity;
    });

    // Update KOT
    const kotResult = await db.query(
      `UPDATE kot 
       SET room_id = $1, booking_id = $2, guest_type = $3, walkin_name = $4, total_amount = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [
        finalRoomId,
        booking_id,
        normalizedGuestType,
        walkin_name || null,
        total_amount,
        id,
      ],
    );

    if (kotResult.rows.length === 0) {
      return res.status(404).json({ message: "KOT not found" });
    }

    const kot = kotResult.rows[0];

    // Delete existing KOT items
    await db.query("DELETE FROM kot_items WHERE kot_id = $1", [id]);

    // Insert new KOT items
    for (const item of items) {
      await db.query(
        `INSERT INTO kot_items (kot_id, menu_item_id, item_name, quantity, price, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          kot.id,
          item.id,
          item.name,
          item.quantity,
          item.price,
          item.price * item.quantity,
        ],
      );
    }

    res.json({
      success: true,
      message: "KOT updated successfully",
      data: kot,
    });
  } catch (error) {
    next(error);
  }
};

// Delete KOT
exports.deleteKOT = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if KOT exists and get its status
    const kotCheck = await db.query("SELECT status FROM kot WHERE id = $1", [
      id,
    ]);

    if (kotCheck.rows.length === 0) {
      return res.status(404).json({ message: "KOT not found" });
    }

    // Prevent deletion of completed KOTs
    if (kotCheck.rows[0].status === "completed") {
      return res.status(400).json({
        message: "Cannot delete completed KOTs",
      });
    }

    const result = await db.query("DELETE FROM kot WHERE id = $1 RETURNING *", [
      id,
    ]);

    res.json({
      success: true,
      message: "KOT deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
