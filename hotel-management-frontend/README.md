# Hotel Management System - Frontend

A comprehensive hotel management system built with React, featuring room management, bookings, KOT (Kitchen Order Tickets), inventory, billing, and user management.

## Features

- **User Authentication**: Secure login and registration system
- **Dashboard**: Overview of hotel operations with statistics and recent activities
- **Room Management**: Add, edit, view, and manage hotel rooms
- **Booking Management**: Handle reservations, check-ins, and check-outs
- **Kitchen Order Tickets (KOT)**: Manage food orders for rooms
- **Inventory Management**: Track inventory items with low stock alerts
- **Billing System**: Generate invoices and process payments
- **User Management**: Manage staff and user roles

## Tech Stack

- **React** 18.2.0
- **React Router DOM** 6.22.0
- **Axios** for API calls
- **Tailwind CSS** for styling
- **Context API** for state management

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd hotel-management-frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

4. Update the `.env` file with your API base URL:

```
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

### Running the Application

Start the development server:

```bash
npm start
```

The application will open at [http://localhost:3000](http://localhost:3000)

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Project Structure

```
hotel-management-frontend/
├── public/              # Static files
├── src/
│   ├── components/      # React components
│   │   ├── common/      # Reusable components
│   │   ├── layout/      # Layout components
│   │   └── modules/     # Feature modules
│   ├── context/         # Context providers
│   ├── hooks/           # Custom React hooks
│   ├── routes/          # Route configuration
│   ├── services/        # API services
│   ├── styles/          # Global styles
│   ├── utils/           # Utility functions
│   └── config/          # Configuration files
├── .env                 # Environment variables
├── package.json         # Dependencies
└── tailwind.config.js   # Tailwind configuration
```

## Available Scripts

- `npm start` - Run development server
- `npm build` - Create production build
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

## Features Overview

### Authentication

- Login with email and password
- User registration
- Password recovery

### Dashboard

- Statistics cards showing key metrics
- Recent activity feed
- Quick access to main features

### Rooms

- List all rooms with filters
- View detailed room information
- Add/Edit room details
- Track room status (available, occupied, maintenance)

### Bookings

- Create new bookings
- Check room availability
- Manage check-ins and check-outs
- View booking details

### KOT (Kitchen Order Tickets)

- Create food orders for rooms
- Select menu items
- Track order status
- View order history

### Inventory

- Manage inventory items
- Track stock levels
- Low stock alerts
- Add/Remove stock

### Billing

- Generate invoices
- Process payments (Cash, Card, UPI, Net Banking)
- View billing history
- Print invoices

### Users

- User management
- Role-based access
- User profiles

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Contact

For any queries or support, please contact the development team.
