document.addEventListener('DOMContentLoaded', async () => {
    async function loadLiveHomeStats() {
        try {
            if (!window.supabaseClient) return;

            async function updateStats() {
                const [teams, achs] = await Promise.all([
                    window.supabaseClient.from('team_members').select('*', { count: 'exact', head: true }),
                    window.supabaseClient.from('achievements').select('*', { count: 'exact', head: true })
                ]);

                if (teams.count !== null) {
                    document.getElementById('home-stat-members').innerText = teams.count + "+";
                }
                if (achs.count !== null) {
                    const totalEvents = (achs.count || 0) + 5; 
                    document.getElementById('home-stat-events').innerText = totalEvents + "+";
                }
            }

            // 1. Initial Load
            await updateStats();

            // 2. Elite Realtime Subscription
            window.supabaseClient
                .channel('public:home_stats')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'team_members' }, updateStats)
                .on('postgres_changes', { event: '*', schema: 'public', table: 'achievements' }, updateStats)
                .subscribe();

        } catch (err) {
            console.warn("Home stats linkage failed (dev mode):", err);
        }
    }

    loadLiveHomeStats();
});
