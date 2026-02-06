/**
 * Red Team: Financial Defense - Main Game JavaScript
 * Handles game state, localStorage persistence, UI coordination, and utilities
 */

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Translation helper - safely retrieves nested translation values
 * @param {string} path - Dot-notation path (e.g., 'evasion.proxy.datacenter')
 * @param {string} fallback - Default value if translation not found
 * @returns {string} The translated string or fallback
 */
function t(path, fallback = '') {
    if (!window.TRANSLATIONS) return fallback;
    return path.split('.').reduce((obj, key) => obj?.[key], window.TRANSLATIONS) ?? fallback;
}

/**
 * Get level configuration from constants
 * @param {string} levelId - Level identifier
 * @returns {object} Level configuration
 */
function getLevelConfig(levelId) {
    return GAME_CONFIG.LEVELS[levelId] || GAME_CONFIG.LEVELS.script_kiddie;
}

/**
 * Check if player has reached a level
 * @param {string} requiredLevel - Level to check
 * @param {string} playerLevel - Player's current level
 * @returns {boolean}
 */
function hasReachedLevel(requiredLevel, playerLevel) {
    const order = GAME_CONFIG.LEVEL_ORDER;
    return order.indexOf(playerLevel) >= order.indexOf(requiredLevel);
}

// Global translation helper
window.t = t;

// =============================================================================
// GAME STATE MANAGEMENT
// =============================================================================

