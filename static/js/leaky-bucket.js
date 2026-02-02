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
                <div class="font-bold text-terminal-accent mb-2">🪣 Rate Limiting (Leaky Bucket)</div>
                <p class="text-terminal-dim text-xs leading-relaxed">
                    Banks use <strong>"Leaky Bucket"</strong> algorithms to detect rapid fraudulent attempts.
                    <br>• <strong>Each card test fills the bucket</strong> (+10%)
                    <br>• The bucket slowly drains over time (-1%/sec)
                    <br>• If it overflows (100%) = your IP gets <span class="text-terminal-danger">BANNED</span>!
                    <br><br>Watch the bucket as you test cards on the left. Wait between tests!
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
            
            <!-- Strategy explanation -->
            <div class="mt-4 bg-terminal-warning/10 border border-terminal-warning/30 rounded p-3 text-xs">
                <strong>💡 "Low and Slow" Strategy:</strong> Real fraudsters wait between card tests to avoid detection. 
                The bucket drains over time, so space your tests apart to stay safe!
            </div>
            
            <!-- Sandbox Controls (optional) -->
            <details class="mt-3">
                <summary class="text-xs text-terminal-dim cursor-pointer">🧪 Sandbox (test manually)</summary>
                <div class="mt-2 flex justify-center gap-2">
                    <button onclick="LeakyBucket.addRequest()" class="btn-terminal text-xs py-1 px-2">+ Add</button>
                    <button onclick="LeakyBucket.burst(5)" class="btn-terminal warning text-xs py-1 px-2">⚡ Burst</button>
                    <button onclick="LeakyBucket.reset()" class="btn-terminal text-xs py-1 px-2">Reset</button>
                </div>
            </details>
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
    consecutiveDeclines: 0,
    
    init() {
        this.cardTested = GameState.get('cardTestPassed') || false;
        this.consecutiveDeclines = 0;
        
        // Render the complete testing UI
        this.render();
        this.checkCanAdvance();
    },
    
    render() {
        // Render card testing section
        const cardSection = document.getElementById('card-test-ui');
        if (cardSection) {
            cardSection.innerHTML = `
                <div class="text-center">
                    <!-- Goal Box -->
                    <div class="bg-terminal-accent/20 border-2 border-terminal-accent rounded p-4 mb-4">
                        <div class="text-lg font-bold text-terminal-accent mb-1">🎯 GOAL: Get 1 Approved Card</div>
                        <div class="text-xs text-terminal-dim">Each test fills the rate limiter. Don't overflow!</div>
                    </div>
                    
                    <!-- Card Display -->
                    <div class="text-5xl mb-3">💳</div>
                    <div class="text-sm text-terminal-dim mb-4">$1.00 Test Transaction</div>
                    
                    <!-- Result Display -->
                    <div id="card-result" class="h-12 flex items-center justify-center mb-4">
                        ${this.cardTested 
                            ? '<span class="text-green-400 text-xl font-bold">✓ CARD VERIFIED - Ready to proceed!</span>' 
                            : '<span class="text-terminal-dim">Click below to test a card</span>'}
                    </div>
                    
                    <!-- Test Button -->
                    <button 
                        id="test-card-btn"
                        onclick="TestingPhase.testCard()"
                        class="btn-terminal text-lg px-8 py-3 ${this.cardTested ? 'bg-green-500/20 border-green-500' : ''}"
                    >
                        ${this.cardTested ? '✓ Test Another Card' : '🧪 Test Card'}
                    </button>
                    
                    <!-- Decline Counter -->
                    <div class="mt-4 text-sm">
                        <span class="text-terminal-dim">Consecutive Declines:</span>
                        <span id="decline-count" class="font-bold ml-2">0</span>
                        <span class="text-terminal-dim">/3</span>
                        <span class="text-xs text-terminal-danger ml-2">(3 = BUSTED)</span>
                    </div>
                </div>
            `;
        }
        
        // Render rate limiter with clear connection
        const bucketSection = document.getElementById('leaky-bucket-viz');
        if (bucketSection) {
            bucketSection.innerHTML = `
                <!-- Connection indicator -->
                <div class="bg-terminal-warning/10 border border-terminal-warning/30 rounded p-3 mb-4 text-center">
                    <span class="text-terminal-warning font-bold">⚡ Each card test adds +10%</span>
                    <span class="text-terminal-dim text-xs ml-2">Drains slowly over time</span>
                </div>
                
                <!-- Bucket visual -->
                <div class="flex items-end justify-center gap-6">
                    <div class="relative">
                        <div class="leaky-bucket">
                            <div id="bucket-water" class="bucket-water" style="height: 0%"></div>
                            <div class="bucket-drain"></div>
                        </div>
                        <div class="absolute -right-10 top-0 h-full flex flex-col justify-between text-xs text-terminal-dim">
                            <span class="text-terminal-danger font-bold">100% 💀</span>
                            <span class="text-terminal-warning">80%</span>
                            <span>50%</span>
                            <span class="text-green-400">0%</span>
                        </div>
                    </div>
                    
                    <div class="text-left text-sm space-y-2">
                        <div>Level: <span id="bucket-level-text" class="font-bold">0%</span></div>
                        <div id="bucket-status" class="text-green-400 font-bold">✓ Safe</div>
                    </div>
                </div>
                
                <!-- Warning -->
                <div class="mt-4 text-center text-xs text-terminal-dim">
                    💡 <strong>Tip:</strong> Wait between tests to let the bucket drain!
                </div>
            `;
            
            // Start the drain timer
            LeakyBucket.startDrain();
        }
    },
    
    testCard() {
        // Add to leaky bucket (+10%)
        LeakyBucket.addRequest(1);
        
        const resultEl = document.getElementById('card-result');
        const roll = Math.random();
        
        if (roll < 0.45) {
            // APPROVED
            this.consecutiveDeclines = 0;
            this.cardTested = true;
            GameState.set('cardTestPassed', true);
            
            if (resultEl) {
                resultEl.innerHTML = `<span class="text-green-400 text-xl font-bold animate-pulse">✓ APPROVED - Card is valid!</span>`;
            }
            GameState.addHeat(5, 'card_test');
            this.checkCanAdvance();
            
            // Update button
            const btn = document.getElementById('test-card-btn');
            if (btn) {
                btn.textContent = '✓ Test Another Card';
                btn.classList.add('bg-green-500/20', 'border-green-500');
            }
        } else if (roll < 0.75) {
            // SOFT DECLINE
            this.consecutiveDeclines++;
            if (resultEl) {
                resultEl.innerHTML = `<span class="text-terminal-warning text-xl font-bold">⚠️ Soft Decline - Try again!</span>`;
            }
            GameState.addHeat(15, 'soft_decline');
        } else {
            // HARD DECLINE
            this.consecutiveDeclines++;
            if (resultEl) {
                resultEl.innerHTML = `<span class="text-terminal-danger text-xl font-bold">✗ HARD DECLINE - Card flagged!</span>`;
            }
            GameState.addHeat(35, 'hard_decline');
        }
        
        // Update decline counter
        const countEl = document.getElementById('decline-count');
        if (countEl) {
            countEl.textContent = this.consecutiveDeclines;
            countEl.className = this.consecutiveDeclines >= 2 ? 'font-bold ml-2 text-terminal-danger' : 'font-bold ml-2';
        }
        
        // 3 consecutive declines = BUSTED
        if (this.consecutiveDeclines >= 3) {
            GameState.addHeat(100, 'velocity_blocked');
        }
    },
    
    checkCanAdvance() {
        const btn = document.getElementById('testing-advance-btn');
        if (btn) {
            btn.disabled = !this.cardTested;
            if (this.cardTested) {
                btn.textContent = 'Next Phase →';
                btn.classList.add('animate-pulse');
            }
        }
    }
};


window.LeakyBucket = LeakyBucket;
window.TestingPhase = TestingPhase;
