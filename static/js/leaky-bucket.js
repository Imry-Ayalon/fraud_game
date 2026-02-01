/**
 * Leaky Bucket Algorithm Visualization
 * Demonstrates velocity limits in fraud detection
 */

const LeakyBucket = {
    capacity: 10,
    currentLevel: 0,
    drainRate: 1,  // Units per second
    fillRate: 1,   // Units per request
    
    isRunning: false,
    intervalId: null,
    
    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const t = window.TRANSLATIONS?.testing?.velocity || {};
        
        container.innerHTML = `
            <!-- Educational Info -->
            <div class="bg-terminal-accent/10 border border-terminal-accent/30 rounded p-3 mb-4 text-sm">
                <div class="font-bold text-terminal-accent mb-2">🎯 Goal: Test your stolen credentials</div>
                <p class="text-terminal-dim text-xs leading-relaxed">
                    Banks use <strong>"Leaky Bucket"</strong> algorithms to detect rapid fraudulent attempts.
                    <br>• Each request fills the bucket
                    <br>• The bucket slowly drains over time
                    <br>• If it overflows = your IP gets BANNED!
                    <br><br><strong>Your goal:</strong> Stay under 80% while testing cards. Wait between requests!
                </p>
            </div>
            
            <div class="flex items-end justify-center gap-8">
                <!-- Bucket visualization -->
                <div class="relative">
                    <div class="leaky-bucket">
                        <div id="bucket-water" class="bucket-water" style="height: 0%"></div>
                        <div class="bucket-drain"></div>
                    </div>
                    
                    <!-- Level markers -->
                    <div class="absolute -right-8 top-0 h-full flex flex-col justify-between text-xs text-terminal-dim">
                        <span>100%</span>
                        <span class="text-terminal-danger">⚠️ 80%</span>
                        <span>50%</span>
                        <span>0%</span>
                    </div>
                </div>
                
                <!-- Stats panel -->
                <div class="text-sm space-y-3">
                    <div class="flex justify-between gap-4">
                        <span class="text-terminal-dim">${t.bucket || 'Bucket Level'}:</span>
                        <span id="bucket-level-text" class="font-bold">0%</span>
                    </div>
                    <div class="flex justify-between gap-4">
                        <span class="text-terminal-dim">${t.fill_rate || 'Fill Rate'}:</span>
                        <span id="fill-rate-text" class="font-bold">1/req</span>
                    </div>
                    <div class="flex justify-between gap-4">
                        <span class="text-terminal-dim">${t.drain_rate || 'Drain Rate'}:</span>
                        <span id="drain-rate-text" class="font-bold">1/sec</span>
                    </div>
                    <div id="bucket-status" class="text-terminal-text font-bold">
                        ${t.safe || 'Safe'}
                    </div>
                </div>
            </div>
            
            <!-- Controls -->
            <div class="mt-6 flex justify-center gap-4">
                <button 
                    id="bucket-add-btn"
                    onclick="LeakyBucket.addRequest()"
                    class="btn-terminal"
                >
                    + Add Request
                </button>
                <button 
                    id="bucket-burst-btn"
                    onclick="LeakyBucket.burst(5)"
                    class="btn-terminal warning"
                    title="WARNING: This is risky!"
                >
                    ⚡ Burst (5) - RISKY!
                </button>
                <button 
                    id="bucket-reset-btn"
                    onclick="LeakyBucket.reset()"
                    class="btn-terminal"
                >
                    Reset
                </button>
            </div>
            
            <!-- Strategy explanation -->
            <div class="mt-4 bg-terminal-warning/10 border border-terminal-warning/30 rounded p-3 text-xs">
                <strong>💡 "Low and Slow" Strategy:</strong> Real fraudsters wait between requests to avoid detection. 
                The bucket drains at 1 unit/sec, so space your requests at least 1 second apart to stay safe!
            </div>
        `;
        
        // Start drain timer
        this.startDrain();
    },
    
    startDrain() {
        if (this.intervalId) clearInterval(this.intervalId);
        
        this.intervalId = setInterval(() => {
            if (this.currentLevel > 0) {
                this.currentLevel = Math.max(0, this.currentLevel - this.drainRate * 0.1);
                this.updateVisual();
            }
        }, 100);
    },
    
    addRequest(amount = 1) {
        this.currentLevel += amount;
        
        // Check overflow
        if (this.currentLevel >= this.capacity) {
            this.overflow();
        } else {
            this.updateVisual();
        }
    },
    
    burst(count) {
        // Rapid fire requests
        let added = 0;
        const burstInterval = setInterval(() => {
            this.addRequest(1);
            added++;
            if (added >= count || this.currentLevel >= this.capacity) {
                clearInterval(burstInterval);
            }
        }, 100);
    },
    
    overflow() {
        this.currentLevel = this.capacity;
        this.updateVisual();
        
        // Visual feedback
        const waterEl = document.getElementById('bucket-water');
        if (waterEl) {
            waterEl.style.background = 'linear-gradient(to top, #ef4444, #ff6666)';
        }
        
        const statusEl = document.getElementById('bucket-status');
        if (statusEl) {
            const t = window.TRANSLATIONS?.testing?.velocity || {};
            statusEl.innerHTML = `<span class="text-terminal-danger animate-pulse">${t.overflow || '⚠️ OVERFLOW - IP BANNED'}</span>`;
        }
        
        // Add massive heat
        GameState.addHeat(100, 'velocity_overflow');
        
        // Stop drain temporarily
        clearInterval(this.intervalId);
    },
    
    updateVisual() {
        const percentage = (this.currentLevel / this.capacity) * 100;
        
        // Update water level
        const waterEl = document.getElementById('bucket-water');
        if (waterEl) {
            waterEl.style.height = `${percentage}%`;
            
            // Color based on level
            if (percentage >= 80) {
                waterEl.style.background = 'linear-gradient(to top, #ef4444, #ff6666)';
            } else if (percentage >= 50) {
                waterEl.style.background = 'linear-gradient(to top, #f97316, #ffaa00)';
            } else {
                waterEl.style.background = 'linear-gradient(to top, #00aaff, #00ddff)';
            }
        }
        
        // Update text
        const levelText = document.getElementById('bucket-level-text');
        if (levelText) {
            levelText.textContent = `${Math.round(percentage)}%`;
        }
        
        // Update status
        const statusEl = document.getElementById('bucket-status');
        if (statusEl && this.currentLevel < this.capacity) {
            const t = window.TRANSLATIONS?.testing?.velocity || {};
            if (percentage >= 80) {
                statusEl.innerHTML = `<span class="text-terminal-danger">⚠️ Critical!</span>`;
            } else if (percentage >= 50) {
                statusEl.innerHTML = `<span class="text-terminal-warning">Warning</span>`;
            } else {
                statusEl.innerHTML = `<span class="text-terminal-text">${t.safe || 'Safe'}</span>`;
            }
        }
        
        // Update game state
        GameState.set('velocityScore', Math.round(percentage));
    },
    
    reset() {
        this.currentLevel = 0;
        this.updateVisual();
        this.startDrain();
        
        const waterEl = document.getElementById('bucket-water');
        if (waterEl) {
            waterEl.style.background = 'linear-gradient(to top, #00aaff, #00ddff)';
        }
    },
    
    destroy() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }
};


