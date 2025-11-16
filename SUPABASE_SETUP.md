# 🚀 Supabase Database Setup Instructions

## Quick Setup (5 minutes)

### 1. Run the SQL Files in Order

In your Supabase Dashboard → SQL Editor, run these files in **exact order**:

1. **`supabase-clean-database.sql`** - ⚠️ Cleans existing data/tables  
2. **`supabase-schema.sql`** - Creates all tables, types, indexes
3. **`supabase-rls-policies.sql`** - Sets up security policies  
4. **`supabase-sample-data.sql`** - Adds test data

### 2. Update Your User ID

After you sign up via the frontend, get your user ID:

```sql
-- Run this to see your user ID
SELECT id, email FROM auth.users;
```

Then update the sample data:

```sql
-- Replace the placeholder instructor ID with your actual user ID
UPDATE courses 
SET instructor_id = 'YOUR_ACTUAL_USER_ID_HERE'
WHERE instructor_id = '33333333-3333-3333-3333-333333333333';

-- Add yourself to the profiles table if not auto-created
INSERT INTO profiles (id, email, full_name, role, tenant_id)
VALUES (
  'YOUR_ACTUAL_USER_ID_HERE', 
  'your@email.com', 
  'Your Name', 
  'professor', 
  '11111111-1111-1111-1111-111111111111'
) ON CONFLICT (id) DO UPDATE SET
  role = 'professor',
  tenant_id = '11111111-1111-1111-1111-111111111111';
```

### 3. Enable Storage (Optional - for audio files)

In Supabase Dashboard → Storage:
- Create a bucket called `session-audio`
- Set permissions for authenticated users

## 📊 Database Schema Overview

### Core Tables:
- **profiles** - User accounts (extends auth.users)
- **tenants** - Organizations/institutions  
- **courses** - Class courses
- **enrollments** - Student roster data
- **sessions** - Individual class sessions
- **session_scores** - AI-generated participation scores
- **participation_events** - Individual speaking events
- **feedback_reports** - Student feedback summaries

### Key Features:
✅ **Multi-tenant architecture**  
✅ **Row Level Security** enforced  
✅ **Automated timestamps** via triggers  
✅ **Foreign key constraints** for data integrity  
✅ **Performance indexes** on key queries  
✅ **Audit trail** for score changes

## 🔐 Security Model

### Professors can:
- Create and manage their courses
- View all student data for their courses  
- Upload audio and review scores
- Generate and send reports

### Students can:
- View only their own participation data
- Access their feedback reports
- View courses they're enrolled in

### TAs can:  
- View assigned course data
- Help with session review
- Limited course management

## 🧪 Sample Data Included

After setup, you'll have:
- 2 sample courses (Strategic Management, Business Ethics)
- 5 sample students with participation data
- 2 processed sessions with AI scores  
- Sample feedback reports
- Realistic participation events with transcripts

## 🔄 Next Steps

Once the database is set up, update the frontend to use real Supabase queries instead of mock data. The schema is designed to support all the MVP features demonstrated in your UI!