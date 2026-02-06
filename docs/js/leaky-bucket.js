/**
 * Leaky Bucket Algorithm & Testing Phase
 * Demonstrates velocity limits in fraud detection
 */

// =============================================================================
// LEAKY BUCKET VISUALIZATION
// =============================================================================

const LeakyBucket = {
    capacity: GAME_CONFIG.LEAKY_BUCKET.CAPACITY,
    currentLevel: 0,
    drainRate: GAME_CONFIG.LEAKY_BUCKET.DRAIN_RATE,
    
    intervalId: null,
    
    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = `
            <div class="bg-terminal-accent/10 border border-terminal-accent/30 rounded p-3 mb-4 text-sm">
                <div class="font-bold text-terminal-accent mb-2">🪣 ${t('rate_limiter.title', 'Rate Limiting (Leaky Bucket)')}</div>
                <p class="text-terminal-dim text-xs leading-relaxed">
                    ${t('rate_limiter.explanation', 'Banks use "Leaky Bucket" algorithms to detect rapid fraudulent attempts.')}
                    <br>• <strong>${t('rate_limiter.each_test', 'Each card test fills the bucket')}</strong> (+10%)
                    <br>• ${t('rate_limiter.drains', 'The bucket slowly drains over time')} (-1%/sec)
                    <br>• ${t('rate_limiter.overflow_warning', 'If it overflows (100%) = your IP gets')} <span class="text-terminal-danger">${t('rate_limiter.banned', 'BANNED')}!</span>
                </p>
            </div>
            
            <div class="flex items-end justify-center gap-8">
                <div class="relative">
                    <div class="leaky-bucket">
                        <div id="bucket-water" class="bucket-water" style="height: 0%"></div>
                        <div class="bucket-drain"></div>
                    </div>
                    <div class="absolute -right-8 top-0 h-full flex flex-col justify-between text-xs text-terminal-dim">
                        <span>100%</span>
                        <span class="text-terminal-danger">⚠️ 80%</span>
                        <span>50%</span>
                        <span>0%</span>
                    </div>
                </div>
                
                <div class="text-sm space-y-3">
                    <div class="flex justify-between gap-4">
                        <span class="text-terminal-dim">${t('rate_limiter.bucket_level', 'Bucket Level')}:</span>
                        <span id="bucket-level-text" class="font-bold">0%</span>
                    </div>
                    <div class="flex justify-between gap-4">
                        <span class="text-terminal-dim">${t('rate_limiter.fill_rate', 'Fill Rate')}:</span>
                        <span class="font-bold">+10%/${t('rate_limiter.per_req', 'req')}</span>
                    </div>
                    <div class="flex justify-between gap-4">
                        <span class="text-terminal-dim">${t('rate_limiter.drain_rate', 'Drain Rate')}:</span>
                        <span class="font-bold">-1%/${t('rate_limiter.per_sec', 'sec')}</span>
                    </div>
                    <div id="bucket-status" class="text-terminal-text font-bold">
                        ✓ ${t('rate_limiter.safe', 'Safe')}
                    </div>
                </div>
            </div>
            
            <div class="mt-4 bg-terminal-warning/10 border border-terminal-warning/30 rounded p-3 text-xs">
                <strong>💡 ${t('rate_limiter.strategy_title', '"Low and Slow" Strategy')}:</strong> 
                ${t('rate_limiter.strategy_desc', 'Real fraudsters wait between card tests. Space your tests apart!')}
            </div>
        `;
        
        this.startDrain();
    },
    
    startDrain() {
        this.stopDrain();
        
        this.intervalId = setInterval(() => {
            if (this.currentLevel > 0) {
                this.currentLevel = Math.max(0, this.currentLevel - this.drainRate);
                this.updateVisual();
            }
        }, GAME_CONFIG.LEAKY_BUCKET.DRAIN_INTERVAL);
    },
    
    stopDrain() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    },
    
    addRequest(amount = 1) {
        this.currentLevel += amount;
        
        if (this.currentLevel >= this.capacity) {
            this.overflow();
        } else {
            this.updateVisual();
        }
    },
    
    overflow() {
        this.currentLevel = this.capacity;
        this.updateVisual();
        
        const waterEl = document.getElementById('bucket-water');
        if (waterEl) {
            waterEl.style.background = 'linear-gradient(to top, #ef4444, #ff6666)';
        }
        
        const statusEl = document.getElementById('bucket-status');
        if (statusEl) {
            statusEl.innerHTML = `<span class="text-terminal-danger animate-pulse">⚠️ ${t('rate_limiter.overflow', 'OVERFLOW - IP BANNED')}</span>`;
        }
        
        // Add massive heat
        GameState.addHeat(GAME_CONFIG.HEAT.MAX, 'velocity_overflow');
        
        this.stopDrain();
    },
    
    updateVisual() {
        const percentage = (this.currentLevel / this.capacity) * 100;
        
        const waterEl = document.getElementById('bucket-water');
        if (waterEl) {
            waterEl.style.height = `${percentage}%`;
            
            if (percentage >= 80) {
                waterEl.style.background = 'linear-gradient(to top, #ef4444, #ff6666)';
            } else if (percentage >= 50) {
                waterEl.style.background = 'linear-gradient(to top, #f97316, #ffaa00)';
            } else {
                waterEl.style.background = 'linear-gradient(to top, #00aaff, #00ddff)';
            }
        }
        
        const levelText = document.getElementById('bucket-level-text');
        if (levelText) {
            levelText.textContent = `${Math.round(percentage)}%`;
        }
        
        const statusEl = document.getElementById('bucket-status');
        if (statusEl && this.currentLevel < this.capacity) {
            if (percentage >= 80) {
                statusEl.innerHTML = `<span class="text-terminal-danger">⚠️ ${t('rate_limiter.critical', 'Critical!')}</span>`;
            } else if (percentage >= 50) {
                statusEl.innerHTML = `<span class="text-terminal-warning">${t('rate_limiter.warning', 'Warning')}</span>`;
            } else {
                statusEl.innerHTML = `<span class="text-terminal-text">✓ ${t('rate_limiter.safe', 'Safe')}</span>`;
            }
        }
        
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
        this.stopDrain();
    }
};


