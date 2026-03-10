// Centralized Supabase Configuration
window.SUPABASE_URL = 'https://ylditrwswzwfxdeewtfb.supabase.co';
// WARNING: Replace with your actual Anon Key in production
window.SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY_HERE';

window.supabaseClient = null;
try {
    window.supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
} catch (e) {
    console.error("Supabase client not initialized.", e);
}