const GameState = {
    STORAGE_KEY: 'redteam_game_state',
    
    /**
     * Get fresh defaults (deep cloned to avoid reference issues)
     * @returns {object} Fresh default state
     */
    getDefaults() {
        return {
            phase: 'idle',
            level: GAME_CONFIG.INITIAL.LEVEL,
            dollars: GAME_CONFIG.INITIAL.DOLLARS,
            cryptoBalance: GAME_CONFIG.INITIAL.CRYPTO,
            cryptoType: null,
            heat: GAME_CONFIG.INITIAL.HEAT,
            inventory: [], // Fresh array each time
            // Phase 1
            selectedScheme: null,
            hasTorConnection: false,
            // Phase 2
            cardTestPassed: false,
            velocityScore: 0,
            // Phase 3
            proxyType: null,
            fingerprintStrategy: null,
            fraudMethod: null,
            // Stats (persistent across rounds)
            roundsPlayed: 0,
            roundsWon: 0,
            totalEarnings: 0,
            totalLosses: 0,
            language: 'en',
        };
    },
    
    state: null,
    _listeners: [],
    
    /**
     * Initialize game state from localStorage or defaults
     */
    init() {
        this.load();
        this.updateUI();
        
        // Check level on init (in case totalEarnings changed externally)
        this._syncLevelWithEarnings();
        
        // Show continue button if game exists
        const hasSavedGame = this.state.phase !== 'idle' || this.state.roundsPlayed > 0;
        document.getElementById('continue-btn')?.classList.toggle('hidden', !hasSavedGame);
    },
    
    /**
     * Ensure level matches totalEarnings (fixes level up bug)
     */
    _syncLevelWithEarnings() {
        const earnings = this.state.totalEarnings || 0;
        const levelOrder = GAME_CONFIG.LEVEL_ORDER;
        let correctLevel = 'script_kiddie';
        
        // Find highest level player has earned (iterate in order)
        for (const levelId of levelOrder) {
            const threshold = GAME_CONFIG.LEVELS[levelId].threshold;
            if (earnings >= threshold) {
                correctLevel = levelId;
            }
        }
        
        if (this.state.level !== correctLevel) {
            this.state.level = correctLevel;
            this.save();
        }
    },
    
    /**
     * Load state from localStorage with migration support
     */
    load() {
        const saved = localStorage.getItem(this.STORAGE_KEY);
        const defaults = this.getDefaults();
        
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                
                // Migration: convert old 'credits' to 'dollars'
                if (parsed.credits !== undefined && parsed.dollars === undefined) {
                    parsed.dollars = parsed.credits;
                    delete parsed.credits;
                }
                
                // Merge with defaults, ensuring arrays are fresh
                this.state = { 
                    ...defaults, 
                    ...parsed,
                    // Ensure inventory is always an array
                    inventory: Array.isArray(parsed.inventory) ? [...parsed.inventory] : []
                };
            } catch (e) {
                console.error('Failed to load game state:', e);
                this.state = defaults;
            }
        } else {
            this.state = defaults;
        }
        
        // Ensure dollars is a valid number
        if (typeof this.state.dollars !== 'number' || isNaN(this.state.dollars)) {
            this.state.dollars = GAME_CONFIG.INITIAL.DOLLARS;
        }
    },
    
    /**
     * Save state to localStorage
     */
    save() {
        this.state.lastActionAt = new Date().toISOString();
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
        this._notifyListeners();
    },
    
    /**
     * Full reset for new game (clears everything except language)
     */
    reset() {
        const language = this.state?.language || 'en';
        
        // Clear localStorage first to ensure clean slate
        localStorage.removeItem(this.STORAGE_KEY);
        
        // Get fresh defaults
        this.state = this.getDefaults();
        this.state.language = language;
        this.state.startedAt = new Date().toISOString();
        
        this.save();
    },
    
    /**
     * Reset only round-specific state (keeps stats, dollars, crypto, inventory, level)
     */
    resetRound() {
        // Keep persistent state across rounds
        const persistent = {
            language: this.state.language,
            dollars: this.state.dollars,
            cryptoBalance: this.state.cryptoBalance,
            cryptoType: this.state.cryptoType,
            level: this.state.level,
            inventory: [...(this.state.inventory || [])],
            roundsPlayed: this.state.roundsPlayed,
            roundsWon: this.state.roundsWon,
            totalEarnings: this.state.totalEarnings,
            totalLosses: this.state.totalLosses,
            startedAt: this.state.startedAt
        };
        
        // Reset round-specific state (scheme, tor, proxy, fingerprint, etc.)
        this.state = {
            ...this.getDefaults(),
            ...persistent,
            phase: 'idle'
        };
        
        this.save();
    },
    
    /**
     * Subscribe to state changes
     * @param {function} callback - Function to call on state change
     * @returns {function} Unsubscribe function
     */
    subscribe(callback) {
        this._listeners.push(callback);
        return () => {
            this._listeners = this._listeners.filter(cb => cb !== callback);
        };
    },
    
    _notifyListeners() {
        this._listeners.forEach(cb => {
            try {
                cb(this.state);
            } catch (e) {
                console.error('State listener error:', e);
            }
        });
    },
    
    /**
     * Update all UI elements to reflect current state
     */
    updateUI() {
        // Update dollars display
        const creditsEl = document.getElementById('credits-display');
        if (creditsEl) creditsEl.textContent = `$${this.state.dollars}`;
        
        // Update crypto display
        this._updateCryptoDisplay();
        
        // Update level display
        const levelEl = document.getElementById('level-display');
        if (levelEl) {
            levelEl.textContent = getLevelConfig(this.state.level).display;
        }
        
        // Update heat meter
        if (typeof HeatMeterUI !== 'undefined') {
            HeatMeterUI.update(this.state.heat);
        }
        
        // Update phase display
        const phaseEl = document.getElementById('phase-display');
        if (phaseEl) {
            phaseEl.textContent = t(`phases.${this.state.phase}`, this.state.phase);
        }
        
        // Update scheme display in header
        this._updateSchemeDisplay();
        
        // Update inventory display
        this.updateInventoryDisplay();
    },
    
    _updateCryptoDisplay() {
        const cryptoEl = document.getElementById('crypto-display');
        if (!cryptoEl) return;
        
        if (this.state.cryptoBalance > 0) {
            const type = (this.state.cryptoType || 'BTC').toUpperCase();
            cryptoEl.textContent = `${this.state.cryptoBalance} ${type}`;
            cryptoEl.parentElement?.classList.remove('hidden');
        } else {
            cryptoEl.parentElement?.classList.add('hidden');
        }
    },
    
    _updateSchemeDisplay() {
        const schemeEl = document.getElementById('scheme-display');
        if (!schemeEl) return;
        
        const scheme = this.state.selectedScheme;
        if (scheme && GAME_CONFIG.SCHEMES[scheme]) {
            const config = GAME_CONFIG.SCHEMES[scheme];
            const name = t(`schemes.${scheme}.short`, scheme);
            schemeEl.textContent = `${config.icon} ${name}`;
            schemeEl.parentElement?.classList.remove('hidden');
        } else {
            schemeEl.parentElement?.classList.add('hidden');
        }
    },
    
    /**
     * Update inventory sidebar display with expiration info
     */
    updateInventoryDisplay() {
        const container = document.getElementById('inventory-sidebar');
        if (!container) return;
        
        const inventory = this.state.inventory;
        if (inventory.length === 0) {
            container.innerHTML = `<div class="text-xs text-terminal-dim italic">${t('recon.marketplace.empty', 'Empty')}</div>`;
            return;
        }
        
        container.innerHTML = inventory.map(item => {
            const name = t(`items.${item.id}.name`, item.name || item.id);
            const expiresIn = item.expiresIn;
            let expirationText = '';
            
            if (expiresIn !== undefined && expiresIn > 0) {
                const roundsText = t('common.rounds', 'rounds');
                const expiresColor = expiresIn <= 2 ? 'text-terminal-danger' : 
                                    expiresIn <= 3 ? 'text-terminal-warning' : 'text-terminal-dim';
                expirationText = `<span class="${expiresColor} text-xs ml-1">(${expiresIn} ${roundsText})</span>`;
            }
            
            return `<div class="text-xs py-1 border-b border-terminal-dim/20">• ${name}${expirationText}</div>`;
        }).join('');
    },
    
    // ==========================================================================
    // GETTERS & SETTERS
    // ==========================================================================
    
    get(key) {
        return this.state[key];
    },
    
    set(key, value) {
        this.state[key] = value;
        this.save();
        this.updateUI();
    },
    
    // ==========================================================================
    // CURRENCY OPERATIONS
    // ==========================================================================
    
    addDollars(amount) {
        this.state.dollars += amount;
        this.state.totalEarnings += amount;
        this.save();
        this.updateUI();
    },
    
    spendDollars(amount) {
        if (this.state.dollars < amount) return false;
        this.state.dollars -= amount;
        this.save();
        this.updateUI();
        return true;
    },
    
    addCrypto(amount, type = null) {
        this.state.cryptoBalance += amount;
        if (type) this.state.cryptoType = type;
        this.save();
        this.updateUI();
    },
    
    spendCrypto(amount) {
        if (this.state.cryptoBalance < amount) return false;
        this.state.cryptoBalance -= amount;
        this.save();
        this.updateUI();
        return true;
    },
    
    // ==========================================================================
    // HEAT OPERATIONS
    // ==========================================================================
    
    addHeat(amount, source = '') {
        const newHeat = Math.min(GAME_CONFIG.HEAT.MAX, this.state.heat + amount);
        this.state.heat = newHeat;
        this.save();
        this.updateUI();
        
        // Check thresholds
        if (newHeat >= GAME_CONFIG.HEAT.BUST_THRESHOLD) {
            GameEngine.getBusted(`heat_exceeded_${source}`);
        } else if (newHeat >= GAME_CONFIG.HEAT.WARNING_THRESHOLD) {
            GameEngine.showSunkCostDecision();
        }
    },
    
    setHeat(value) {
        this.state.heat = Math.min(GAME_CONFIG.HEAT.MAX, Math.max(0, value));
        this.save();
        this.updateUI();
    },
    
    // ==========================================================================
    // INVENTORY OPERATIONS
    // ==========================================================================
    
    addToInventory(item) {
        // Add expiration from config if not already set
        if (item.expiresIn === undefined) {
            const itemConfig = GAME_CONFIG.ITEMS[item.id];
            if (itemConfig?.expiresIn) {
                item.expiresIn = itemConfig.expiresIn;
            }
        }
        this.state.inventory.push(item);
        this.save();
        this.updateInventoryDisplay();
    },
    
    removeFromInventory(itemId) {
        this.state.inventory = this.state.inventory.filter(i => i.id !== itemId);
        this.save();
        this.updateInventoryDisplay();
    },
    
    hasItem(itemId) {
        return this.state.inventory.some(i => i.id === itemId);
    },
    
    /**
     * Process item expiration at end of round
     * Decrements expiresIn and removes expired items
     * @returns {array} List of expired item names
     */
    processItemExpiration() {
        const expiredItems = [];
        
        this.state.inventory = this.state.inventory.filter(item => {
            if (item.expiresIn !== undefined) {
                item.expiresIn--;
                if (item.expiresIn <= 0) {
                    expiredItems.push(t(`items.${item.id}.name`, item.name || item.id));
                    return false; // Remove expired item
                }
            }
            return true;
        });
        
        if (expiredItems.length > 0) {
            this.save();
            this.updateInventoryDisplay();
        }
        
        return expiredItems;
    }
};


