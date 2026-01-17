# Clothing Upload Demo Website

एक simple demo website जहाँ users अपना name, gender, age और clothing photo upload कर सकते हैं। हर user के लिए unique thread ID generate होता है ताकि same name वाले users के data mix न हों।

## Features

- ✅ User form (Name, Gender, Age, Clothing Name, Photo)
- ✅ Unique Thread ID generation for each submission
- ✅ Image upload to Supabase Storage
- ✅ Data storage in Supabase Database
- ✅ Display all submissions with details
- ✅ Security features (Input sanitization, RLS policies)
- ✅ Responsive design

## Setup Instructions

### 1. Supabase Project Setup

1. [supabase.com](https://supabase.com) पर जाएं
2. नया project create करें
3. Project URL और anon key note करें (Settings → API)

### 2. Database Table Setup

1. Supabase dashboard में **SQL Editor** खोलें
2. `database-setup.sql` file का content copy करें
3. SQL Editor में paste करके **Run** करें
4. Table `clothing_submissions` create हो जाएगी

### 3. Storage Bucket Setup

1. Supabase dashboard में **Storage** section जाएं
2. **New bucket** create करें:
   - Bucket name: `clothing-images`
   - Public bucket: ✅ (check this)
3. Bucket create होने के बाद, **Policies** tab में जाएं
4. नीचे दी गई policies add करें:

**Policy 1: Allow public uploads**
```sql
CREATE POLICY "Allow public uploads" ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'clothing-images');
```

**Policy 2: Allow public read access**
```sql
CREATE POLICY "Allow public read access" ON storage.objects
FOR SELECT
USING (bucket_id = 'clothing-images');
```

### 4. Website Configuration

1. `script.js` file खोलें
2. Line 3-4 पर अपनी Supabase credentials डालें:

```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

### 5. Run the Website

Browser में `index.html` खोलें, या local server use करें:

```bash
# Python
python -m http.server 8000

# Node.js
npx http-server

# PHP
php -S localhost:8000
```

फिर browser में `http://localhost:8000` खोलें।

## Database Schema

Table: `clothing_submissions`

| Column | Type | Description |
|--------|------|-------------|
| id | BIGSERIAL | Primary key (auto-increment) |
| thread_id | TEXT | Unique thread ID for each user |
| name | TEXT | User's name |
| gender | TEXT | Gender (male/female/other) |
| age | INTEGER | User's age (1-120) |
| cloth_name | TEXT | Name of clothing item |
| cloth_photo_url | TEXT | URL of uploaded image |
| created_at | TIMESTAMP | Submission timestamp |

## Security Features

1. **Input Sanitization**: XSS attacks से बचने के लिए
2. **Row Level Security (RLS)**: Database level security
3. **File Size Validation**: Max 5MB image size
4. **Unique Thread IDs**: Timestamp + random string से generate
5. **Input Validation**: Age range, required fields check

## How Thread ID Works

- हर submission के लिए unique thread ID generate होता है
- Format: `timestamp-randomstring`
- Example: `1703123456789-abc123xyz`
- Same name वाले users के data अलग thread IDs से identify होते हैं

## File Structure

```
.
├── index.html          # Main HTML file with form
├── style.css           # Styling
├── script.js           # JavaScript with Supabase integration
├── database-setup.sql  # SQL script for database setup
└── README.md           # This file
```

## Troubleshooting

**Error: "Upload failed"**
- Check storage bucket name is `clothing-images`
- Verify bucket is public
- Check storage policies

**Error: "Database error"**
- Run `database-setup.sql` script
- Check table name is `clothing_submissions`
- Verify RLS policies are set correctly

**Images not displaying**
- Check image URLs in database
- Verify storage bucket is public
- Check browser console for errors

## Notes

- Maximum image size: 5MB
- Supported formats: JPG, PNG, GIF, WEBP
- Thread IDs are unique and cannot be duplicated
- All data is stored securely in Supabase
