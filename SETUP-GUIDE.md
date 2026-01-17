# Quick Setup Guide (हिंदी में)

## Step-by-Step Setup

### Step 1: Supabase Project बनाएं
1. https://supabase.com पर जाएं
2. Sign up/Login करें
3. "New Project" click करें
4. Project name और database password set करें
5. Region select करें (nearest)
6. Project create होने का wait करें (2-3 minutes)

### Step 2: Database Table बनाएं
1. Supabase dashboard में left sidebar से **SQL Editor** click करें
2. `database-setup.sql` file खोलें और सारा content copy करें
3. SQL Editor में paste करें
4. **Run** button click करें
5. Success message आएगा - table create हो गई! ✅

### Step 3: Storage Bucket बनाएं
1. Left sidebar से **Storage** click करें
2. **New bucket** button click करें
3. Bucket name: `clothing-images` (exactly यही name)
4. **Public bucket** ✅ check करें (important!)
5. **Create bucket** click करें

### Step 4: Storage Policies Setup
1. `clothing-images` bucket खोलें
2. **Policies** tab click करें
3. **New Policy** click करें
4. **For full customization** select करें
5. Policy name: `Allow public uploads`
6. Allowed operation: **INSERT**
7. Policy definition में यह code paste करें:
```sql
bucket_id = 'clothing-images'
```
8. **Review** करके **Save policy** click करें

9. फिर से **New Policy** click करें
10. Policy name: `Allow public read access`
11. Allowed operation: **SELECT**
12. Policy definition:
```sql
bucket_id = 'clothing-images'
```
13. **Save policy** click करें

### Step 5: API Keys लें
1. Left sidebar से **Settings** (gear icon) click करें
2. **API** section click करें
3. **Project URL** copy करें (जैसे: `https://xxxxx.supabase.co`)
4. **anon public** key copy करें (long string)

### Step 6: Website में Keys डालें
1. `script.js` file खोलें
2. Line 3 पर अपना **Project URL** paste करें:
```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
```
3. Line 4 पर अपना **anon key** paste करें:
```javascript
const SUPABASE_ANON_KEY = 'your-long-anon-key-here';
```

### Step 7: Website चलाएं
1. `index.html` file को browser में खोलें
2. या local server use करें:
```bash
# Terminal/Command Prompt में project folder में जाएं
cd path/to/supa

# Python use करें (अगर installed है)
python -m http.server 8000

# या Node.js use करें
npx http-server
```
3. Browser में `http://localhost:8000` खोलें

## Testing
1. Form fill करें:
   - Name: Test User
   - Gender: Male/Female/Other
   - Age: 25
   - Clothing Name: Red T-Shirt
   - Photo: कोई भी image select करें
2. **Submit** click करें
3. Success message आएगा और Thread ID दिखेगा
4. नीचे gallery में आपका submission दिखेगा

## Common Issues & Solutions

**❌ Error: "Upload failed"**
- ✅ Check: Storage bucket name exactly `clothing-images` है?
- ✅ Check: Bucket public है?
- ✅ Check: Storage policies set हैं?

**❌ Error: "Database error"**
- ✅ Check: `database-setup.sql` run किया?
- ✅ Check: Table name `clothing_submissions` है?
- ✅ Check: RLS policies enabled हैं?

**❌ Images नहीं दिख रहे**
- ✅ Check: Image URLs database में save हो रहे हैं?
- ✅ Check: Storage bucket public है?
- ✅ Browser console check करें (F12)

**❌ Form submit नहीं हो रहा**
- ✅ Check: सभी fields fill हैं?
- ✅ Check: Image size 5MB से कम है?
- ✅ Browser console में errors check करें

## Security Notes
- ✅ हर user का unique Thread ID generate होता है
- ✅ Input sanitization XSS attacks से बचाता है
- ✅ Row Level Security (RLS) enabled है
- ✅ File size validation (max 5MB)
- ✅ Age validation (1-120)

## Database Structure
```
clothing_submissions
├── id (auto-increment)
├── thread_id (unique for each user)
├── name
├── gender
├── age
├── cloth_name
├── cloth_photo_url
└── created_at
```

## Thread ID Format
Example: `1703123456789-abc123xyz`
- Timestamp: `1703123456789` (milliseconds)
- Random string: `abc123xyz` (alphanumeric)

Same name वाले users के लिए अलग Thread IDs generate होंगे, इसलिए data mix नहीं होगा! ✅
