// Supabase Configuration
// Replace these with your actual Supabase project credentials
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// Initialize Supabase client
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// DOM Elements
const uploadForm = document.getElementById('uploadForm');
const clothPhoto = document.getElementById('clothPhoto');
const imagePreview = document.getElementById('imagePreview');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitLoader = document.getElementById('submitLoader');
const formError = document.getElementById('formError');
const formSuccess = document.getElementById('formSuccess');
const gallery = document.getElementById('gallery');
const loading = document.getElementById('loading');
const errorDiv = document.getElementById('error');

// Generate unique thread ID
function generateThreadId() {
    // Generate a unique ID using timestamp + random string
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 15);
    return `${timestamp}-${randomStr}`;
}

// Image preview handler
clothPhoto.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            formError.style.display = 'block';
            formError.textContent = 'Image size should be less than 5MB';
            this.value = '';
            imagePreview.innerHTML = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
});

// Form submission handler
uploadForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Reset messages
    formError.style.display = 'none';
    formSuccess.style.display = 'none';

    // Get form values
    const name = document.getElementById('name').value.trim();
    const gender = document.getElementById('gender').value;
    const age = parseInt(document.getElementById('age').value);
    const clothName = document.getElementById('clothName').value.trim();
    const photoFile = clothPhoto.files[0];

    // Validation
    if (!name || !gender || !age || !clothName || !photoFile) {
        formError.style.display = 'block';
        formError.textContent = 'Please fill all required fields';
        return;
    }

    if (age < 1 || age > 120) {
        formError.style.display = 'block';
        formError.textContent = 'Please enter a valid age (1-120)';
        return;
    }

    // Sanitize inputs
    const sanitizedName = sanitizeInput(name);
    const sanitizedClothName = sanitizeInput(clothName);

    // Generate unique thread ID
    const threadId = generateThreadId();

    // Show loading state
    submitBtn.disabled = true;
    submitText.textContent = 'Uploading...';
    submitLoader.style.display = 'inline-block';

    try {
        // Step 1: Upload image to Supabase Storage
        const fileExt = photoFile.name.split('.').pop();
        const fileName = `${threadId}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabaseClient.storage
            .from('clothing-images')
            .upload(fileName, photoFile, {
                cacheControl: '3600',
                upsert: false
            });

        if (uploadError) {
            throw new Error(`Upload failed: ${uploadError.message}`);
        }

        // Step 2: Get public URL
        const { data: urlData } = supabaseClient.storage
            .from('clothing-images')
            .getPublicUrl(fileName);

        if (!urlData?.publicUrl) {
            throw new Error('Failed to get image URL');
        }

        // Step 3: Insert data into database
        const { data: dbData, error: dbError } = await supabaseClient
            .from('clothing_submissions')
            .insert([
                {
                    thread_id: threadId,
                    name: sanitizedName,
                    gender: gender,
                    age: age,
                    cloth_name: sanitizedClothName,
                    cloth_photo_url: urlData.publicUrl,
                    created_at: new Date().toISOString()
                }
            ])
            .select();

        if (dbError) {
            // If database insert fails, try to delete uploaded image
            await supabaseClient.storage
                .from('clothing-images')
                .remove([fileName]);
            throw new Error(`Database error: ${dbError.message}`);
        }

        // Success!
        formSuccess.style.display = 'block';
        formSuccess.textContent = `Successfully submitted! Your Thread ID: ${threadId}`;
        
        // Reset form
        uploadForm.reset();
        imagePreview.innerHTML = '';
        
        // Reload gallery
        loadSubmissions();

    } catch (err) {
        console.error('Error:', err);
        formError.style.display = 'block';
        formError.textContent = `Error: ${err.message}`;
    } finally {
        // Reset button state
        submitBtn.disabled = false;
        submitText.textContent = 'Submit';
        submitLoader.style.display = 'none';
    }
});

// Sanitize input to prevent XSS
function sanitizeInput(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Load all submissions from database
async function loadSubmissions() {
    try {
        loading.style.display = 'block';
        errorDiv.style.display = 'none';
        gallery.innerHTML = '';

        const { data: submissions, error } = await supabaseClient
            .from('clothing_submissions')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        if (!submissions || submissions.length === 0) {
            loading.textContent = 'No submissions yet. Be the first to submit!';
            return;
        }

        // Display submissions
        submissions.forEach(submission => {
            createSubmissionCard(submission);
        });

        loading.style.display = 'none';
    } catch (err) {
        console.error('Error loading submissions:', err);
        loading.style.display = 'none';
        errorDiv.style.display = 'block';
        errorDiv.textContent = `Error: ${err.message}. Please check your Supabase configuration.`;
    }
}

// Create a submission card
function createSubmissionCard(submission) {
    const card = document.createElement('div');
    card.className = 'submission-card';
    card.dataset.threadId = submission.thread_id;

    const img = document.createElement('img');
    img.src = submission.cloth_photo_url;
    img.alt = submission.cloth_name;
    img.loading = 'lazy';
    img.onerror = function() {
        this.src = 'https://via.placeholder.com/300x300?text=Image+Not+Found';
    };

    const info = document.createElement('div');
    info.className = 'submission-info';
    
    const name = document.createElement('h3');
    name.textContent = submission.name;
    
    const details = document.createElement('div');
    details.className = 'submission-details';
    
    const gender = document.createElement('p');
    gender.innerHTML = `<strong>Gender:</strong> ${submission.gender}`;
    
    const age = document.createElement('p');
    age.innerHTML = `<strong>Age:</strong> ${submission.age}`;
    
    const clothName = document.createElement('p');
    clothName.innerHTML = `<strong>Clothing:</strong> ${submission.cloth_name}`;
    
    const threadId = document.createElement('p');
    threadId.className = 'thread-id';
    threadId.innerHTML = `<strong>Thread ID:</strong> <code>${submission.thread_id}</code>`;

    details.appendChild(gender);
    details.appendChild(age);
    details.appendChild(clothName);
    details.appendChild(threadId);

    info.appendChild(name);
    info.appendChild(details);

    card.appendChild(img);
    card.appendChild(info);

    gallery.appendChild(card);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadSubmissions();
});