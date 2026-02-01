/**
 * Behavioral Biometrics Tracking
 * Tracks mouse movements and keystroke dynamics to detect bot behavior
 */

const BiometricsTracker = {
    mouseMovements: [],
    keystrokes: [],
    isTracking: false,
    containerId: null,
    
    init(containerId) {
        this.containerId = containerId;
        this.render();
    },
    
    render() {
        const container = document.getElementById(this.containerId);
        if (!container) return;
        
        const t = window.TRANSLATIONS?.testing?.biometrics || {};
        
        container.innerHTML = `
            <div class="space-y-4">
                <!-- Mouse tracking area -->
                <div>
                    <div class="text-sm mb-2">${t.mouse || 'Mouse Movement'}</div>
                    <div 
                        id="mouse-track-area" 
                        class="biometrics-area bg-black/30 cursor-crosshair"
                        onmousemove="BiometricsTracker.trackMouse(event)"
                    >
                        <div class="absolute inset-0 flex items-center justify-center text-terminal-dim text-sm pointer-events-none">
                            Move your mouse here naturally
                        </div>
                        <svg id="mouse-trail-svg" class="absolute inset-0 w-full h-full pointer-events-none">
                            <path id="mouse-path" fill="none" stroke="#00aaff" stroke-width="2" opacity="0.5"/>
                        </svg>
                    </div>
                </div>
                
                <!-- Keystroke tracking -->
                <div>
                    <div class="text-sm mb-2">${t.keyboard || 'Keystroke Dynamics'}</div>
                    <input 
                        type="text" 
                        id="keystroke-input"
                        class="input-terminal w-full"
                        placeholder="Type something here..."
                        onkeydown="BiometricsTracker.keyDown(event)"
                        onkeyup="BiometricsTracker.keyUp(event)"
                    />
                </div>
                
                <!-- Analysis result -->
                <div id="biometrics-result" class="text-center py-4">
                    <button 
                        onclick="BiometricsTracker.analyze()"
                        class="btn-terminal"
                    >
                        Analyze Behavior
                    </button>
                </div>
                
                <!-- Tip -->
                <div class="text-xs text-terminal-dim text-center">
                    💡 ${t.tip || 'Move naturally - straight lines and instant typing expose bots'}
                </div>
            </div>
        `;
        
        this.isTracking = true;
        this.mouseMovements = [];
        this.keystrokes = [];
    },
    
    trackMouse(event) {
        if (!this.isTracking) return;
        
        const area = document.getElementById('mouse-track-area');
        if (!area) return;
        
        const rect = area.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        this.mouseMovements.push({
            x,
            y,
            timestamp: performance.now()
        });
        
        // Draw trail
        this.drawMouseTrail();
        
        // Limit stored movements
        if (this.mouseMovements.length > 500) {
            this.mouseMovements = this.mouseMovements.slice(-500);
        }
    },
    
    drawMouseTrail() {
        const path = document.getElementById('mouse-path');
        if (!path || this.mouseMovements.length < 2) return;
        
        // Only draw last 100 points
        const points = this.mouseMovements.slice(-100);
        
        let d = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
            d += ` L ${points[i].x} ${points[i].y}`;
        }
        
        path.setAttribute('d', d);
    },
    
    keyDown(event) {
        if (!this.isTracking) return;
        
        const key = event.key;
        const existingKey = this.keystrokes.find(k => k.key === key && !k.releaseTime);
        
        if (!existingKey) {
            this.keystrokes.push({
                key,
                pressTime: performance.now(),
                releaseTime: null
            });
        }
    },
    
    keyUp(event) {
        if (!this.isTracking) return;
        
        const key = event.key;
        const keystroke = this.keystrokes.find(k => k.key === key && !k.releaseTime);
        
        if (keystroke) {
            keystroke.releaseTime = performance.now();
        }
    },
    
    analyze() {
        const resultEl = document.getElementById('biometrics-result');
        const t = window.TRANSLATIONS?.testing?.biometrics || {};
        
        let botScore = 0;
        const analysis = [];
        
        // Analyze mouse movements
        if (this.mouseMovements.length >= 10) {
            const straightLineRatio = this.calculateStraightLineRatio();
            
            if (straightLineRatio > 0.8) {
                botScore += 40;
                analysis.push({
                    type: 'mouse',
                    result: 'suspicious',
                    detail: `${Math.round(straightLineRatio * 100)}% straight line movements`
                });
            } else {
                analysis.push({
                    type: 'mouse',
                    result: 'human',
                    detail: 'Natural curved movements detected'
                });
            }
        } else {
            analysis.push({
                type: 'mouse',
                result: 'insufficient',
                detail: 'Not enough mouse data'
            });
        }
        
        // Analyze keystrokes
        if (this.keystrokes.length >= 5) {
            const keystrokeAnalysis = this.analyzeKeystrokes();
            
            if (keystrokeAnalysis.suspicious) {
                botScore += keystrokeAnalysis.score;
                analysis.push({
                    type: 'keyboard',
                    result: 'suspicious',
                    detail: keystrokeAnalysis.reason
                });
            } else {
                analysis.push({
                    type: 'keyboard',
                    result: 'human',
                    detail: 'Natural typing variance detected'
                });
            }
        } else {
            analysis.push({
                type: 'keyboard',
                result: 'insufficient',
                detail: 'Not enough keystroke data'
            });
        }
        
        // Determine result
        let resultClass, resultText;
        if (botScore >= 50) {
            resultClass = 'text-terminal-danger';
            resultText = t.bot_detected || 'BOT DETECTED';
            GameState.addHeat(50, 'bot_detected');
        } else if (botScore >= 25) {
            resultClass = 'text-terminal-warning';
            resultText = 'Suspicious';
            GameState.addHeat(20, 'suspicious_behavior');
        } else {
            resultClass = 'text-terminal-text';
            resultText = t.human_verified || 'Human Verified';
        }
        
        // Display result
        if (resultEl) {
            resultEl.innerHTML = `
                <div class="text-2xl font-bold ${resultClass} mb-4">${resultText}</div>
                <div class="text-sm space-y-2 text-left">
                    ${analysis.map(a => `
                        <div class="flex items-center gap-2">
                            <span class="${a.result === 'human' ? 'text-terminal-text' : a.result === 'suspicious' ? 'text-terminal-danger' : 'text-terminal-dim'}">
                                ${a.result === 'human' ? '✓' : a.result === 'suspicious' ? '✗' : '?'}
                            </span>
                            <span class="text-terminal-dim">${a.type}:</span>
                            <span>${a.detail}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="mt-4 text-xs text-terminal-dim">
                    Bot Score: ${botScore}/100
                </div>
            `;
        }
        
        // Update game state
        GameState.set('behaviorScore', botScore);
    },
    
    calculateStraightLineRatio() {
        if (this.mouseMovements.length < 3) return 0;
        
        let straightCount = 0;
        
        for (let i = 1; i < this.mouseMovements.length - 1; i++) {
            const p1 = this.mouseMovements[i - 1];
            const p2 = this.mouseMovements[i];
            const p3 = this.mouseMovements[i + 1];
            
            // Calculate angle change
            const angle1 = Math.atan2(p2.y - p1.y, p2.x - p1.x);
            const angle2 = Math.atan2(p3.y - p2.y, p3.x - p2.x);
            const angleDiff = Math.abs(angle2 - angle1);
            
            // If angle change is very small, it's nearly straight
            if (angleDiff < 0.1 || angleDiff > Math.PI * 2 - 0.1) {
                straightCount++;
            }
        }
        
        return straightCount / (this.mouseMovements.length - 2);
    },
    
    analyzeKeystrokes() {
        const completedKeystrokes = this.keystrokes.filter(k => k.releaseTime);
        
        if (completedKeystrokes.length < 2) {
            return { suspicious: false, score: 0, reason: '' };
        }
        
        // Check for consistent timing (bot behavior)
        const intervals = [];
        for (let i = 1; i < completedKeystrokes.length; i++) {
            const interval = completedKeystrokes[i].pressTime - completedKeystrokes[i - 1].releaseTime;
            intervals.push(interval);
        }
        
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length;
        
        // Check for instant typing
        const hasInstantTyping = completedKeystrokes.some(k => 
            (k.releaseTime - k.pressTime) < 10  // Less than 10ms
        );
        
        let score = 0;
        let reasons = [];
        
        if (variance < 100) {  // Very consistent = bot
            score += 40;
            reasons.push('Inhuman typing consistency');
        }
        
        if (hasInstantTyping) {
            score += 30;
            reasons.push('Instant key press/release');
        }
        
        return {
            suspicious: score > 0,
            score,
            reason: reasons.join(', ')
        };
    },
    
    reset() {
        this.mouseMovements = [];
        this.keystrokes = [];
        this.render();
    }
};


// Evasion Phase Controller
const EvasionPhase = {
    selectedMethod: null,
    proxyConfigured: false,
    fingerprintConfigured: false,
    
    methodInfo: {
        'ato': { 
            name: '🔓 Account Takeover', 
            fingerprintType: 'match',
            description: 'For ATO, you MUST match the victim\'s device fingerprint. You have their stealer logs with browser data.'
        },
        'carding': { 
            name: '💳 Carding', 
            fingerprintType: 'blend',
            description: 'For carding, blend in with common profiles or rapidly change identity to avoid pattern detection.'
        },
        'refund': { 
            name: '📦 Refund Fraud', 
            fingerprintType: 'blend',
            description: 'For refund fraud, use a believable common profile. You\'re pretending to be a real customer.'
        },
        'triangulation': { 
            name: '🔺 Triangulation', 
            fingerprintType: 'blend',
            description: 'For triangulation, blend in as a normal shopper. The victim is the real customer.'
        },
        'promo': { 
            name: '🎁 Promo Abuse', 
            fingerprintType: 'unique',
            description: 'For promo abuse, each account needs a UNIQUE fingerprint. Same fingerprint = linked accounts = banned.'
        },
        'synthetic': { 
            name: '🧬 Synthetic Identity', 
            fingerprintType: 'consistent',
            description: 'For synthetic identity, maintain a CONSISTENT fingerprint over time. You\'re building a fake person\'s history.'
        }
    },
    
    init() {
        // Load any saved state
        this.selectedMethod = GameState.get('fraudMethod') || null;
        this.proxyConfigured = !!GameState.get('proxyType');
        this.fingerprintConfigured = !!GameState.get('fingerprintStrategy');
        
        this.renderProxyOptions();
        this.updateMethodUI();
        this.updateProxyUI();
        
        if (this.selectedMethod) {
            this.renderFingerprintForMethod();
        }
        
        this.checkCanAdvance();
    },
    
    selectMethod(method) {
        this.selectedMethod = method;
        GameState.set('fraudMethod', method);
        
        // Reset fingerprint when method changes
        this.fingerprintConfigured = false;
        GameState.set('fingerprintStrategy', null);
        
        // Update UI - highlight selected
        document.querySelectorAll('.method-card').forEach(card => {
            card.classList.remove('ring-2', 'ring-terminal-accent');
            if (card.dataset.method === method) {
                card.classList.add('ring-2', 'ring-terminal-accent');
            }
        });
        
        this.updateMethodUI();
        this.renderFingerprintForMethod();
        this.checkCanAdvance();
    },
    
    updateMethodUI() {
        const selectedDiv = document.getElementById('selected-method');
        const nameSpan = document.getElementById('method-name');
        
        if (this.selectedMethod && selectedDiv && nameSpan) {
            const info = this.methodInfo[this.selectedMethod];
            nameSpan.textContent = info ? info.name : this.selectedMethod;
            selectedDiv.classList.remove('hidden');
            
            // Highlight the selected card
            document.querySelectorAll('.method-card').forEach(card => {
                card.classList.remove('ring-2', 'ring-terminal-accent');
                if (card.dataset.method === this.selectedMethod) {
                    card.classList.add('ring-2', 'ring-terminal-accent');
                }
            });
        }
    },
    
    renderFingerprintForMethod() {
        const infoDiv = document.getElementById('fingerprint-info');
        const configDiv = document.getElementById('fingerprint-config');
        
        if (!this.selectedMethod || !infoDiv || !configDiv) return;
        
        const info = this.methodInfo[this.selectedMethod];
        
        // Update educational info
        infoDiv.innerHTML = `<p class="text-terminal-dim text-xs leading-relaxed">${info.description}</p>`;
        
        // Render appropriate options based on method
        if (info.fingerprintType === 'match') {
            // ATO - must match victim
            configDiv.innerHTML = `
                <div class="bg-terminal-warning/10 border border-terminal-warning/30 rounded p-3 mb-3">
                    <div class="font-bold text-terminal-warning text-sm mb-2">⚠️ Match Victim Required</div>
                    <p class="text-xs text-terminal-dim">Using stealer logs to clone victim's browser fingerprint...</p>
                </div>
                <button 
                    onclick="EvasionPhase.selectFingerprint('match_victim')"
                    class="fingerprint-btn w-full p-4 border-2 border-terminal-warning rounded hover:bg-terminal-warning/20 transition-all text-left"
                    data-fp="match_victim"
                >
                    <div class="font-bold text-terminal-warning">🎭 Clone Victim's Fingerprint</div>
                    <div class="text-xs text-terminal-dim mt-1">Uses stealer logs data. IP, timezone, browser must all match.</div>
                    <div class="text-xs mt-2"><span class="text-terminal-text">Cost: $50</span> | <span class="text-green-400">Risk: Low (if done right)</span></div>
                </button>
            `;
        } else if (info.fingerprintType === 'blend') {
            // Carding, Refund, Triangulation - blend or rotate
            configDiv.innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button 
                        onclick="EvasionPhase.selectFingerprint('common')"
                        class="fingerprint-btn p-4 border-2 border-terminal-dim rounded hover:border-terminal-text transition-all text-left"
                        data-fp="common"
                    >
                        <div class="font-bold text-terminal-text">🌐 Common Identity</div>
                        <div class="text-xs text-terminal-dim mt-1">Windows 11 + Chrome + US East Coast</div>
                        <div class="text-xs text-terminal-dim">Blend in with millions of users</div>
                        <div class="text-xs mt-2"><span class="text-terminal-text">Cost: $20</span> | <span class="text-terminal-warning">Risk: Medium</span></div>
                    </button>
                    <button 
                        onclick="EvasionPhase.selectFingerprint('rotating')"
                        class="fingerprint-btn p-4 border-2 border-terminal-dim rounded hover:border-terminal-accent transition-all text-left"
                        data-fp="rotating"
                    >
                        <div class="font-bold text-terminal-accent">🔄 Rapidly Rotating</div>
                        <div class="text-xs text-terminal-dim mt-1">New fingerprint every transaction</div>
                        <div class="text-xs text-terminal-dim">Hard to build a profile on you</div>
                        <div class="text-xs mt-2"><span class="text-terminal-warning">Cost: $100</span> | <span class="text-green-400">Risk: Low</span></div>
                    </button>
                </div>
            `;
        } else if (info.fingerprintType === 'unique') {
            // Promo abuse - each account unique
            configDiv.innerHTML = `
                <div class="bg-green-500/10 border border-green-500/30 rounded p-3 mb-3">
                    <div class="font-bold text-green-400 text-sm mb-2">🎯 Each Account Needs Unique Fingerprint</div>
                    <p class="text-xs text-terminal-dim">Same fingerprint across accounts = instant detection!</p>
                </div>
                <button 
                    onclick="EvasionPhase.selectFingerprint('unique_generator')"
                    class="fingerprint-btn w-full p-4 border-2 border-green-500/50 rounded hover:bg-green-500/20 transition-all text-left"
                    data-fp="unique_generator"
                >
                    <div class="font-bold text-green-400">🎲 Fingerprint Generator</div>
                    <div class="text-xs text-terminal-dim mt-1">Auto-generates unique but believable fingerprints per account</div>
                    <div class="text-xs mt-2"><span class="text-terminal-warning">Cost: $5/account</span> | <span class="text-green-400">Risk: Very Low</span></div>
                </button>
            `;
        } else if (info.fingerprintType === 'consistent') {
            // Synthetic - maintain consistency
            configDiv.innerHTML = `
                <div class="bg-purple-500/10 border border-purple-500/30 rounded p-3 mb-3">
                    <div class="font-bold text-purple-400 text-sm mb-2">🧬 Build a Believable Fake Person</div>
                    <p class="text-xs text-terminal-dim">Synthetic identities need consistent history. Same device, same patterns.</p>
                </div>
                <button 
                    onclick="EvasionPhase.selectFingerprint('persistent')"
                    class="fingerprint-btn w-full p-4 border-2 border-purple-500/50 rounded hover:bg-purple-500/20 transition-all text-left"
                    data-fp="persistent"
                >
                    <div class="font-bold text-purple-400">👤 Persistent Identity</div>
                    <div class="text-xs text-terminal-dim mt-1">Maintains consistent fingerprint across all sessions</div>
                    <div class="text-xs text-terminal-dim">Builds trust score over time (lower risk the longer you use it)</div>
                    <div class="text-xs mt-2"><span class="text-terminal-text">Cost: $150 setup</span> | <span class="text-purple-400">Risk: Decreases over time</span></div>
                </button>
            `;
        }
    },
    
    selectFingerprint(strategy) {
        const costs = {
            'match_victim': 50,
            'common': 20,
            'rotating': 100,
            'unique_generator': 5,
            'persistent': 150
        };
        
        const cost = costs[strategy] || 0;
        const currentDollars = GameState.state?.dollars || 0;
        
        if (currentDollars < cost) {
            alert(`Not enough dollars! You have $${currentDollars}, need $${cost}`);
            return;
        }
        
        // Deduct cost
        GameState.state.dollars = currentDollars - cost;
        GameState.save();
        GameState.updateUI();
        
        GameState.set('fingerprintStrategy', strategy);
        this.fingerprintConfigured = true;
        
        // Highlight selected
        document.querySelectorAll('.fingerprint-btn').forEach(btn => {
            btn.classList.remove('ring-2', 'ring-terminal-accent');
            if (btn.dataset.fp === strategy) {
                btn.classList.add('ring-2', 'ring-terminal-accent');
            }
        });
        
        this.checkCanAdvance();
    },
    
    updateProxyUI() {
        const statusDiv = document.getElementById('proxy-status');
        const typeSpan = document.getElementById('proxy-type-display');
        const proxyType = GameState.get('proxyType');
        
        if (proxyType && statusDiv && typeSpan) {
            typeSpan.textContent = proxyType === 'residential' ? '✓ Residential Proxy' : '⚠️ Datacenter Proxy';
            typeSpan.className = proxyType === 'residential' ? 'font-bold ml-2 text-terminal-text' : 'font-bold ml-2 text-terminal-warning';
            statusDiv.classList.remove('hidden');
            this.proxyConfigured = true;
        }
    },
    
    checkCanAdvance() {
        const btn = document.getElementById('evasion-advance-btn');
        const canAdvance = this.selectedMethod && this.proxyConfigured && this.fingerprintConfigured;
        
        if (btn) {
            btn.disabled = !canAdvance;
        }
    },
    
    renderFingerprintConfig() {
        const container = document.getElementById('fingerprint-config');
        if (!container) return;
        
        const t = window.TRANSLATIONS?.evasion?.fingerprint || {};
        
        const params = [
            { id: 'ip_geo', label: t.ip_geo || 'IP Geolocation', icon: '📍' },
            { id: 'user_agent', label: t.user_agent || 'User Agent', icon: '🌐' },
            { id: 'canvas', label: t.canvas || 'Canvas Hash', icon: '🎨' },
            { id: 'timezone', label: t.timezone || 'Timezone', icon: '🕐' },
        ];
        
        container.innerHTML = params.map(param => `
            <div class="fingerprint-param" id="fp-${param.id}">
                <div>
                    <span class="mr-2">${param.icon}</span>
                    <span>${param.label}</span>
                </div>
                <select 
                    class="input-terminal text-sm"
                    onchange="EvasionPhase.updateFingerprint('${param.id}', this.value)"
                >
                    <option value="">Select...</option>
                    <option value="match">Match Victim</option>
                    <option value="mismatch">Current (Mismatch)</option>
                </select>
            </div>
        `).join('');
    },
    
    renderProxyOptions() {
        const container = document.getElementById('proxy-options');
        if (!container) return;
        
        const t = window.TRANSLATIONS?.evasion?.proxy || {};
        
        container.innerHTML = `
            <button 
                onclick="EvasionPhase.selectProxy('datacenter')"
                class="p-4 border border-terminal-dim rounded hover:border-terminal-warning transition-all text-left"
            >
                <div class="font-bold text-terminal-warning mb-1">${t.datacenter || 'Datacenter Proxy'}</div>
                <div class="text-xs text-terminal-dim">${t.datacenter_desc || 'Cheap ($10), High Detection Risk'}</div>
                <div class="text-xs text-terminal-warning mt-2">+40% Base Heat</div>
            </button>
            <button 
                onclick="EvasionPhase.selectProxy('residential')"
                class="p-4 border border-terminal-dim rounded hover:border-terminal-text transition-all text-left"
            >
                <div class="font-bold text-terminal-text mb-1">${t.residential || 'Residential Proxy'}</div>
                <div class="text-xs text-terminal-dim">${t.residential_desc || 'Expensive ($200), Low Detection Risk'}</div>
                <div class="text-xs text-terminal-text mt-2">+0% Base Heat</div>
            </button>
        `;
    },
    
    updateFingerprint(param, value) {
        const config = GameState.get('fingerprintConfig') || {};
        config[param] = value;
        GameState.set('fingerprintConfig', config);
        
        // Update visual
        const el = document.getElementById(`fp-${param}`);
        if (el) {
            el.classList.remove('match', 'mismatch');
            el.classList.add(value);
            
            if (value === 'mismatch') {
                // Add heat for mismatch
                const heatAmounts = { ip_geo: 50, user_agent: 30, canvas: 10, timezone: 20 };
                GameState.addHeat(heatAmounts[param] || 20, `fingerprint_${param}`);
            }
        }
    },
    
    selectProxy(type) {
        const cost = type === 'datacenter' ? 10 : 200;
        const currentDollars = GameState.state?.dollars || 0;
        
        if (currentDollars < cost) {
            alert(`Not enough dollars! You have $${currentDollars}`);
            return;
        }
        
        // Deduct dollars
        GameState.state.dollars = currentDollars - cost;
        GameState.save();
        GameState.updateUI();
        
        GameState.set('proxyType', type);
        GameState.set('proxyCost', cost);
        
        if (type === 'datacenter') {
            GameState.state.heat = Math.min(100, (GameState.state.heat || 0) + 40);
            GameState.save();
            GameState.updateUI();
            
            // Check for bust
            if (GameState.state.heat >= 100) {
                setTimeout(() => GameEngine.getBusted('datacenter_proxy_detected'), 500);
            }
        }
        
        // Mark as configured and update UI
        this.proxyConfigured = true;
        this.updateProxyUI();
        this.checkCanAdvance();
        
        // Show success message instead of alert
        const statusDiv = document.getElementById('proxy-status');
        if (statusDiv) {
            statusDiv.innerHTML = `
                <span class="text-terminal-text">✓ ${type === 'residential' ? 'Residential' : 'Datacenter'} proxy configured!</span>
                <span class="text-terminal-dim ml-2">Cost: $${cost}</span>
                ${type === 'datacenter' ? '<span class="text-terminal-warning ml-2">(+40% heat)</span>' : ''}
            `;
            statusDiv.classList.remove('hidden');
        }
    }
};