// =============================================================================
// MESSAGE DISPLAY SYSTEM
// =============================================================================

const MessageSystem = {
    container: null,
    
    init() {
        // Create floating message container if it doesn't exist
        if (!document.getElementById('message-container')) {
            const container = document.createElement('div');
            container.id = 'message-container';
            container.className = 'fixed top-20 right-4 z-50 space-y-2 max-w-sm';
            document.body.appendChild(container);
        }
        this.container = document.getElementById('message-container');
    },
    
    show(message, type = 'info', duration = 3000) {
        if (!this.container) this.init();
        
        const colors = {
            error: 'bg-red-500/90 border-red-400',
            success: 'bg-green-500/90 border-green-400',
            warning: 'bg-yellow-500/90 border-yellow-400',
            info: 'bg-blue-500/90 border-blue-400'
        };
        
        const icons = {
            error: '✗',
            success: '✓',
            warning: '⚠',
            info: 'ℹ'
        };
        
        const msgEl = document.createElement('div');
        msgEl.className = `${colors[type]} text-white px-4 py-3 rounded border shadow-lg 
                          transform transition-all duration-300 translate-x-full opacity-0`;
        msgEl.innerHTML = `
            <div class="flex items-center gap-2">
                <span class="text-lg">${icons[type]}</span>
                <span class="text-sm">${message}</span>
            </div>
        `;
        
        this.container.appendChild(msgEl);
        
        // Animate in
        requestAnimationFrame(() => {
            msgEl.classList.remove('translate-x-full', 'opacity-0');
        });
        
        // Auto remove
        setTimeout(() => {
            msgEl.classList.add('translate-x-full', 'opacity-0');
            setTimeout(() => msgEl.remove(), 300);
        }, duration);
    },
    
    error(msg, duration) { this.show(msg, 'error', duration); },
    success(msg, duration) { this.show(msg, 'success', duration); },
    warning(msg, duration) { this.show(msg, 'warning', duration); },
    info(msg, duration) { this.show(msg, 'info', duration); }
};