// =============================================================================
// TESTING PHASE CONTROLLER
// =============================================================================

const TestingPhase = {
    cardTested: false,
    consecutiveDeclines: 0,
    cardCounter: 0,
    
    init() {
        this.cardTested = GameState.get('cardTestPassed') || false;
        this.consecutiveDeclines = 0;
        // Count existing tested cards to continue numbering
        this.cardCounter = (GameState.get('inventory') || []).filter(i => i.id === 'tested_card').length;
        
        this.render();
        this._checkCanAdvance();
    },
    
    render() {
        this._renderCardTestUI();
        this._renderBucketUI();
    },
    
    _renderCardTestUI() {
        const cardSection = document.getElementById('card-test-ui');
        if (!cardSection) return;
        
        const testedCards = (GameState.get('inventory') || []).filter(i => i.id === 'tested_card');
        const cardCountHtml = testedCards.length > 0
            ? `<div id="tested-card-count" class="mt-3 p-2 bg-green-500/10 border border-green-500/30 rounded text-sm">
                    <span class="text-green-400 font-bold">💳 ${testedCards.length}</span> 
                    <span class="text-terminal-dim">${t('card_test.cards_ready', 'card(s) ready for cash out')}</span>
                    <div class="text-xs text-terminal-dim mt-1">${t('card_test.cards_hint', 'More cards = more cashout attempts. Switch cards to reduce heat!')}</div>
               </div>`
            : '';
        
        cardSection.innerHTML = `
            <div class="text-center">
                <div class="bg-terminal-accent/20 border-2 border-terminal-accent rounded p-4 mb-4">
                    <div class="text-lg font-bold text-terminal-accent mb-1">🎯 ${t('card_test.goal', 'GOAL: Test Cards for Cash Out')}</div>
                    <div class="text-xs text-terminal-dim">${t('card_test.goal_desc', "Each approved card can be used once during cash out. Test more for extra attempts!")}</div>
                </div>
                
                <div class="text-5xl mb-3">💳</div>
                <div class="text-sm text-terminal-dim mb-4">$1.00 ${t('card_test.test_transaction', 'Test Transaction')}</div>
                
                <div id="card-result" class="h-12 flex items-center justify-center mb-4">
                    ${this.cardTested 
                        ? `<span class="text-green-400 text-xl font-bold">✓ ${t('card_test.card_verified', 'CARD VERIFIED - Test more or proceed!')}</span>` 
                        : `<span class="text-terminal-dim">${t('card_test.click_to_test', 'Click below to test a card')}</span>`}
                </div>
                
                <button 
                    id="test-card-btn"
                    onclick="TestingPhase.testCard()"
                    class="btn-terminal text-lg px-8 py-3 ${this.cardTested ? 'bg-green-500/20 border-green-500' : ''}"
                >
                    ${this.cardTested ? `✓ ${t('card_test.test_another', 'Test Another Card')}` : `🧪 ${t('card_test.test_card', 'Test Card')}`}
                </button>
                
                ${cardCountHtml}
                
                <div class="mt-4 text-sm">
                    <span class="text-terminal-dim">${t('card_test.consecutive_declines', 'Consecutive Declines')}:</span>
                    <span id="decline-count" class="font-bold ml-2">0</span>
                    <span class="text-terminal-dim">/${GAME_CONFIG.CARD_TEST.MAX_CONSECUTIVE_DECLINES}</span>
                    <span class="text-xs text-terminal-danger ml-2">(${GAME_CONFIG.CARD_TEST.MAX_CONSECUTIVE_DECLINES} = ${t('card_test.busted', 'BUSTED')})</span>
                </div>
            </div>
        `;
    },
    
    _renderBucketUI() {
        const bucketSection = document.getElementById('leaky-bucket-viz');
        if (!bucketSection) return;
        
        bucketSection.innerHTML = `
            <div class="bg-terminal-warning/10 border border-terminal-warning/30 rounded p-3 mb-4 text-center">
                <span class="text-terminal-warning font-bold">⚡ ${t('rate_limiter.each_test_adds', 'Each card test adds +10%')}</span>
                <span class="text-terminal-dim text-xs ml-2">${t('rate_limiter.drains_slowly', 'Drains slowly over time')}</span>
            </div>
            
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
                    <div>${t('rate_limiter.level', 'Level')}: <span id="bucket-level-text" class="font-bold">0%</span></div>
                    <div id="bucket-status" class="text-green-400 font-bold">✓ ${t('rate_limiter.safe', 'Safe')}</div>
                </div>
            </div>
            
            <div class="mt-4 text-center text-xs text-terminal-dim">
                💡 <strong>${t('common.tip', 'Tip')}:</strong> ${t('rate_limiter.tip', 'Wait between tests to let the bucket drain!')}
            </div>
        `;
        
        LeakyBucket.startDrain();
    },
    
    testCard() {
        // Add to leaky bucket
        LeakyBucket.addRequest(GAME_CONFIG.CARD_TEST.BUCKET_FILL_PER_TEST);
        
        const resultEl = document.getElementById('card-result');
        const roll = Math.random();
        
        if (roll < GAME_CONFIG.CARD_TEST.APPROVE_THRESHOLD) {
            this._handleApproval(resultEl);
        } else if (roll < GAME_CONFIG.CARD_TEST.SOFT_DECLINE_THRESHOLD) {
            this._handleSoftDecline(resultEl);
        } else {
            this._handleHardDecline(resultEl);
        }
        
        this._updateDeclineCounter();
        
        // Check for consecutive decline bust
        if (this.consecutiveDeclines >= GAME_CONFIG.CARD_TEST.MAX_CONSECUTIVE_DECLINES) {
            GameState.addHeat(GAME_CONFIG.HEAT.MAX, 'velocity_blocked');
        }
    },
    
    _handleApproval(resultEl) {
        this.consecutiveDeclines = 0;
        this.cardTested = true;
        this.cardCounter++;
        GameState.set('cardTestPassed', true);
        
        // Add tested card to inventory (usable in Phase 4 cash out)
        const cardLabel = `Card #${this.cardCounter}`;
        GameState.addToInventory({
            id: 'tested_card',
            name: cardLabel,
            cardNumber: this.cardCounter,
            cost: 0,
            heat: 0,
            expiresIn: 1
        });
        
        if (resultEl) {
            resultEl.innerHTML = `<span class="text-green-400 text-xl font-bold animate-pulse">✓ ${cardLabel} ${t('card_test.approved_valid', 'APPROVED - Added to inventory!')}</span>`;
        }
        
        GameState.addHeat(GAME_CONFIG.HEAT.CARD_TEST_APPROVE, 'card_test');
        this._checkCanAdvance();
        this._renderCardTestUI(); // Re-render to update card count
        
        const btn = document.getElementById('test-card-btn');
        if (btn) {
            btn.textContent = `✓ ${t('card_test.test_another', 'Test Another Card')}`;
            btn.classList.add('bg-green-500/20', 'border-green-500');
        }
    },
    
    _handleSoftDecline(resultEl) {
        this.consecutiveDeclines++;
        
        if (resultEl) {
            resultEl.innerHTML = `<span class="text-terminal-warning text-xl font-bold">⚠️ ${t('card_test.soft_decline_retry', 'Soft Decline - Try again!')}</span>`;
        }
        
        GameState.addHeat(GAME_CONFIG.HEAT.CARD_TEST_SOFT_DECLINE, 'soft_decline');
    },
    
    _handleHardDecline(resultEl) {
        this.consecutiveDeclines++;
        
        if (resultEl) {
            resultEl.innerHTML = `<span class="text-terminal-danger text-xl font-bold">✗ ${t('card_test.hard_decline_flagged', 'HARD DECLINE - Card flagged!')}</span>`;
        }
        
        GameState.addHeat(GAME_CONFIG.HEAT.CARD_TEST_HARD_DECLINE, 'hard_decline');
    },
    
    _updateDeclineCounter() {
        const countEl = document.getElementById('decline-count');
        if (countEl) {
            countEl.textContent = this.consecutiveDeclines;
            countEl.className = this.consecutiveDeclines >= 2 ? 'font-bold ml-2 text-terminal-danger' : 'font-bold ml-2';
        }
    },
    
    _checkCanAdvance() {
        const btn = document.getElementById('testing-advance-btn');
        if (!btn) return;
        
        btn.disabled = !this.cardTested;
        
        if (this.cardTested) {
            btn.textContent = t('common.next_phase', 'Next Phase') + ' →';
            btn.classList.add('animate-pulse');
        }
    },
    
    // Cleanup method to be called when leaving phase
    destroy() {
        LeakyBucket.destroy();
    }
};


// =============================================================================
// EXPORTS
// =============================================================================

window.LeakyBucket = LeakyBucket;
window.TestingPhase = TestingPhase;
