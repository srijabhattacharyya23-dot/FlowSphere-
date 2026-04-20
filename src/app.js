document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const scoreEl = document.querySelector('.score');
    const matchStatusEl = document.getElementById('matchStatusText');
    const alertContainer = document.getElementById('alertContainer');
    const zonesContainer = document.getElementById('zonesContainer');
    const waitTimesContainer = document.getElementById('waitTimesContainer');
    const smartNavContent = document.getElementById('smartNavContent');
    const toggleDashboardBtn = document.getElementById('toggleDashboard');
    const organizerDashboard = document.getElementById('organizerDashboard');
    const globalCrowdStat = document.getElementById('globalCrowdStat');
    const bottlenecksStat = document.getElementById('bottlenecksStat');

    // --- State Variables ---
    let currentMatchState = '';
    
    // --- Event Listeners from Mock Engine ---

    document.addEventListener('fs-match-update', (e) => {
        const state = e.detail;
        scoreEl.textContent = state.score;
        matchStatusEl.textContent = state.status;
        currentMatchState = state.id;

        handleSmartAlerts(state.id);
        updateSmartNav(state.id);
    });

    document.addEventListener('fs-crowd-update', (e) => {
        const zones = e.detail;
        renderZones(zones);
        updateDashboardStats(zones);
    });

    document.addEventListener('fs-queue-update', (e) => {
        const queues = e.detail;
        renderQueues(queues);
    });

    // --- UI Update Functions ---

    function handleSmartAlerts(stateId) {
        alertContainer.innerHTML = ''; // Clear previous

        let alertData = null;
        if (stateId === 'break') {
            alertData = {
                icon: 'fa-hotdog',
                title: 'Innings Break Started!',
                text: 'Wait times at Food Level 1 are currently low. Best time to grab snacks.'
            };
        } else if (stateId === 'resuming') {
            alertData = {
                icon: 'fa-stopwatch',
                title: 'Match Resuming Soon',
                text: 'Players are returning to the pitch. Avoid leaving your seat now.'
            };
        } else if (stateId === 'timeout') {
            alertData = {
                icon: 'fa-bolt',
                title: 'Strategic Timeout',
                text: 'Quick 2.5 min break. Nearest washroom (East) has only a 3 min wait.'
            };
        }

        if (alertData) {
            const el = document.createElement('div');
            el.className = 'alert-card';
            el.innerHTML = `
                <i class="fas ${alertData.icon} alert-icon"></i>
                <div class="alert-content">
                    <h4>${alertData.title}</h4>
                    <p>${alertData.text}</p>
                </div>
            `;
            alertContainer.appendChild(el);

            // Auto-hide after 8 seconds
            setTimeout(() => {
                if(el.parentNode === alertContainer) {
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(-20px)';
                    el.style.transition = 'all 0.4s ease';
                    setTimeout(() => el.remove(), 400);
                }
            }, 8000);
        }
    }

    function renderZones(zones) {
        zonesContainer.innerHTML = '';
        zones.forEach(zone => {
            const el = document.createElement('div');
            el.className = `zone-marker ${zone.status}`;
            el.style.left = `${zone.x}%`;
            el.style.top = `${zone.y}%`;
            
            // Icon based on type
            let iconClass = 'fa-map-marker-alt';
            if(zone.type === 'food') iconClass = 'fa-utensils';
            if(zone.type === 'washroom') iconClass = 'fa-restroom';
            if(zone.type === 'merch') iconClass = 'fa-shopping-bag';
            if(zone.type === 'exit') iconClass = 'fa-door-open';

            el.innerHTML = `<i class="fas ${iconClass}"></i>`;
            zonesContainer.appendChild(el);
        });
    }

    function renderQueues(queues) {
        waitTimesContainer.innerHTML = '';
        // Sort queues by waiting time (lowest first)
        const sorted = [...queues].sort((a,b) => a.time - b.time);

        sorted.forEach(q => {
            const el = document.createElement('div');
            el.className = 'queue-card';
            el.innerHTML = `
                <div class="queue-header">
                    <i class="fas ${q.icon}"></i>
                    <span>${q.name}</span>
                </div>
                <div class="queue-time ${q.status}">${q.time} min</div>
                <div class="queue-trend ${q.status === 'smooth' ? 'smooth' : ''}">
                    <i class="fas ${q.status === 'smooth' ? 'fa-arrow-down' : 'fa-arrow-up'}"></i>
                    ${q.status === 'smooth' ? 'Fast moving' : 'Crowded'}
                </div>
            `;
            waitTimesContainer.appendChild(el);
        });
    }

    function updateSmartNav(stateId) {
        if (stateId === 'live') {
            smartNavContent.innerHTML = `
                <i class="fas fa-chair float-icon"></i>
                <div class="nav-text">
                    <h3>Stay at your seat</h3>
                    <p>Match is in a crucial phase. Lines are starting to grow.</p>
                </div>
            `;
        } else if (stateId === 'break' || stateId === 'timeout') {
            smartNavContent.innerHTML = `
                <i class="fas fa-route float-icon"></i>
                <div class="nav-text">
                    <h3>Fastest Route: Snacks B</h3>
                    <p>Turn left from your aisle. 3 min walk, 3 min queue.</p>
                </div>
            `;
        } else if (stateId === 'end' || stateId === 'resuming') {
             smartNavContent.innerHTML = `
                <i class="fas fa-door-open float-icon"></i>
                <div class="nav-text">
                    <h3>Best Exit: North Gate</h3>
                    <p>South Gate is highly congested. Use North Gate for faster exit.</p>
                </div>
            `;
        }
    }

    function updateDashboardStats(zones) {
        let overcrowdedCount = zones.filter(z => z.status === 'overcrowded').length;
        bottlenecksStat.textContent = overcrowdedCount;
        
        let cap = 50 + Math.floor(Math.random() * 45); // Fake global capacity stat
        globalCrowdStat.textContent = cap + '%';
        
        if (overcrowdedCount > 0) {
            bottlenecksStat.style.color = 'var(--status-overcrowded)';
        } else {
            bottlenecksStat.style.color = 'var(--text-primary)';
        }
    }

    // --- Interactions ---
    toggleDashboardBtn.addEventListener('click', () => {
        organizerDashboard.classList.toggle('hidden');
        if(!organizerDashboard.classList.contains('hidden')) {
            setTimeout(() => {
                organizerDashboard.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    });

});
