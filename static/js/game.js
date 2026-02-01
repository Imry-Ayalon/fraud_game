/**
 * Red Team: Financial Defense - Main Game JavaScript
 * Handles game state, localStorage persistence, and UI coordination
 */

// Game State Management
const GameState = {
    STORAGE_KEY: 'redteam_game_state',
    
    defaults: {
        phase: 'idle',
        level: 'script_kiddie',
        dollars: 500,           // Changed from credits to dollars
        cryptoBalance: 0,       // BTC or XMR balance for marketplace purchases
        cryptoType: null,
        heat: 0,
        globalHeat: 0,
        velocityScore: 0,
        geoScore: 0,
        deviceScore: 0,
        behaviorScore: 0,
        inventory: [],
        hasPgpKey: false,
        pgpPublicKey: null,
        hasTorConnection: false,
        patience: 100,
        proxyType: null,
        proxyCost: 0,
        fingerprintConfig: {},
        sessionCookies: false,
        cookieTtl: 0,
        roundsPlayed: 0,
        roundsWon: 0,
        totalEarnings: 0,
        totalLosses: 0,
        language: 'en',
        startedAt: null,
        lastActionAt: null,
        // Testing phase tracking
        velocityTestPassed: false,
        cardTestPassed: false,
        // Evasion phase
        fraudMethod: null,
    },
    
    state: null,
    
    init() {
        this.load();
        this.updateUI();
        
        // Show continue button if game exists
        if (this.state.phase !== 'idle' || this.state.roundsPlayed > 0) {
            document.getElementById('continue-btn')?.classList.remove('hidden');
        }
    },
    
    load() {
        const saved = localStorage.getItem(this.STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                
                // Migration: convert old 'credits' to 'dollars'
                if (parsed.credits !== undefined && parsed.dollars === undefined) {
                    parsed.dollars = parsed.credits;
                    delete parsed.credits;
                }
                
                this.state = { ...this.defaults, ...parsed };
            } catch (e) {
                console.error('Failed to load game state:', e);
                this.state = { ...this.defaults };
            }
        } else {
            this.state = { ...this.defaults };
        }
        
        // Ensure dollars is a valid number
        if (typeof this.state.dollars !== 'number' || isNaN(this.state.dollars)) {
            this.state.dollars = 500;
        }
    },
    
    save() {
        this.state.lastActionAt = new Date().toISOString();
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    },
    
    reset() {
        this.state = { 
            ...this.defaults,
            language: this.state?.language || 'en',
            startedAt: new Date().toISOString()
        };
        this.save();
    },
    
    updateUI() {
        // Update dollars display
        const creditsEl = document.getElementById('credits-display');
        if (creditsEl) creditsEl.textContent = `$${this.state.dollars}`;
        
        // Update crypto display
        const cryptoEl = document.getElementById('crypto-display');
        if (cryptoEl) {
            if (this.state.cryptoBalance > 0) {
                cryptoEl.textContent = `${this.state.cryptoBalance} ${(this.state.cryptoType || 'BTC').toUpperCase()}`;
                cryptoEl.parentElement?.classList.remove('hidden');
            } else {
                cryptoEl.parentElement?.classList.add('hidden');
            }
        }
        
        // Update level display
        const levelEl = document.getElementById('level-display');
        if (levelEl) {
            const levelMap = { script_kiddie: 'L1', intermediate: 'L2', apt: 'L3' };
            levelEl.textContent = levelMap[this.state.level] || 'L1';
        }
        
        // Update heat meter
        HeatMeterUI.update(this.state.heat);
        
        // Update phase display
        const phaseEl = document.getElementById('phase-display');
        if (phaseEl && window.TRANSLATIONS?.phases) {
            phaseEl.textContent = window.TRANSLATIONS.phases[this.state.phase] || this.state.phase;
        }
        
        // Update inventory display (always visible)
        this.updateInventoryDisplay();
    },
    
    updateInventoryDisplay() {
        const container = document.getElementById('inventory-sidebar');
        if (!container) return;
        
        const inventory = this.state.inventory;
        if (inventory.length === 0) {
            container.innerHTML = '<div class="text-xs text-terminal-dim italic">Empty</div>';
            return;
        }
        
        const t = window.TRANSLATIONS?.items || {};
        container.innerHTML = inventory.map(item => {
            const itemT = t[item.id] || { name: item.id };
            return `<div class="text-xs py-1 border-b border-terminal-dim/20">• ${itemT.name}</div>`;
        }).join('');
    },
    
    get(key) {
        return this.state[key];
    },
    
    set(key, value) {
        this.state[key] = value;
        this.save();
        this.updateUI();
    },
    
    addDollars(amount) {
        this.state.dollars += amount;
        this.state.totalEarnings += amount;
        this.save();
        this.updateUI();
    },
    
    spendDollars(amount) {
        if (this.state.dollars >= amount) {
            this.state.dollars -= amount;
            this.save();
            this.updateUI();
            return true;
        }
        return false;
    },
    
    spendCrypto(amount) {
        if (this.state.cryptoBalance >= amount) {
            this.state.cryptoBalance -= amount;
            this.save();
            this.updateUI();
            return true;
        }
        return false;
    },
    
    addCrypto(amount) {
        this.state.cryptoBalance += amount;
        this.save();
        this.updateUI();
    },
    
    addHeat(amount, source = '') {
        this.state.heat = Math.min(100, this.state.heat + amount);
        this.save();
        this.updateUI();
        
        // Check thresholds
        if (this.state.heat >= 100) {
            GameEngine.getBusted(`heat_exceeded_${source}`);
        } else if (this.state.heat >= 85) {
            GameEngine.showSunkCostDecision();
        }
    },
    
    addToInventory(item) {
        this.state.inventory.push(item);
        this.save();
    },
    
    removeFromInventory(itemId) {
        this.state.inventory = this.state.inventory.filter(i => i.id !== itemId);
        this.save();
    }
};


