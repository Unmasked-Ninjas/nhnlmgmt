# Booking System Update: ID Verification Implementation

## Summary of Changes

This update replaces the guest email field with ID verification fields in the booking system. Guests will now provide their ID type and ID number for verification instead of an email address.

## Database Changes

### Removed Column

- `guest_email` (VARCHAR(255))

### Added Columns

- `guest_id_type` (VARCHAR(50), NOT NULL) - Type of ID document
- `guest_id_number` (VARCHAR(100), NOT NULL) - ID document number

### Supported ID Types

1. **passport** - Passport Number
2. **license** - License Number
3. **nagarikta** - Nagarikta Number (Citizenship)
4. **rastriya_parichaya** - Rastriya Parichaya Number (National ID)

## Files Modified

### Backend

1. **database/schema.sql** - Updated bookings table structure
2. **database/migrate_bookings_id_verification.sql** - Migration script for existing databases
3. **controllers/bookingController.js** - Updated createBooking and updateBooking
4. **controllers/billingController.js** - Updated to use new ID fields

### Frontend

1. **components/modules/booking/BookingForm.jsx** - Updated form with ID fields
2. **components/modules/booking/BookingEdit.jsx** - Updated edit form with ID fields
3. **components/modules/booking/BookingDetails.jsx** - Display ID information

## Migration Instructions

### Step 1: Backup Your Database

```bash
# Create a backup before migration
pg_dump -U your_username -d your_database > backup_before_id_update.sql
```

### Step 2: Run the Migration

```bash
# Navigate to the database folder
cd hotel-management-backend/src/database

# Run the migration script
psql -U your_username -d your_database -f migrate_bookings_id_verification.sql
```

### Step 3: Restart Backend Server

```bash
cd hotel-management-backend
npm run dev
```

### Step 4: Test the Application

1. Navigate to Bookings → New Booking
2. Verify the form shows ID Type dropdown and ID Number field (no email field)
3. Create a test booking with ID verification
4. Edit an existing booking and verify ID fields appear
5. Check booking details page displays ID information

## Migration Script Details

The migration script performs these operations in order:

1. Adds `guest_id_type` and `guest_id_number` columns (nullable initially)
2. Sets default values for existing bookings
   - ID Type: 'nagarikta'
   - ID Number: 'MIGRATION_PENDING'
3. Makes the columns NOT NULL
4. Adds check constraint for valid ID types
5. Drops the `guest_email` column

### Important Note for Existing Data

All existing bookings will have:

- **ID Type**: nagarikta (default)
- **ID Number**: MIGRATION_PENDING

You should update these manually for active bookings:

```sql
UPDATE bookings
SET guest_id_type = 'actual_type',
    guest_id_number = 'actual_number'
WHERE guest_id_number = 'MIGRATION_PENDING'
  AND status IN ('confirmed', 'checked-in');
```

## API Changes

### Create Booking

**Before:**

```json
{
  "guest_name": "John Doe",
  "guest_email": "john@example.com",
  "guest_phone": "9812345678",
  ...
}
```

**After:**

```json
{
  "guest_name": "John Doe",
  "guest_phone": "9812345678",
  "guest_id_type": "passport",
  "guest_id_number": "AB1234567",
  ...
}
```

### Update Booking

Same changes as Create Booking API.

### Response

Booking objects now return:

- `guest_id_type` instead of `guest_email`
- `guest_id_number` (new field)

## Rollback Instructions

If you need to rollback this change:

```sql
-- Add email column back
ALTER TABLE bookings ADD COLUMN guest_email VARCHAR(255);

-- Remove ID verification columns
ALTER TABLE bookings
DROP COLUMN guest_id_type,
DROP COLUMN guest_id_number;

-- Restore from backup if needed
psql -U your_username -d your_database < backup_before_id_update.sql
```

## Testing Checklist

- [ ] Database migration completed successfully
- [ ] Backend server starts without errors
- [ ] Create new booking with ID verification
- [ ] Edit existing booking
- [ ] View booking details shows ID information
- [ ] Checkout process works correctly
- [ ] Billing invoice displays correctly

## Support

If you encounter any issues during migration:

1. Check the backend console for error messages
2. Verify the migration script ran without errors
3. Ensure all npm packages are up to date
4. Restart both frontend and backend servers

---

**Migration Date**: February 19, 2026
**Version**: 2.0.0
