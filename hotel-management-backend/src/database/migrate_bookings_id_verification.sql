-- Migration: Replace email with ID verification fields in bookings table
-- Date: 2026-02-19

-- Step 1: Add new columns for ID verification
ALTER TABLE bookings 
ADD COLUMN guest_id_type VARCHAR(50),
ADD COLUMN guest_id_number VARCHAR(100);

-- Step 2: Set default values for existing records (if any)
UPDATE bookings 
SET guest_id_type = 'nagarikta', 
    guest_id_number = 'MIGRATION_PENDING'
WHERE guest_id_type IS NULL;

-- Step 3: Make the columns NOT NULL
ALTER TABLE bookings 
ALTER COLUMN guest_id_type SET NOT NULL,
ALTER COLUMN guest_id_number SET NOT NULL;

-- Step 4: Add check constraint for guest_id_type
ALTER TABLE bookings 
ADD CONSTRAINT check_guest_id_type 
CHECK (guest_id_type IN ('passport', 'license', 'nagarikta', 'rastriya_parichaya'));

-- Step 5: Drop the guest_email column
ALTER TABLE bookings 
DROP COLUMN IF EXISTS guest_email;

-- Step 6: Add comments for documentation
COMMENT ON COLUMN bookings.guest_id_type IS 'Type of ID: passport, license, nagarikta (citizenship), or rastriya_parichaya (national ID)';
COMMENT ON COLUMN bookings.guest_id_number IS 'ID document number for guest verification';
