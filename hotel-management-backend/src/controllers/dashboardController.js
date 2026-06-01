const db = require("../config/database");

// Get dashboard statistics
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Get room statistics
    const roomStats = await db.query(`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'occupied') AS occupied_rooms,
        COUNT(*) FILTER (WHERE status = 'available') AS available_rooms
      FROM rooms
    `);

    // Get today's check-ins (bookings that were actually checked in today)
    const todayCheckIns = await db.query(`
      SELECT COUNT(*) as count
      FROM bookings
      WHERE DATE(updated_at) = CURRENT_DATE 
        AND status IN ('checked-in', 'checked-out')
        AND check_in <= CURRENT_DATE
    `);

    // Get today's check-outs (bookings that were actually checked out today)
    const todayCheckOuts = await db.query(`
      SELECT COUNT(*) as count
      FROM bookings
      WHERE DATE(updated_at) = CURRENT_DATE 
        AND status = 'checked-out'
    `);

    console.log("Dashboard Stats Debug:");
    console.log("Today Check-ins:", todayCheckIns.rows[0]);
    console.log("Today Check-outs:", todayCheckOuts.rows[0]);
    console.log("Current Date:", new Date().toISOString());

    // Get total revenue (sum of all completed bookings)
    const revenueResult = await db.query(`
      SELECT COALESCE(SUM(total_amount), 0) as total_revenue
      FROM bookings
      WHERE status = 'checked-out'
    `);

    // Get recent activities (last 10 activities from bookings, kot, and inventory)
    const recentActivities = await db.query(`
      (
        SELECT 
          'booking' as type,
          b.id,
          CONCAT('New booking for Room ', r.room_number) as message,
          b.created_at as timestamp
        FROM bookings b
        LEFT JOIN rooms r ON b.room_id = r.id
        ORDER BY b.created_at DESC
        LIMIT 5
      )
      UNION ALL
      (
        SELECT 
          'checkout' as type,
          b.id,
          CONCAT('Guest checked out from Room ', r.room_number) as message,
          b.updated_at as timestamp
        FROM bookings b
        LEFT JOIN rooms r ON b.room_id = r.id
        WHERE b.status = 'checked-out'
        ORDER BY b.updated_at DESC
        LIMIT 3
      )
      UNION ALL
      (
        SELECT 
          'kot' as type,
          k.id,
          CONCAT('KOT created for Room ', r.room_number) as message,
          k.created_at as timestamp
        FROM kot k
        LEFT JOIN rooms r ON k.room_id = r.id
        ORDER BY k.created_at DESC
        LIMIT 2
      )
      ORDER BY timestamp DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      data: {
        occupiedRooms: parseInt(roomStats.rows[0].occupied_rooms) || 0,
        availableRooms: parseInt(roomStats.rows[0].available_rooms) || 0,
        todayCheckIns: parseInt(todayCheckIns.rows[0].count) || 0,
        todayCheckOuts: parseInt(todayCheckOuts.rows[0].count) || 0,
        totalRevenue: parseFloat(revenueResult.rows[0].total_revenue) || 0,
        recentActivities: recentActivities.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};