window.Message = MessageSystem;


// =============================================================================
// GAME ENGINE - Main game logic controller
// =============================================================================

const GameEngine = {
    
    startNewGame() {
        // Always show theme picker so player can choose their experience
        if (typeof ThemeManager !== 'undefined') {
            ThemeManager.onConfirm = null;
            ThemeManager.showThemeSelector();
            ThemeManager.onConfirm = () => this.actuallyStartNewGame();
        } else {
            this.actuallyStartNewGame();
        }
    },
    
    actuallyStartNewGame() {
        // Full reset
        GameState.reset();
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
        // All phase screens
        const screens = [
            'theme-selector-screen',
            'welcome-screen',
            'phase-recon',
            'phase-testing',
            'phase-evasion',
            'phase-laundering',
            'busted-screen'
        ];
        
        // Hide all screens
        screens.forEach(id => {
            document.getElementById(id)?.classList.add('hidden');
        });
        
        // Phase to screen mapping
        const phaseScreens = {
            idle: 'welcome-screen',
            reconnaissance: 'phase-recon',
            testing: 'phase-testing',
            evasion: 'phase-evasion',
            laundering: 'phase-laundering',
            busted: 'busted-screen'
        };
        
        // Phase initializers
        const phaseInits = {
            reconnaissance: () => typeof ReconPhase !== 'undefined' && ReconPhase.init(),
            testing: () => typeof TestingPhase !== 'undefined' && TestingPhase.init(),
            evasion: () => typeof EvasionPhase !== 'undefined' && EvasionPhase.init(),
            laundering: () => typeof LaunderingPhase !== 'undefined' && LaunderingPhase.init()
        };
        
        // Show appropriate screen
        const screenId = phaseScreens[phase];
        if (screenId) {
            document.getElementById(screenId)?.classList.remove('hidden');
        }
        
        // Initialize phase if needed
        if (phaseInits[phase]) {
            phaseInits[phase]();
        }
        
        GameState.set('phase', phase);
    },
    
    advancePhase() {
        const phases = ['idle', 'reconnaissance', 'testing', 'evasion', 'laundering'];
        const currentIdx = phases.indexOf(GameState.get('phase'));
        
        if (currentIdx < phases.length - 1) {
            this.showPhase(phases[currentIdx + 1]);
        } else {
            this.completeRound();
        }
    },
    
    completeRound() {
        const earnings = this.calculateEarnings();
        
        // Add earnings and update stats
        GameState.addDollars(earnings);
        GameState.set('roundsPlayed', GameState.get('roundsPlayed') + 1);
        GameState.set('roundsWon', GameState.get('roundsWon') + 1);
        
        // Check for level up before resetting
        this.checkLevelUp();
        
        // Process item expiration (tested cards etc. with expiresIn: 1 expire after this round)
        const expiredItems = GameState.processItemExpiration();
        if (expiredItems.length > 0) {
            Message.warning(`${t('messages.items_expired', 'Items expired')}: ${expiredItems.join(', ')}`);
        }
        
        // Reset only round-specific state (keeps dollars, level, stats)
        GameState.resetRound();
        
        Message.success(`${t('messages.round_complete', 'Round complete!')} +$${earnings}`);
        this.showPhase('idle');
    },
    
    calculateEarnings() {
        let earnings = 0;
        const inventory = GameState.get('inventory');
        
        for (const item of inventory) {
            earnings += item.value || item.cost || 50;
        }
        
        const levelConfig = getLevelConfig(GameState.get('level'));
        earnings *= levelConfig.multiplier;
        
        return Math.floor(earnings);
    },
    
    checkLevelUp() {
        const earnings = GameState.get('totalEarnings') || 0;
        const levels = GAME_CONFIG.LEVELS;
        const levelOrder = GAME_CONFIG.LEVEL_ORDER; // ['script_kiddie', 'intermediate', 'apt']
        const currentLevel = GameState.get('level');
        let newLevel = 'script_kiddie';
        
        // Find highest level earned (iterate in proper order)
        for (const levelId of levelOrder) {
            const threshold = levels[levelId].threshold;
            if (earnings >= threshold) {
                newLevel = levelId;
            }
        }
        
        // Only show message if actually leveling up
        if (newLevel !== currentLevel) {
            const currentIdx = levelOrder.indexOf(currentLevel);
            const newIdx = levelOrder.indexOf(newLevel);
            
            // Only level up, never down
            if (newIdx > currentIdx) {
                GameState.set('level', newLevel);
                Message.success(`${t('messages.level_up', 'Level Up!')} ${levels[newLevel].display}`);
            }
        }
    },
    
    /**
     * Continue playing after being busted (keeps inventory, dollars, crypto)
     * Goes directly to Phase 1 so the player can pick a new scheme immediately
     */
    continueAfterBust() {
        // Process item expiration (tested cards expire between rounds)
        GameState.processItemExpiration();
        
        GameState.resetRound();
        GameState.set('phase', 'reconnaissance');
        this.showPhase('reconnaissance');
    },
    
    getBusted(reason) {
        const currentDollars = GameState.get('dollars') || 0;
        const penalty = Math.max(
            GAME_CONFIG.BUST.MIN_PENALTY,
            Math.floor(currentDollars * GAME_CONFIG.BUST.PENALTY_PERCENT)
        );
        
        GameState.set('dollars', Math.max(0, currentDollars - penalty));
        GameState.set('totalLosses', GameState.get('totalLosses') + penalty);
        
        // Show bust reason
        const reasonEl = document.getElementById('bust-reason');
        if (reasonEl) {
            const reasonText = reason.replace(/_/g, ' ');
            reasonEl.textContent = `${t('messages.reason', 'Reason')}: ${reasonText}. ${t('messages.lost', 'Lost')} $${penalty}.`;
        }
        
        this.showPhase('busted');
    },
    
    showSunkCostDecision() {
        document.getElementById('sunk-cost-modal')?.classList.remove('hidden');
    },
    
    abortMission() {
        document.getElementById('sunk-cost-modal')?.classList.add('hidden');
        
        const inventory = GameState.get('inventory');
        const losses = inventory.reduce((sum, item) => sum + (item.cost || 0), 0);
        GameState.set('totalLosses', GameState.get('totalLosses') + losses);
        
        GameState.set('inventory', []);
        GameState.set('heat', 0);
        this.showPhase('idle');
    },
    
    pushForward() {
        document.getElementById('sunk-cost-modal')?.classList.add('hidden');
    }
};


