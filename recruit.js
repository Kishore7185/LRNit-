// IMPORTANT: Replace this with the exact name of the table you created in Supabase
const TABLE_NAME = 'recruitment_applications';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('recruitment-form');
    const successMessage = document.getElementById('success-message');
    const errorMessage = document.getElementById('error-message');
    const submitBtn = document.getElementById('submit-btn');

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Hide previous messages
            successMessage.classList.add('hidden');
            errorMessage.classList.add('hidden');
            
            // Update button state
            const originalBtnText = submitBtn.innerText;
            submitBtn.innerText = 'Submitting...';
            submitBtn.disabled = true;

            // Gather Form Data
            const formData = {
                name: document.getElementById('fullName').value,
                registration_number: document.getElementById('regNumber').value,
                whatsapp_number: document.getElementById('whatsapp').value,
                program: document.getElementById('program').value,
                section: document.getElementById('section').value,
                interested_field: document.getElementById('interestedField').value,
                // created_at will be handled by Supabase automatically if set up in schema
            };

            try {
                // If keys are placeholders, just simulate success for UI demo purposes
                if (window.SUPABASE_URL === 'YOUR_SUPABASE_PROJECT_URL_HERE' || typeof window.SUPABASE_URL === 'undefined') {
                    console.log("Mocking submission because keys are not set. Data:", formData);
                    // Show success message
                    successMessage.innerHTML = `
                        <div style="text-align: center; padding: 30px 20px;">
                            <i class="fa-solid fa-circle-check" style="font-size: 3rem; color: var(--color-primary-500); margin-bottom: 15px;"></i>
                            <h3 style="color: var(--color-primary-900); margin-bottom: 10px;">Application Submitted Successfully</h3>
                            <p style="color: var(--color-gray-600);">Thank you for expressing your interest in joining LRNit. Our HR team has received your application and will contact you shortly through mail or phone call regarding the next steps in the recruitment process.</p>
                        </div>
                    `;
                    form.classList.add('hidden');
                    successMessage.classList.remove('hidden');
                    return;
                }

                // Actual Supabase Insertion
                const { data, error } = await window.supabaseClient
                    .from(TABLE_NAME)
                    .insert([formData]);

                if (error) {
                    throw error;
                }

                // Success
                form.classList.add('hidden');
                successMessage.classList.remove('hidden');
                
            } catch (error) {
                console.error('Error submitting application:', error.message);
                errorMessage.querySelector('p').innerText = `Error: ${error.message}`;
                errorMessage.classList.remove('hidden');
                
                // Reset button
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }
});
