-- Clean Database Script - Run this FIRST to remove all existing data and tables
-- ⚠️ WARNING: This will delete ALL data in your database!

-- Drop triggers first (if they exist)
DO $$ 
BEGIN
    DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
    DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
    DROP TRIGGER IF EXISTS update_tenants_updated_at ON tenants;
    DROP TRIGGER IF EXISTS update_courses_updated_at ON courses;
    DROP TRIGGER IF EXISTS update_sessions_updated_at ON sessions;
    DROP TRIGGER IF EXISTS update_session_scores_updated_at ON session_scores;
    DROP TRIGGER IF EXISTS update_course_scores_updated_at ON course_scores;
EXCEPTION
    WHEN OTHERS THEN NULL;
END $$;

-- Drop functions
DROP FUNCTION IF EXISTS handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- Drop all tables in reverse dependency order
DROP TABLE IF EXISTS score_overrides CASCADE;
DROP TABLE IF EXISTS course_tas CASCADE;
DROP TABLE IF EXISTS feedback_reports CASCADE;
DROP TABLE IF EXISTS course_scores CASCADE;
DROP TABLE IF EXISTS session_scores CASCADE;
DROP TABLE IF EXISTS participation_events CASCADE;
DROP TABLE IF EXISTS speaker_student_mappings CASCADE;
DROP TABLE IF EXISTS speaker_segments CASCADE;
DROP TABLE IF EXISTS session_audio_files CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS voice_samples CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS tenants CASCADE;

-- Drop custom types
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS session_status CASCADE;
DROP TYPE IF EXISTS contribution_type CASCADE;
DROP TYPE IF EXISTS question_type CASCADE;

-- Clean up any existing auth users (optional - uncomment if needed)
-- DELETE FROM auth.users WHERE email LIKE '%@test.com';
-- DELETE FROM auth.users WHERE email LIKE '%@example.com';

-- Clear storage buckets (if they exist)
-- Note: You may need to do this manually in the Supabase dashboard

SELECT 'Database cleaned successfully! Now run the schema, policies, and sample data scripts.' as message;