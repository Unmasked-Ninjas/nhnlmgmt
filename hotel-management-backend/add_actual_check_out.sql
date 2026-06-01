-- Add actual_check_out column to bookings table
-- This will store the exact timestamp when a guest checks out

ALTER TABLE bookings 
ADD COLUMN actual_check_out TIMESTAMP;

-- Optional: Add a comment to the column for documentation
COMMENT ON COLUMN bookings.actual_check_out IS 'Actual checkout timestamp when guest checks out';
