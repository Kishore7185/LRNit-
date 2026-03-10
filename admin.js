document.addEventListener('DOMContentLoaded', async () => {
    // 1. Core State & Hierarchy
    const role = sessionStorage.getItem('adminRole') || 'ADMIN';
    const email = sessionStorage.getItem('adminEmail') || 'master@lrnit.com';
    let isDarkMode = localStorage.getItem('darkProtocol') === 'true';
    
    const teamHierarchy = [
        "Event Planning", "Technical", "Media", "Sponsorship", "Marketing", "HR", "PR"
    ];

    // Source of Truth provided by the User
    const masterTeamData = [
        { name: "Pavishnu Dharan S", role: "B Tech ECE - 1st year", team: "Event Planning" },
        { name: "Vikash S", role: "B Tech ECE - 1st year", team: "Event Planning" },
        { name: "Vidhya Thakur", role: "BBA - 1st year", team: "Event Planning" },
        { name: "Sujit R", role: "B Tech ECE - 1st year", team: "Technical" },
        { name: "Mohan Dhass S", role: "B Tech ECE - 1st year", team: "Technical" },
        { name: "Ashfaq Shajan S", role: "B Tech ECE - 1st year", team: "Technical" },
        { name: "Purna Sai T", role: "BBA - 1st year", team: "Media" },
        { name: "Pranav Krishna", role: "B Tech ECE - 1st year", team: "Media" },
        { name: "Anushka", role: "RForensic science - 1st year", team: "Media" },
        { name: "Subash G", role: "B Tech ECE - 1st year", team: "Sponsorship" },
        { name: "Sajal", role: "B Tech CSE - 1st year", team: "Sponsorship" },
        { name: "Guru Saran", role: "B Tech CSE - 1st year", team: "Sponsorship" },
        { name: "Sahithiya", role: "BBA - 1st year", team: "Marketing" },
        { name: "Sanjeth", role: "BBA - 1st year", team: "Marketing" },
        { name: "Jimi", role: "B Tech CSE - 1st year", team: "Marketing" },
        { name: "Dev Srivastava", role: "B Tech ECE - 1st year", team: "HR" },
        { name: "Miriam", role: "B Tech Bio-technology - 1st year", team: "HR" },
        { name: "Ragini", role: "B Tech ECE - 1st year", team: "HR" },
        { name: "Saravana Kumar", role: "B Tech CSE - 1st year", team: "PR" },
        { name: "Nivashini", role: "B Tech CSE - 1st year", team: "PR" },
        { name: "Naven", role: "B Tech CSE - 1st year", team: "PR" }
    ];

    function init() {
        document.getElementById('display-role').innerText = role;
        document.getElementById('admin-email').innerText = email;
        document.getElementById('avatar-initial').innerText = role.charAt(0);
        
        setupNavigation();
        setupThemeToggle();
        setupSyncMonitor();
        setupForms();
        
        loadDashboardStats();
        loadPersonnelMaster();
        
        window.openModal = (id) => document.getElementById(id).style.display = 'flex';
        window.closeModal = (id) => {
            document.getElementById(id).style.display = 'none';
            document.querySelector(`#${id} form`)?.reset();
            document.getElementById('team-id').value = '';
        };
    }

    function setupSyncMonitor() {
        const dot = document.getElementById('sync-status-dot');
        const text = document.getElementById('sync-status-text');

        if (!window.supabaseClient) {
            dot.className = 'status-badge status-offline';
            text.innerText = 'UPLINK_STUB_MODE';
            return;
        }

        window.supabaseClient.channel('royal-sync')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'team_members' }, (payload) => {
                console.log("Sync Activity:", payload);
                loadPersonnelMaster().then(() => loadDashboardStats());
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    dot.className = 'status-badge status-online';
                    text.innerText = 'UPLINK_LIVE';
                }
            });
    }

    async function loadPersonnelMaster() {
        const grid = document.getElementById('teams-visual-grid');
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:50px; opacity:0.5;">Synchronizing Registers...</div>';

        try {
            const { data, error } = await window.supabaseClient.from('team_members').select('*');
            if (error || !data || data.length === 0) throw "No Data";
            
            const sorted = data.sort((a,b) => teamHierarchy.indexOf(a.team) - teamHierarchy.indexOf(b.team));
            renderPersonnel(sorted);
        } catch (e) {
            renderPersonnel(masterTeamData); // Use user-provided list as fallback
        }
    }

    function renderPersonnel(data) {
        const grid = document.getElementById('teams-visual-grid');
        grid.innerHTML = data.map(item => `
            <div class="aura-card" style="padding: 24px; border-radius: 20px; text-align: center; position: relative;">
                <div style="width: 50px; height: 50px; background: rgba(109, 40, 217, 0.05); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 15px; color: var(--brand-violet);">
                    <i class="fas fa-user-tie"></i>
                </div>
                <h4 style="font-family:'Outfit'; font-weight:700; margin-bottom:4px;">${item.name}</h4>
                <p style="font-size: 0.75rem; color: var(--color-text-muted); margin-bottom: 12px;">${item.role}</p>
                <span style="font-size: 0.6rem; font-weight: 800; background: var(--color-bg); padding: 4px 10px; border-radius: 100px; color: var(--brand-violet); border: 1px solid var(--color-border);">${item.team}</span>
                <div style="display: flex; gap: 8px; margin-top: 20px;">
                    <button class="rv-nav-link" style="flex:1; justify-content:center; padding:8px 0; font-size:0.75rem" onclick="editPersonnel('${item.id}', '${item.name}', '${item.role}', '${item.team}')">Edit</button>
                    <button class="rv-nav-link" style="flex:1; justify-content:center; padding:8px 0; font-size:0.75rem; color:#ef4444;" onclick="deleteItem('team_members', '${item.id}', loadPersonnelMaster)">Delete</button>
                </div>
            </div>
        `).join('');
    }

    window.editPersonnel = function(id, name, role, team) {
        if (!id || id.includes('mock')) {
            alert("This is demo data. Add new member to start live editing.");
            return;
        }
        document.getElementById('team-id').value = id;
        document.getElementById('team-name').value = name;
        document.getElementById('team-role').value = role;
        document.getElementById('team-dept').value = team;
        openModal('teamModal');
    };

    function setupThemeToggle() {
        const toggle = document.getElementById('theme-eclipse');
        const knob = toggle.querySelector('.toggle-knob');
        if (isDarkMode) document.body.classList.add('dark-theme');
        updateIcon();

        toggle.addEventListener('click', () => {
            isDarkMode = !isDarkMode;
            document.body.classList.toggle('dark-theme');
            localStorage.setItem('darkProtocol', isDarkMode);
            updateIcon();
            
            // Broadcast to all frames
            const themeMsg = { type: 'HYBRID_THEME', dark: isDarkMode };
            document.querySelectorAll('iframe').forEach(f => f.contentWindow.postMessage(themeMsg, '*'));
        });

        function updateIcon() {
            knob.innerHTML = isDarkMode ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
        }
    }

    function setupNavigation() {
        document.querySelectorAll('.rv-nav-link[data-target]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('data-target');
                document.querySelectorAll('.rv-nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
                document.getElementById(target).style.display = 'block';
                document.getElementById('page-title').innerText = link.innerText.trim();
            });
        });
    }

    function setupForms() {
        document.getElementById('team-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('team-id').value;
            const payload = {
                name: document.getElementById('team-name').value,
                role: document.getElementById('team-role').value,
                team: document.getElementById('team-dept').value
            };

            try {
                if (id) {
                    await window.supabaseClient.from('team_members').update(payload).eq('id', id);
                } else {
                    await window.supabaseClient.from('team_members').insert([payload]);
                }
                closeModal('teamModal');
                loadPersonnelMaster();
            } catch (err) { alert("Uplink Failure."); }
        });
    }

    async function loadDashboardStats() {
        if (!window.supabaseClient) return;
        const { count } = await window.supabaseClient.from('team_members').select('*', { count: 'exact', head: true });
        document.getElementById('stat-members').innerText = count || 21;
    }

    window.deleteItem = async function(table, id, callback) {
        if (!confirm("Confirm Record Termination?")) return;
        try {
            await window.supabaseClient.from(table).delete().eq('id', id);
            callback();
        } catch (e) { alert("Protocol Blocked."); }
    }

    init();
});
