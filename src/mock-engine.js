/**
 * Mock Data Engine for FlowSphere
 * Simulates real-time telemetry from stadium IoT / CV models and match state.
 */

class MockStadiumEngine {
    constructor() {
        this.zones = [
            { id: 'gate-north', name: 'North Gate', type: 'exit', x: 50, y: 15 },
            { id: 'gate-south', name: 'South Gate', type: 'exit', x: 50, y: 85 },
            { id: 'food-a', name: 'Snacks A', type: 'food', x: 20, y: 50 },
            { id: 'food-b', name: 'Snacks B', type: 'food', x: 80, y: 30 },
            { id: 'washroom-w', name: 'Washroom W', type: 'washroom', x: 20, y: 80 },
            { id: 'washroom-e', name: 'Washroom E', type: 'washroom', x: 80, y: 80 },
            { id: 'merch-1', name: 'Merch Stand', type: 'merch', x: 80, y: 60 }
        ];

        this.matchStates = [
            { status: 'Live - Match in Progress', id: 'live', score: '214/3 (18.4)' },
            { status: 'Over Finished - Strategic Timeout', id: 'timeout', score: '218/3 (19.0)' },
            { status: 'Innings Break', id: 'break', score: '220/4 (20.0)' },
            { status: 'Match Resuming in 2 Mins', id: 'resuming', score: '0/0 (0.0)' }
        ];
        this.currentStateIndex = 0;
        
        this.queues = [
            { id: 'q-food-a', name: 'Snacks A (Level 1)', time: 8, status: 'busy', icon: 'fa-hamburger' },
            { id: 'q-food-b', name: 'Snacks B (Level 2)', time: 3, status: 'smooth', icon: 'fa-pizza-slice' },
            { id: 'q-wash-w', name: 'Washroom West', time: 5, status: 'smooth', icon: 'fa-restroom' },
            { id: 'q-merch', name: 'Official Merch', time: 15, status: 'overcrowded', icon: 'fa-tshirt' }
        ];

        this.initSimulation();
    }

    initSimulation() {
        // Initial dispatch
        setTimeout(() => this.dispatchAll(), 500);

        // Simulate Match Events every 15 seconds
        setInterval(() => {
            this.currentStateIndex = (this.currentStateIndex + 1) % this.matchStates.length;
            this.dispatchMatchEvent();
        }, 15000);

        // Simulate Crowd Fluctuation every 5 seconds
        setInterval(() => {
            this.fluctuateCrowds();
            this.fluctuateQueues();
            this.dispatchCrowdEvent();
            this.dispatchQueueEvent();
        }, 5000);
    }

    fluctuateCrowds() {
        const statuses = ['smooth', 'busy', 'overcrowded'];
        this.zones.forEach(zone => {
            // Randomly assign a status based on probabilities
            const r = Math.random();
            if (this.matchStates[this.currentStateIndex].id === 'break') {
                // During break, food and washrooms get crowded
                if (zone.type === 'food' || zone.type === 'washroom') {
                    zone.status = r > 0.3 ? 'overcrowded' : 'busy';
                } else {
                    zone.status = r > 0.6 ? 'busy' : 'smooth';
                }
            } else {
                // Live match, mostly smooth
                zone.status = r > 0.8 ? 'busy' : 'smooth';
            }
        });
    }

    fluctuateQueues() {
        this.queues.forEach(q => {
            const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
            q.time = Math.max(1, q.time + change);
            
            if (q.time <= 5) q.status = 'smooth';
            else if (q.time <= 10) q.status = 'busy';
            else q.status = 'overcrowded';
        });
    }

    dispatchAll() {
        this.fluctuateCrowds();
        this.fluctuateQueues();
        this.dispatchMatchEvent();
        this.dispatchCrowdEvent();
        this.dispatchQueueEvent();
    }

    dispatchMatchEvent() {
        const state = this.matchStates[this.currentStateIndex];
        document.dispatchEvent(new CustomEvent('fs-match-update', { detail: state }));
    }

    dispatchCrowdEvent() {
        document.dispatchEvent(new CustomEvent('fs-crowd-update', { detail: this.zones }));
    }

    dispatchQueueEvent() {
        document.dispatchEvent(new CustomEvent('fs-queue-update', { detail: this.queues }));
    }
}

// Instantiate engine globally
window.mockEngine = new MockStadiumEngine();