// Game Engine - Main game logic controller
const GameEngine = {
    
    startNewGame() {
        // Show theme selector first
        if (typeof ThemeManager !== 'undefined') {
            // Clear previous callback
            ThemeManager.onConfirm = null;
            ThemeManager.showThemeSelector();
            // Store callback to start game after theme selection
            ThemeManager.onConfirm = () => {
                this.actuallyStartNewGame();
            };
        } else {
            this.actuallyStartNewGame();
        }
    },
    
    actuallyStartNewGame() {
        // Full reset - clear all game state
        GameState.state = { ...GameState.defaults };
        GameState.state.language = localStorage.getItem('gameLang') || 'en';
        GameState.state.startedAt = new Date().toISOString();
        GameState.save();
        
        // Ensure phase is reconnaissance
        GameState.set('phase', 'reconnaissance');
        this.showPhase('reconnaissance');
    },
    
    continueGame() {
        const phase = GameState.get('phase');
        if (phase === 'idle') {
            GameState.set('phase', 'reconnaissance');
            this.showPhase('reconnaissance');
        } else {
            this.showPhase(phase);
        }
    },
    
    showPhase(phase) {
        // Hide all screens
        document.getElementById('theme-selector-screen')?.classList.add('hidden');
        document.getElementById('welcome-screen')?.classList.add('hidden');
        document.getElementById('phase-recon')?.classList.add('hidden');
        document.getElementById('phase-testing')?.classList.add('hidden');
        document.getElementById('phase-evasion')?.classList.add('hidden');
        document.getElementById('phase-laundering')?.classList.add('hidden');
        document.getElementById('busted-screen')?.classList.add('hidden');
        
        // Show appropriate phase
        switch (phase) {
            case 'idle':
                document.getElementById('welcome-screen')?.classList.remove('hidden');
                break;
            case 'reconnaissance':
                document.getElementById('phase-recon')?.classList.remove('hidden');
                if (typeof ReconPhase !== 'undefined') ReconPhase.init();
                break;
            case 'testing':
                document.getElementById('phase-testing')?.classList.remove('hidden');
                if (typeof TestingPhase !== 'undefined') TestingPhase.init();
                break;
            case 'evasion':
                document.getElementById('phase-evasion')?.classList.remove('hidden');
                if (typeof EvasionPhase !== 'undefined') EvasionPhase.init();
                break;
            case 'laundering':
                document.getElementById('phase-laundering')?.classList.remove('hidden');
                if (typeof LaunderingPhase !== 'undefined') LaunderingPhase.init();
                break;
            case 'busted':
                document.getElementById('busted-screen')?.classList.remove('hidden');
                break;
        }
        
        GameState.set('phase', phase);
    },
    
    advancePhase() {
        const phases = ['idle', 'reconnaissance', 'testing', 'evasion', 'laundering'];
        const currentIdx = phases.indexOf(GameState.get('phase'));
        
        if (currentIdx < phases.length - 1) {
            const nextPhase = phases[currentIdx + 1];
            this.showPhase(nextPhase);
        } else {
            // Completed all phases - check for win
            this.completeRound();
        }
    },
    
    completeRound() {
        const earnings = this.calculateEarnings();
        GameState.addCredits(earnings);
        GameState.set('roundsPlayed', GameState.get('roundsPlayed') + 1);
        GameState.set('roundsWon', GameState.get('roundsWon') + 1);
        
        // Reset round-specific state
        GameState.set('heat', 0);
        GameState.set('velocityScore', 0);
        GameState.set('geoScore', 0);
        GameState.set('deviceScore', 0);
        GameState.set('behaviorScore', 0);
        GameState.set('inventory', []);
        
        // Check level up
        this.checkLevelUp();
        
        // Show success message and return to idle
        alert(`Round complete! Earned ${earnings} credits.`);
        this.showPhase('idle');
    },
    
    calculateEarnings() {
        // Base earnings from inventory value
        let earnings = 0;
        const inventory = GameState.get('inventory');
        for (const item of inventory) {
            earnings += item.value || item.cost || 50;
        }
        
        // Multiplier based on level
        const levelMultipliers = { script_kiddie: 1, intermediate: 1.5, apt: 2.5 };
        earnings *= levelMultipliers[GameState.get('level')] || 1;
        
        return Math.floor(earnings);
    },
    
    checkLevelUp() {
        const earnings = GameState.get('totalEarnings');
        let newLevel = 'script_kiddie';
        
        if (earnings >= 5000) newLevel = 'apt';
        else if (earnings >= 1000) newLevel = 'intermediate';
        
        if (newLevel !== GameState.get('level')) {
            GameState.set('level', newLevel);
            alert(`Level Up! You are now: ${newLevel.toUpperCase()}`);
        }
    },
    
    getBusted(reason) {
        // Apply penalty
        const penalty = Math.max(100, Math.floor(GameState.get('credits') * 0.5));
        GameState.set('credits', Math.max(0, GameState.get('credits') - penalty));
        GameState.set('totalLosses', GameState.get('totalLosses') + penalty);
        
        // Add global heat
        GameState.set('globalHeat', Math.min(100, GameState.get('globalHeat') + 10));
        
        // Show bust reason
        const reasonEl = document.getElementById('bust-reason');
        if (reasonEl) {
            reasonEl.textContent = `Reason: ${reason.replace(/_/g, ' ')}. Lost ${penalty} credits.`;
        }
        
        // Show busted screen
        this.showPhase('busted');
    },
    
    showSunkCostDecision() {
        document.getElementById('sunk-cost-modal')?.classList.remove('hidden');
    },
    
    abortMission() {
        document.getElementById('sunk-cost-modal')?.classList.add('hidden');
        
        // Calculate and apply losses
        const inventory = GameState.get('inventory');
        const losses = inventory.reduce((sum, item) => sum + (item.cost || 0), 0);
        GameState.set('totalLosses', GameState.get('totalLosses') + losses);
        
        // Reset to idle
        GameState.set('inventory', []);
        GameState.set('heat', 0);
        this.showPhase('idle');
    },
    
    pushForward() {
        document.getElementById('sunk-cost-modal')?.classList.add('hidden');
        // Continue with current phase - risk bust
    },
    
    submitDefenseRule() {
        const ruleEl = document.getElementById('defense-rule');
        const rule = ruleEl?.value || '';
        
        if (rule.trim()) {
            console.log('Defense rule submitted:', rule);
            // Could send to server for analysis
            alert('Rule submitted! Great defensive thinking.');
        }
    },
    
    checkRaid() {
        const globalHeat = GameState.get('globalHeat');
        const threshold = 70;
        
        if (globalHeat > threshold) {
            const excess = globalHeat - threshold;
            const probability = 0.05 + (excess * 0.01);
            
            if (Math.random() < probability) {
                // RAID!
                this.triggerRaid();
                return true;
            }
        }
        return false;
    },
    
    triggerRaid() {
        // Game over - total loss
        GameState.reset();
        alert('DAWN RAID! Law enforcement has seized all assets. Game Over.');
        this.showPhase('idle');
    }
};


// Heat Meter UI Controller
const HeatMeterUI = {
    update(heat) {
        const fillEl = document.getElementById('heat-bar-fill');
        const valueEl = document.getElementById('heat-value');
        
        if (fillEl) {
            fillEl.style.width = `${heat}%`;
            
            // Update color based on heat level
            let color;
            if (heat < 25) color = '#22c55e';
            else if (heat < 50) color = '#eab308';
            else if (heat < 75) color = '#f97316';
            else color = '#ef4444';
            
            fillEl.style.background = `linear-gradient(90deg, #22c55e 0%, ${color} 100%)`;
        }
        
        if (valueEl) {
            valueEl.textContent = `${heat}%`;
            valueEl.className = heat >= 85 ? 'text-sm font-bold text-red-500 animate-pulse' : 'text-sm font-bold';
        }
    }
};


// Export for use in other modules
window.GameState = GameState;
window.GameEngine = GameEngine;
window.HeatMeterUI = HeatMeterUI;
