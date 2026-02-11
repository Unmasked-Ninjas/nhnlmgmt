# Hotel Management System - Backend

Node.js and Express backend API with PostgreSQL database for the Hotel Management System.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Room Management**: CRUD operations for hotel rooms
- **Booking Management**: Handle reservations, check-ins, and check-outs
- **KOT System**: Kitchen Order Ticket management
- **Inventory Management**: Track stock levels
- **Billing System**: Invoice generation and payment processing
- **User Management**: Manage staff and users

## Tech Stack

- **Node.js** & **Express.js**
- **PostgreSQL** database
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** enabled

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. Clone the repository and navigate to backend:

```bash
cd hotel-management-backend
```

2. Install dependencies:

```bash
npm install
```

3. Create PostgreSQL database:

```sql
CREATE DATABASE hotel_management;
```

4. Configure environment variables:

```bash
cp .env.example .env
```

Edit `.env` file with your database credentials:

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_management
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
```

5. Run database schema:

```bash
psql -U postgres -d hotel_management -f src/database/schema.sql
```

## Running the Application

### Development mode (with auto-reload):

```bash
npm run dev
```

### Production mode:

```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/password` - Update password (protected)

### Rooms

- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/:id` - Get room by ID
- `GET /api/rooms/availability` - Check room availability
- `POST /api/rooms` - Create room (admin/manager)
- `PUT /api/rooms/:id` - Update room (admin/manager)
- `DELETE /api/rooms/:id` - Delete room (admin)

### Bookings

- `GET /api/bookings` - Get all bookings
- `GET /api/bookings/:id` - Get booking by ID
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking
- `PATCH /api/bookings/:id/checkin` - Check-in
- `PATCH /api/bookings/:id/checkout` - Check-out
- `PATCH /api/bookings/:id/cancel` - Cancel booking

### KOT (Kitchen Order Tickets)

- `GET /api/kot` - Get all KOTs
- `GET /api/kot/:id` - Get KOT by ID
- `POST /api/kot` - Create KOT
- `PATCH /api/kot/:id/status` - Update KOT status

### Inventory

- `GET /api/inventory` - Get all inventory items
- `GET /api/inventory/low-stock` - Get low stock items
- `POST /api/inventory` - Create inventory item
- `PATCH /api/inventory/:id/stock` - Update stock

### Billing

- `GET /api/billing` - Get all bills
- `GET /api/billing/invoice/:id` - Get invoice
- `POST /api/billing` - Create bill
- `POST /api/billing/:id/payment` - Process payment

### Users

- `GET /api/users` - Get all users (admin/manager)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user (admin)
- `PUT /api/users/:id` - Update user (admin)

## Database Schema

The database includes the following tables:

- `users` - User accounts with roles
- `rooms` - Hotel room information
- `bookings` - Reservation records
- `menu_items` - Food menu for KOT
- `kot` - Kitchen Order Tickets
- `kot_items` - Items in each KOT
- `inventory` - Inventory items
- `billing` - Billing and payment records

## Default Admin Account

After running the schema, you can login with:

- **Email**: admin@hotel.com
- **Password**: admin123

**Important**: Change this password immediately in production!

## Project Structure

```
hotel-management-backend/
├── src/
│   ├── config/
│   │   └── database.js       # Database configuration
│   ├── controllers/          # Business logic
│   │   ├── authController.js
│   │   ├── roomController.js
│   │   └── bookingController.js
│   ├── middleware/           # Express middleware
│   │   ├── auth.js          # JWT authentication
│   │   └── errorHandler.js  # Error handling
│   ├── routes/              # API routes
│   │   ├── authRoutes.js
│   │   ├── roomRoutes.js
│   │   └── bookingRoutes.js
│   └── database/
│       └── schema.sql       # Database schema
├── .env                     # Environment variables
├── .gitignore
├── server.js               # Entry point
├── package.json
└── README.md
```

## Environment Variables

- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `DB_HOST` - PostgreSQL host
- `DB_PORT` - PostgreSQL port
- `DB_NAME` - Database name
- `DB_USER` - Database user
- `DB_PASSWORD` - Database password
- `JWT_SECRET` - Secret key for JWT
- `JWT_EXPIRE` - Token expiration time
- `CORS_ORIGIN` - Allowed CORS origin

## Error Handling

The API uses consistent error responses:

```json
{
  "success": false,
  "message": "Error message here"
}
```

## Security

- Passwords are hashed using bcryptjs
- JWT tokens for authentication
- Role-based access control
- CORS configuration
- SQL injection prevention with parameterized queries

## License

MIT