// Testing Phase Controller
const TestingPhase = {
    cardTested: false,
    velocityOk: false,
    
    init() {
        this.cardTested = GameState.get('cardTestPassed') || false;
        this.velocityOk = GameState.get('velocityTestPassed') || false;
        
        LeakyBucket.render('leaky-bucket-viz');
        
        // Show card testing section immediately
        document.getElementById('card-test-section')?.classList.remove('hidden');
        this.renderCardTest();
        
        this.checkCanAdvance();
    },
    
    renderCardTest() {
        const container = document.getElementById('card-test-ui');
        if (!container) return;
        
        const t = window.TRANSLATIONS?.testing?.cards || {};
        
        container.innerHTML = `
            <!-- Educational Info -->
            <div class="bg-terminal-accent/10 border border-terminal-accent/30 rounded p-3 mb-4 text-sm">
                <div class="font-bold text-terminal-accent mb-2">💳 Card Testing</div>
                <p class="text-terminal-dim text-xs leading-relaxed">
                    Fraudsters test stolen cards with small $1 "donations" to charities.
                    <br>• <span class="text-green-400">Approved</span> = Card is valid and usable
                    <br>• <span class="text-yellow-400">Soft Decline</span> = Maybe a limit issue, can retry
                    <br>• <span class="text-red-400">Hard Decline</span> = Card is blocked/stolen flag raised
                    <br><br><strong>Goal:</strong> Get at least ONE approval to proceed!
                </p>
            </div>
            
            <div class="text-center">
                <div class="mb-4">
                    <div class="text-4xl mb-2">💳</div>
                    <div class="text-sm text-terminal-dim">${t.test_amount || 'Test Amount: $1.00'}</div>
                </div>
                
                <div id="card-result" class="mb-4 h-8">
                    ${this.cardTested ? '<span class="text-terminal-text text-lg font-bold">✓ Card Verified!</span>' : ''}
                </div>
                
                <div class="flex justify-center gap-4">
                    <button 
                        id="test-card-btn"
                        onclick="TestingPhase.testCard()"
                        class="btn-terminal ${this.cardTested ? 'opacity-50' : ''}"
                    >
                        ${this.cardTested ? '✓ Card Tested' : 'Test Card'}
                    </button>
                </div>
                
                <div id="decline-counter" class="mt-4 text-xs text-terminal-dim">
                    ${t.consecutive || 'Consecutive Declines'}: <span id="decline-count">0</span>/3
                </div>
            </div>
        `;
    },
    
    consecutiveDeclines: 0,
    
    testCard() {
        // Add to leaky bucket
        LeakyBucket.addRequest();
        
        const resultEl = document.getElementById('card-result');
        const t = window.TRANSLATIONS?.testing?.cards || {};
        
        // Random outcome
        const roll = Math.random();
        
        if (roll < 0.4) {
            // Approved - slightly higher chance for game flow
            this.consecutiveDeclines = 0;
            this.cardTested = true;
            GameState.set('cardTestPassed', true);
            
            if (resultEl) {
                resultEl.innerHTML = `<span class="text-terminal-text text-lg font-bold">✓ ${t.approved || 'Approved'} - Card Valid!</span>`;
            }
            GameState.addHeat(5, 'card_test');
            
            // Enable advance
            this.checkCanAdvance();
        } else if (roll < 0.75) {
            // Soft decline
            this.consecutiveDeclines++;
            if (resultEl) {
                resultEl.innerHTML = `<span class="text-terminal-warning text-lg font-bold">⚠️ ${t.soft_decline || 'Soft Decline'} - Try Again</span>`;
            }
            GameState.addHeat(15, 'soft_decline');
        } else {
            // Hard decline
            this.consecutiveDeclines++;
            if (resultEl) {
                resultEl.innerHTML = `<span class="text-terminal-danger text-lg font-bold">✗ ${t.hard_decline || 'Hard Decline'}</span>`;
            }
            GameState.addHeat(35, 'hard_decline');
        }
        
        // Update counter
        const countEl = document.getElementById('decline-count');
        if (countEl) countEl.textContent = this.consecutiveDeclines;
        
        // Check for hard block (3 consecutive declines)
        if (this.consecutiveDeclines >= 3) {
            GameState.addHeat(100, 'hard_block');
        }
    },
    
    checkCanAdvance() {
        const btn = document.getElementById('testing-advance-btn');
        // Can advance if card was tested successfully
        if (btn) {
            btn.disabled = !this.cardTested;
        }
    }
};


window.LeakyBucket = LeakyBucket;
window.TestingPhase = TestingPhase;
