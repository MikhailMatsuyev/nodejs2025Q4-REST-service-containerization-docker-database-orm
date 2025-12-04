-- Initialize Home Library Database
-- This script is executed when the PostgreSQL container starts for the first time

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE home_library TO postgres;

-- Log initialization
SELECT 'Home Library Database initialized successfully!' AS status;
