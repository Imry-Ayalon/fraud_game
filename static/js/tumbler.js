/**
 * Crypto Tumbler Puzzle
 * Route cryptocurrency through mixer nodes to reduce taint score
 */

const CryptoTumbler = {
    nodes: [],
    selectedPath: [],
    amount: 100,
    taintScore: 100,
    
    init(containerId, amount = 100) {
        this.amount = amount;
        this.taintScore = 100;
        this.selectedPath = [];
        this.generateNodes();
        this.render(containerId);
    },
    
    generateNodes() {
        // Generate a grid of mixer nodes
        this.nodes = [
            // Layer 1 (entry points)
            { id: 'A1', x: 50, y: 50, layer: 0, fee: 0.02 },
            { id: 'A2', x: 150, y: 50, layer: 0, fee: 0.015 },
            { id: 'A3', x: 250, y: 50, layer: 0, fee: 0.025 },
            
            // Layer 2
            { id: 'B1', x: 100, y: 120, layer: 1, fee: 0.018 },
            { id: 'B2', x: 200, y: 120, layer: 1, fee: 0.022 },
            
            // Layer 3
            { id: 'C1', x: 75, y: 190, layer: 2, fee: 0.02 },
            { id: 'C2', x: 175, y: 190, layer: 2, fee: 0.015 },
            { id: 'C3', x: 275, y: 190, layer: 2, fee: 0.03 },
            
            // Layer 4 (exit)
            { id: 'D1', x: 150, y: 260, layer: 3, fee: 0.01 },
        ];
        
        // Define valid connections
        this.connections = [
            // Layer 0 -> 1
            ['A1', 'B1'], ['A1', 'B2'],
            ['A2', 'B1'], ['A2', 'B2'],
            ['A3', 'B1'], ['A3', 'B2'],
            
            // Layer 1 -> 2
            ['B1', 'C1'], ['B1', 'C2'],
            ['B2', 'C2'], ['B2', 'C3'],
            
            // Layer 2 -> 3
            ['C1', 'D1'], ['C2', 'D1'], ['C3', 'D1'],
        ];
    },
    
    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const t = window.TRANSLATIONS?.laundering?.tumbler || {};
        
        container.innerHTML = `
            <div class="border border-terminal-dim rounded p-4">
                <h4 class="font-bold mb-4 text-center">${t.title || 'Crypto Tumbler'}</h4>
                
                <!-- SVG Canvas -->
                <svg id="tumbler-svg" width="350" height="300" class="mx-auto">
                    <!-- Connections -->
                    <g id="tumbler-connections"></g>
                    
                    <!-- Start node -->
                    <g transform="translate(150, 10)">
                        <circle r="15" fill="none" stroke="#00aaff" stroke-width="2"/>
                        <text text-anchor="middle" dy="5" fill="#00aaff" font-size="12">💰</text>
                    </g>
                    <line x1="150" y1="25" x2="150" y2="35" stroke="#005500" stroke-width="2"/>
                    
                    <!-- Mixer nodes -->
                    <g id="tumbler-nodes"></g>
                    
                    <!-- End node -->
                    <g transform="translate(150, 290)">
                        <circle r="15" fill="none" stroke="#00ff00" stroke-width="2"/>
                        <text text-anchor="middle" dy="5" fill="#00ff00" font-size="12">🏦</text>
                    </g>
                </svg>
                
                <!-- Stats -->
                <div class="grid grid-cols-3 gap-4 mt-4 text-center text-sm">
                    <div>
                        <div class="text-terminal-dim">${t.nodes || 'Hops'}</div>
                        <div id="tumbler-hops" class="font-bold">0</div>
                    </div>
                    <div>
                        <div class="text-terminal-dim">${t.fee || 'Total Fee'}</div>
                        <div id="tumbler-fees" class="font-bold text-terminal-warning">0%</div>
                    </div>
                    <div>
                        <div class="text-terminal-dim">${t.taint || 'Taint Score'}</div>
                        <div id="tumbler-taint" class="font-bold text-terminal-danger">100%</div>
                    </div>
                </div>
                
                <!-- Controls -->
                <div class="flex justify-center gap-4 mt-4">
                    <button 
                        id="tumbler-process-btn"
                        onclick="CryptoTumbler.processRoute()"
                        class="btn-terminal"
                        disabled
                    >
                        ${t.route || 'Process Route'}
                    </button>
                    <button 
                        onclick="CryptoTumbler.reset('tumbler-content')"
                        class="btn-terminal"
                    >
                        Reset
                    </button>
                </div>
                
                <!-- Result -->
                <div id="tumbler-result" class="mt-4 text-center"></div>
                
                <!-- Lesson -->
                <div class="mt-4 text-xs text-terminal-dim text-center">
                    💡 Each hop reduces taint but costs fees - anonymity isn't free!
                </div>
            </div>
        `;
        
        this.renderNodes();
        this.renderConnections();
    },
    
    renderNodes() {
        const nodesGroup = document.getElementById('tumbler-nodes');
        if (!nodesGroup) return;
        
        nodesGroup.innerHTML = this.nodes.map(node => `
            <g 
                class="tumbler-node cursor-pointer"
                transform="translate(${node.x}, ${node.y})"
                onclick="CryptoTumbler.toggleNode('${node.id}')"
            >
                <circle 
                    id="node-${node.id}" 
                    r="20" 
                    fill="#0a0a0a" 
                    stroke="#005500" 
                    stroke-width="2"
                />
                <text 
                    text-anchor="middle" 
                    dy="-5" 
                    fill="#00ff00" 
                    font-size="10"
                >${node.id}</text>
                <text 
                    text-anchor="middle" 
                    dy="8" 
                    fill="#005500" 
                    font-size="8"
                >${(node.fee * 100).toFixed(1)}%</text>
            </g>
        `).join('');
    },
    
    renderConnections() {
        const connGroup = document.getElementById('tumbler-connections');
        if (!connGroup) return;
        
        connGroup.innerHTML = this.connections.map(([from, to]) => {
            const fromNode = this.nodes.find(n => n.id === from);
            const toNode = this.nodes.find(n => n.id === to);
            
            if (!fromNode || !toNode) return '';
            
            return `
                <line 
                    id="conn-${from}-${to}"
                    x1="${fromNode.x}" y1="${fromNode.y + 20}"
                    x2="${toNode.x}" y2="${toNode.y - 20}"
                    stroke="#002200"
                    stroke-width="2"
                />
            `;
        }).join('');
    },
    
    toggleNode(nodeId) {
        const node = this.nodes.find(n => n.id === nodeId);
        if (!node) return;
        
        const idx = this.selectedPath.indexOf(nodeId);
        
        if (idx === -1) {
            // Check if this is a valid next node
            if (this.isValidNextNode(nodeId)) {
                this.selectedPath.push(nodeId);
                this.highlightNode(nodeId, true);
                this.highlightConnections();
            }
        } else if (idx === this.selectedPath.length - 1) {
            // Can only remove last node
            this.selectedPath.pop();
            this.highlightNode(nodeId, false);
            this.highlightConnections();
        }
        
        this.updateStats();
    },
    
    isValidNextNode(nodeId) {
        const node = this.nodes.find(n => n.id === nodeId);
        if (!node) return false;
        
        if (this.selectedPath.length === 0) {
            // First node must be in layer 0
            return node.layer === 0;
        }
        
        const lastNodeId = this.selectedPath[this.selectedPath.length - 1];
        
        // Check if there's a connection from last node to this node
        return this.connections.some(([from, to]) => from === lastNodeId && to === nodeId);
    },
    
    highlightNode(nodeId, selected) {
        const el = document.getElementById(`node-${nodeId}`);
        if (el) {
            el.setAttribute('stroke', selected ? '#00ff00' : '#005500');
            el.setAttribute('fill', selected ? '#003300' : '#0a0a0a');
        }
    },
    
    highlightConnections() {
        // Reset all connections
        this.connections.forEach(([from, to]) => {
            const el = document.getElementById(`conn-${from}-${to}`);
            if (el) {
                el.setAttribute('stroke', '#002200');
                el.classList.remove('active');
            }
        });
        
        // Highlight selected path connections
        for (let i = 0; i < this.selectedPath.length - 1; i++) {
            const from = this.selectedPath[i];
            const to = this.selectedPath[i + 1];
            const el = document.getElementById(`conn-${from}-${to}`);
            if (el) {
                el.setAttribute('stroke', '#00ff00');
                el.classList.add('active');
            }
        }
    },
    
    updateStats() {
        const hops = this.selectedPath.length;
        
        // Calculate total fees
        let totalFee = 0;
        this.selectedPath.forEach(nodeId => {
            const node = this.nodes.find(n => n.id === nodeId);
            if (node) totalFee += node.fee;
        });
        
        // Calculate taint reduction (15% per hop)
        const taintReduction = Math.min(100, hops * 15);
        this.taintScore = 100 - taintReduction;
        
        // Update display
        document.getElementById('tumbler-hops').textContent = hops;
        document.getElementById('tumbler-fees').textContent = `${(totalFee * 100).toFixed(1)}%`;
        
        const taintEl = document.getElementById('tumbler-taint');
        if (taintEl) {
            taintEl.textContent = `${this.taintScore}%`;
            taintEl.className = 'font-bold ' + (
                this.taintScore > 50 ? 'text-terminal-danger' :
                this.taintScore > 25 ? 'text-terminal-warning' :
                'text-terminal-text'
            );
        }
        
        // Enable process button if path reaches exit
        const lastNode = this.selectedPath[this.selectedPath.length - 1];
        const reachedExit = lastNode === 'D1';
        document.getElementById('tumbler-process-btn').disabled = !reachedExit;
    },
    
    processRoute() {
        if (this.selectedPath.length === 0) return;
        
        // Calculate final amount after fees
        let remaining = this.amount;
        let totalFees = 0;
        
        this.selectedPath.forEach(nodeId => {
            const node = this.nodes.find(n => n.id === nodeId);
            if (node) {
                const fee = remaining * node.fee;
                totalFees += fee;
                remaining -= fee;
            }
        });
        
        const resultEl = document.getElementById('tumbler-result');
        if (resultEl) {
            resultEl.innerHTML = `
                <div class="bg-black/50 rounded p-4">
                    <div class="text-terminal-text font-bold mb-2">✓ Funds Tumbled</div>
                    <div class="text-sm space-y-1">
                        <div>Original: <span class="text-terminal-dim">${this.amount.toFixed(2)}</span></div>
                        <div>Fees: <span class="text-terminal-warning">-${totalFees.toFixed(2)}</span></div>
                        <div>Final: <span class="text-terminal-text font-bold">${remaining.toFixed(2)}</span></div>
                        <div>Taint: <span class="${this.taintScore > 50 ? 'text-terminal-danger' : 'text-terminal-text'}">${this.taintScore}%</span></div>
                    </div>
                </div>
            `;
        }
        
        // Update game state with clean crypto
        GameState.set('cryptoBalance', remaining);
    },
    
    reset(containerId) {
        this.selectedPath = [];
        this.taintScore = 100;
        this.init(containerId, this.amount);
    }
};


window.CryptoTumbler = CryptoTumbler;