// Cash Out Phase Controller (Phase 4)
const LaunderingPhase = {
    init() {
        // Check if already busted from heat
        const heat = GameState.state?.heat || 0;
        if (heat >= 100) {
            setTimeout(() => {
                GameEngine.getBusted('heat_exceeded');
            }, 500);
            return;
        }
        
        this.renderCheckout();
    },
    
    renderCheckout() {
        const container = document.getElementById('checkout-ui');
        if (!container) return;
        
        const t = window.TRANSLATIONS?.laundering?.checkout || {};
        const method = GameState.get('fraudMethod');
        const methodNames = {
            'ato': 'Account Takeover',
            'carding': 'Carding',
            'refund': 'Refund Fraud',
            'triangulation': 'Triangulation',
            'promo': 'Promo Abuse',
            'synthetic': 'Synthetic Identity'
        };
        
        container.innerHTML = `
            <!-- Method summary -->
            <div class="bg-terminal-dim/20 rounded p-3 mb-4 text-sm">
                <span class="text-terminal-dim">Attack Method:</span>
                <span class="font-bold ml-2">${methodNames[method] || method}</span>
            </div>
            
            <div class="text-center">
                <div class="text-4xl mb-4">🎁</div>
                <div class="text-lg mb-2">Cash Out - Gift Card Purchase</div>
                
                <!-- Educational warning -->
                <div class="bg-terminal-warning/10 border border-terminal-warning/30 rounded p-3 mb-4 text-xs">
                    <strong>⚠️ Higher amounts = Higher risk!</strong>
                    <br>Large purchases trigger manual review. Start small to test the waters.
                </div>
                
                <div class="mb-4">
                    <label class="text-sm text-terminal-dim">${t.amount || 'Amount'}</label>
                    <select id="checkout-amount" class="input-terminal ml-2" onchange="LaunderingPhase.updateRiskPreview()">
                        <option value="25">$25 (Safest)</option>
                        <option value="50">$50 (Low Risk)</option>
                        <option value="100">$100 (Medium Risk)</option>
                        <option value="250">$250 (High Risk)</option>
                        <option value="500">$500 (Very High Risk)</option>
                        <option value="1000">$1000 (Extreme Risk)</option>
                    </select>
                </div>
                
                <!-- Risk preview -->
                <div id="risk-preview" class="mb-4 p-3 bg-terminal-dim/10 rounded">
                    <div class="text-sm text-terminal-dim mb-1">Estimated Detection Risk:</div>
                    <div id="risk-bar" class="h-4 bg-gray-700 rounded overflow-hidden">
                        <div id="risk-fill" class="h-full bg-green-500 transition-all" style="width: 15%"></div>
                    </div>
                    <div id="risk-percent" class="text-xs mt-1 text-terminal-dim">~15% chance of detection</div>
                </div>
                
                <div id="checkout-result" class="mb-4 min-h-16"></div>
                
                <button 
                    onclick="LaunderingPhase.attemptCheckout()"
                    class="btn-terminal px-8 py-3"
                >
                    💳 Complete Purchase
                </button>
                
                <div class="mt-4 text-xs text-terminal-dim">
                    Current Heat: <span id="current-heat">${GameState.get('heat')}%</span>
                </div>
            </div>
        `;
        
        this.updateRiskPreview();
    },
    
    updateRiskPreview() {
        const amountEl = document.getElementById('checkout-amount');
        const amount = parseInt(amountEl?.value) || 100;
        
        // Calculate risk based on amount and current state
        const state = GameState.state;
        const baseHeat = state.heat || 0;
        
        // Amount-based risk multiplier
        let amountRisk = 0;
        if (amount <= 25) amountRisk = 5;
        else if (amount <= 50) amountRisk = 10;
        else if (amount <= 100) amountRisk = 20;
        else if (amount <= 250) amountRisk = 40;
        else if (amount <= 500) amountRisk = 60;
        else amountRisk = 85;
        
        // Method-based risk modifier
        const method = state.fraudMethod;
        let methodMod = 1.0;
        if (method === 'promo') methodMod = 0.5;  // Very safe
        else if (method === 'synthetic') methodMod = 0.3;  // Very safe if built up
        else if (method === 'refund') methodMod = 0.7;
        else if (method === 'carding') methodMod = 1.5;  // Dangerous
        
        // Fingerprint/proxy modifiers
        const proxy = state.proxyType;
        let proxyMod = proxy === 'residential' ? 0.8 : 1.3;
        
        const fingerprint = state.fingerprintStrategy;
        let fpMod = 1.0;
        if (fingerprint === 'rotating') fpMod = 0.7;
        else if (fingerprint === 'common') fpMod = 1.0;
        else if (fingerprint === 'match_victim') fpMod = 0.6;
        
        const totalRisk = Math.min(95, Math.round((baseHeat * 0.3 + amountRisk) * methodMod * proxyMod * fpMod));
        
        // Update UI
        const fillEl = document.getElementById('risk-fill');
        const percentEl = document.getElementById('risk-percent');
        
        if (fillEl) {
            fillEl.style.width = `${totalRisk}%`;
            
            if (totalRisk < 25) {
                fillEl.style.background = '#22c55e';
            } else if (totalRisk < 50) {
                fillEl.style.background = '#eab308';
            } else if (totalRisk < 75) {
                fillEl.style.background = '#f97316';
            } else {
                fillEl.style.background = '#ef4444';
            }
        }
        
        if (percentEl) {
            let riskText = `~${totalRisk}% chance of detection`;
            if (totalRisk >= 75) riskText += ' ⚠️ DANGEROUS!';
            else if (totalRisk >= 50) riskText += ' - Consider lower amount';
            percentEl.textContent = riskText;
        }
        
        return totalRisk;
    },
    
    attemptCheckout() {
        const amountEl = document.getElementById('checkout-amount');
        const amount = parseInt(amountEl?.value) || 100;
        const resultEl = document.getElementById('checkout-result');
        const t = window.TRANSLATIONS?.laundering?.checkout || {};
        
        // Get calculated risk
        const riskScore = this.updateRiskPreview();
        
        // Roll the dice
        const roll = Math.random() * 100;
        
        let result;
        if (roll > riskScore) {
            // Success! Lower than risk = approved
            result = 'approved';
        } else if (roll > riskScore * 0.5) {
            // Partial - manual review
            result = 'manual_review';
        } else {
            // Failed - declined
            result = 'declined';
        }
        
        if (resultEl) {
            if (result === 'approved') {
                resultEl.innerHTML = `
                    <div class="text-terminal-text text-2xl font-bold mb-2">✓ ${t.approved || 'APPROVED!'}</div>
                    <div class="text-sm">Gift card code: ${this.generateCode()}</div>
                    <div class="text-xs text-terminal-dim mt-2">+$${amount} to your payout</div>
                `;
                // Add earnings
                GameState.addToInventory({ id: 'gift_card', value: amount, cost: 0 });
                GameState.state.dollars = (GameState.state.dollars || 0) + amount;
                GameState.save();
                GameState.updateUI();
            } else if (result === 'manual_review') {
                this.currentAmount = amount;
                resultEl.innerHTML = `
                    <div class="text-terminal-warning text-xl font-bold mb-2">⏳ ${t.manual_review || 'MANUAL REVIEW'}</div>
                    <div class="text-xs text-terminal-dim mb-3">Order flagged for human review. 40% chance of detection if you wait.</div>
                    <div class="flex justify-center gap-4">
                        <button onclick="LaunderingPhase.waitReview()" class="btn-terminal warning">🎲 Wait (Risky)</button>
                        <button onclick="LaunderingPhase.cancelOrder()" class="btn-terminal">❌ Cancel (Safe)</button>
                    </div>
                `;
            } else {
                resultEl.innerHTML = `
                    <div class="text-terminal-danger text-2xl font-bold">✗ ${t.declined || 'DECLINED'}</div>
                    <div class="text-xs text-terminal-dim mt-2">Transaction blocked. +30% heat added.</div>
                `;
                GameState.state.heat = Math.min(100, (GameState.state.heat || 0) + 30);
                GameState.save();
                GameState.updateUI();
                
                // Update heat display
                const heatEl = document.getElementById('current-heat');
                if (heatEl) heatEl.textContent = `${GameState.state.heat}%`;
                
                // Check for bust
                if (GameState.state.heat >= 100) {
                    setTimeout(() => GameEngine.getBusted('checkout_declined_heat'), 1500);
                }
            }
        }
    },
    
    generateCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 16; i++) {
            if (i > 0 && i % 4 === 0) code += '-';
            code += chars[Math.floor(Math.random() * chars.length)];
        }
        return code;
    },
    
    currentAmount: 0,
    
    waitReview() {
        const resultEl = document.getElementById('checkout-result');
        
        // 40% chance of detection while waiting
        if (Math.random() < 0.4) {
            if (resultEl) {
                resultEl.innerHTML = `
                    <div class="text-terminal-danger text-2xl font-bold">🚨 DETECTED!</div>
                    <div class="text-xs text-terminal-dim mt-2">Manual reviewer flagged the transaction. Account locked.</div>
                `;
            }
            setTimeout(() => {
                GameEngine.getBusted('manual_review_detected');
            }, 2000);
        } else {
            if (resultEl) {
                resultEl.innerHTML = `
                    <div class="text-terminal-text text-2xl font-bold mb-2">✓ APPROVED (after review)</div>
                    <div class="text-sm">Gift card code: ${this.generateCode()}</div>
                    <div class="text-xs text-terminal-dim mt-2">+$${this.currentAmount} to your payout. Lucky!</div>
                `;
            }
            GameState.addToInventory({ id: 'gift_card', value: this.currentAmount, cost: 0 });
            GameState.state.dollars = (GameState.state.dollars || 0) + this.currentAmount;
            GameState.save();
            GameState.updateUI();
        }
    },
    
    cancelOrder() {
        const resultEl = document.getElementById('checkout-result');
        if (resultEl) {
            resultEl.innerHTML = `
                <div class="text-terminal-dim">Order cancelled. No payout, but you're safe.</div>
                <div class="text-xs mt-2">Try a smaller amount next time.</div>
            `;
        }
    }
};


window.BiometricsTracker = BiometricsTracker;
window.EvasionPhase = EvasionPhase;
window.LaunderingPhase = LaunderingPhase;
