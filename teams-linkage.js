document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('dynamic-teams-container');
    const teamHierarchy = ["Event Planning", "Technical", "Media", "Sponsorship", "Marketing", "HR", "PR"];

    async function loadDynamicTeams() {
        try {
            if (!window.supabaseClient) {
                renderMockTeams();
                return;
            }

            // 1. Initial Fetch
            const { data, error } = await window.supabaseClient.from('team_members').select('*');
            if (error) throw error;
            
            // Sort by Hierarchy
            const sorted = (data || []).sort((a,b) => teamHierarchy.indexOf(a.team) - teamHierarchy.indexOf(b.team));
            renderSections(sorted);

            // 2. Elite Realtime Subscription - Targeted for instant name updates
            window.supabaseClient
                .channel('public:team_members')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'team_members' }, async (payload) => {
                    console.log("Elite Realtime Uplink: Synchronizing Data...", payload);
                    const { data: newData } = await window.supabaseClient.from('team_members').select('*');
                    const resort = (newData || []).sort((a,b) => teamHierarchy.indexOf(a.team) - teamHierarchy.indexOf(b.team));
                    renderSections(resort);
                })
                .subscribe();

        } catch (err) {
            console.error("Linkage failed:", err);
            renderMockTeams();
        }
    }

    function renderSections(members) {
        if (!members.length) {
            container.innerHTML = '<div class="container text-center" style="padding: 100px 0;"><p style="opacity: 0.5;">Awaiting Personnel Intel...</p></div>';
            return;
        }

        // Use hierarchy order for sections
        const departments = [...new Set(members.map(m => m.team))].sort((a,b) => teamHierarchy.indexOf(a) - teamHierarchy.indexOf(b));
        
        let html = '';
        departments.forEach((dept, index) => {
            const deptMembers = members.filter(m => m.team === dept);
            const isGray = index % 2 !== 0;

            html += `
                <section class="section ${isGray ? 'bg-gray-light' : ''}" style="animation: fadeIn 0.8s ease;">
                    <div class="container">
                        <div class="section-heading">
                            <h2>${dept} <span class="highlight">Team</span></h2>
                        </div>
                        <div class="grid-3">
                            ${deptMembers.map(m => `
                                <div class="feature-card text-center aura-card" style="padding: 30px; border-radius: 20px;">
                                    <div class="team-avatar" style="width: 80px; height: 80px; margin: 0 auto 20px; background: rgba(109, 40, 217, 0.05); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; color: var(--brand-violet);">
                                        <i class="fa-solid fa-user"></i>
                                    </div>
                                    <h3 style="margin-bottom: 5px;">${m.name}</h3>
                                    <p class="team-role" style="color: #64748b; font-weight: 500;">${m.role}</p>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </section>
            `;
        });
        container.innerHTML = html;
    }

    function renderMockTeams() {
        const mockData = [
            { name: "Sujit R", role: "B Tech ECE - 1st year", team: "Technical" },
            { name: "Pavishnu Dharan S", role: "B Tech ECE - 1st year", team: "Event Planning" },
            { name: "Vikash S", role: "B Tech ECE - 1st year", team: "Event Planning" }
        ].sort((a,b) => teamHierarchy.indexOf(a.team) - teamHierarchy.indexOf(b.team));
        renderSections(mockData);
    }

    loadDynamicTeams();
});