// =============================================================================
// HEAT METER UI CONTROLLER
// =============================================================================

const HeatMeterUI = {
    update(heat) {
        const fillEl = document.getElementById('heat-bar-fill');
        const valueEl = document.getElementById('heat-value');
        
        if (fillEl) {
            fillEl.style.width = `${heat}%`;
            
            // Color based on heat level
            const colors = {
                0: '#22c55e',   // Green
                25: '#eab308',  // Yellow
                50: '#f97316',  // Orange
                75: '#ef4444'   // Red
            };
            
            let color = colors[0];
            if (heat >= 75) color = colors[75];
            else if (heat >= 50) color = colors[50];
            else if (heat >= 25) color = colors[25];
            
            fillEl.style.background = `linear-gradient(90deg, #22c55e 0%, ${color} 100%)`;
        }
        
        if (valueEl) {
            valueEl.textContent = `${heat}%`;
            valueEl.className = heat >= GAME_CONFIG.HEAT.WARNING_THRESHOLD 
                ? 'text-sm font-bold text-red-500 animate-pulse' 
                : 'text-sm font-bold';
        }
    }
};


// =============================================================================
// GLOBAL ERROR HANDLER
// =============================================================================

window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    // Don't show to user in production, but log for debugging
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});


// =============================================================================
// EXPORTS
// =============================================================================

window.GameState = GameState;
window.GameEngine = GameEngine;
window.HeatMeterUI = HeatMeterUI;
window.getLevelConfig = getLevelConfig;
window.hasReachedLevel = hasReachedLevel;
