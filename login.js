document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('login-btn');
    const errorMsg = document.getElementById('error-msg');
    const successMsg = document.getElementById('success-msg');

    // Check if user is already logged in
    checkSession();

    async function checkSession() {
        if(typeof window.SUPABASE_ANON_KEY !== 'undefined' && window.SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY_HERE') {
            return; // Demo mode, skip check
        }
        if (!window.supabaseClient) return;
        
        try {
            const { data: { session }, error } = await window.supabaseClient.auth.getSession();
            if (session) {
                // If already logged in, redirect to admin
                window.location.href = 'admin.html';
            }
        } catch (err) {
            console.error(err);
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            errorMsg.classList.add('hidden');
            successMsg.classList.add('hidden');
            
            const originalText = loginBtn.innerText;
            loginBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Authenticating...';
            loginBtn.disabled = true;

            const email = emailInput.value.trim().toLowerCase();
            const password = passwordInput.value;

            try {
                // 1. DEMO MODE BYPASS (Execute completely separately)
                // WARNING: DO NOT DO THIS IN PRODUCTION!
                if (window.SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY_HERE') {
                    console.warn("Dev Mode: Bypassing real auth because Anon Key is missing.");
                    
                    if(email === 'ceo@lrnit.com' || email === 'coo@lrnit.com') {
                        const userRole = email.split('@')[0].toUpperCase();
                        
                        successMsg.innerHTML = `<i class="fas fa-check-circle"></i> Welcome Back, ${userRole}! Redirecting...`;
                        successMsg.classList.remove('hidden');
                        
                        // Store role in sessionStorage for dashboard personalization
                        sessionStorage.setItem('adminRole', userRole);
                        sessionStorage.setItem('adminEmail', email);

                        setTimeout(() => {
                            window.location.href = 'admin.html';
                        }, 1200);
                        return; // Exit function immediately, do NOT run real auth
                    } else {
                        throw new Error("Access Denied: Invalid Master Identifier.");
                    }
                }

                // 2. REAL SUPABASE AUTHENTICATION
                if (!window.supabaseClient) {
                    throw new Error("Supabase client failed to initialize. Please check your credentials.");
                }

                const { data, error } = await window.supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password,
                });

                if (error) throw error;

                // Success
                const userEmail = data.user.email;
                const userRole = userEmail.includes('coo') ? 'COO' : 'CEO';
                
                // Store role
                sessionStorage.setItem('adminRole', userRole);
                sessionStorage.setItem('adminEmail', userEmail);

                successMsg.innerHTML = `<i class="fas fa-check-circle"></i> Authenticated. Hello, ${userRole}.`;
                successMsg.classList.remove('hidden');
                
                setTimeout(() => {
                    window.location.href = 'admin.html';
                }, 1200);

            } catch (error) {
                errorMsg.querySelector('span').innerText = error.message;
                errorMsg.classList.remove('hidden');
                loginBtn.innerText = originalText;
                loginBtn.disabled = false;
            }
        });
    }
});
