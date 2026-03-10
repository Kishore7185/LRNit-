document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('dynamic-achievements-grid');

    async function loadDynamicAchievements() {
        try {
            if (!window.supabaseClient) {
                renderMockAchievements();
                return;
            }

            // 1. Initial Fetch
            const { data, error } = await window.supabaseClient.from('achievements').select('*').order('created_at', { ascending: false });
            if (error) throw error;
            renderAchievements(data || []);

            // 2. Elite Realtime Subscription
            window.supabaseClient
                .channel('public:achievements')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'achievements' }, async () => {
                    console.log("Elite Sync: Hall of Fame updated.");
                    const { data: newData } = await window.supabaseClient.from('achievements').select('*').order('created_at', { ascending: false });
                    renderAchievements(newData || []);
                })
                .subscribe();

        } catch (err) {
            console.error("Achievements linkage failed:", err);
            renderMockAchievements();
        }
    }

    function renderAchievements(achievements) {
        if (!achievements.length) {
            container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; opacity: 0.5;">The Hall of Fame is currently being updated...</p>';
            return;
        }

        container.innerHTML = achievements.map((ach, index) => `
            <div class="feature-card aura-card" style="padding: 30px; border-radius: 24px; animation: slideUp 0.6s ease forwards; animation-delay: ${index * 0.1}s;">
                <div class="feature-icon" style="background: rgba(168, 85, 247, 0.1); color: var(--accent-primary); width: 60px; height: 60px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-bottom: 20px;">
                    <i class="fa-solid ${ach.rank && ach.rank.toString().includes('1') ? 'fa-trophy' : 'fa-medal'}"></i>
                </div>
                <div class="record-info">
                    <h4 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 8px;">${ach.title}</h4>
                    <p class="status-pill" style="display: inline-block; margin-bottom: 15px; background: var(--accent-primary); color: white; padding: 4px 12px; font-size: 0.75rem; border-radius: 100px;">${ach.rank || 'Honorable Mention'}</p>
                    <p style="color: #64748b; line-height: 1.6;">${ach.description}</p>
                </div>
            </div>
        `).join('');
    }

    function renderMockAchievements() {
        renderAchievements([
            { title: "National Winners", rank: "1st Place", description: "Smart India Hackathon victory against 500+ universities." }
        ]);
    }

    loadDynamicAchievements();
});
