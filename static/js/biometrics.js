/**
 * Evasion Phase & Cash Out Phase Controllers
 * Handles fingerprint configuration, proxy selection, and checkout
 */

// =============================================================================
// EVASION PHASE CONTROLLER
// =============================================================================

const EvasionPhase = {
    selectedMethod: null,
    proxyConfigured: false,
    fingerprintConfigured: false,
    
    // ==========================================================================
    // INITIALIZATION
    // ==========================================================================
    
    init() {
        // Load scheme from Phase 1
        const selectedScheme = GameState.get('selectedScheme');
        if (selectedScheme) {
            this.selectedMethod = selectedScheme;
            GameState.set('fraudMethod', selectedScheme);
        } else {
            this.selectedMethod = GameState.get('fraudMethod') || null;
        }
        
        this.proxyConfigured = !!GameState.get('proxyType');
        this.fingerprintConfigured = !!GameState.get('fingerprintStrategy');
        
        // Hide method selection (scheme already chosen in Phase 1)
        document.getElementById('method-section')?.classList.add('hidden');
        
        this._showSchemeHeader();
        this._renderProxyOptions();
        this._updateProxyUI();
        
        if (this.selectedMethod) {
            this._renderFingerprintOptions();
        }
        
        this._checkCanAdvance();
    },
    
    // ==========================================================================
    // SCHEME HEADER
    // ==========================================================================
    
    _showSchemeHeader() {
        const scheme = GAME_CONFIG.SCHEMES[this.selectedMethod];
        if (!scheme) return;
        
        const evasionSection = document.querySelector('#phase-evasion .p-4.space-y-6');
        if (!evasionSection) return;
        
        // Remove existing header
        document.getElementById('scheme-header')?.remove();
        
        const headerDiv = document.createElement('div');
        headerDiv.id = 'scheme-header';
        headerDiv.className = 'bg-terminal-accent/10 border border-terminal-accent/30 rounded p-4 mb-4';
        headerDiv.innerHTML = `
            <div class="flex items-center gap-3">
                <span class="text-2xl">${scheme.icon}</span>
                <div>
                    <div class="font-bold text-terminal-accent">${this._getSchemeName(this.selectedMethod)}</div>
                    <div class="text-xs text-terminal-dim">${this._getSchemeFingerTip(this.selectedMethod)}</div>
                </div>
            </div>
        `;
        evasionSection.insertBefore(headerDiv, evasionSection.firstChild);
    },
    
    _getSchemeName(methodId) {
        const scheme = GAME_CONFIG.SCHEMES[methodId];
        return `${scheme?.icon || ''} ${t(`schemes.${methodId}.name`, methodId)}`;
    },
    
    _getSchemeFingerTip(methodId) {
        return t(`schemes.${methodId}.fingerprint_tip`, '');
    },
    
    // ==========================================================================
    // FINGERPRINT CONFIGURATION
    // ==========================================================================
    
    _renderFingerprintOptions() {
        const infoDiv = document.getElementById('fingerprint-info');
        const configDiv = document.getElementById('fingerprint-config');
        const sectionTitle = document.querySelector('#fingerprint-section h3');
        
        if (!this.selectedMethod || !infoDiv || !configDiv) return;
        
        const scheme = GAME_CONFIG.SCHEMES[this.selectedMethod];
        
        // Dynamic headline based on fingerprint type
        const headlines = {
            match: t('fingerprint.headline_match', "🎭 Match Victim's Fingerprint"),
            blend: t('fingerprint.headline_blend', '🌐 Blend In With Common Users'),
            unique: t('fingerprint.headline_unique', '🎲 Generate Unique Identity'),
            consistent: t('fingerprint.headline_consistent', '👤 Maintain Consistent Identity')
        };
        
        if (sectionTitle) {
            sectionTitle.textContent = headlines[scheme.fingerprintType] || t('evasion.fingerprint.title', '🖥️ Device Fingerprint Strategy');
        }
        
        // Fingerprint definition + scheme-specific tip
        infoDiv.innerHTML = `
            <div class="font-bold text-terminal-accent text-xs mb-2">🔍 ${t('fingerprint.what_is', 'What is a Fingerprint?')}</div>
            <p class="text-terminal-dim text-xs leading-relaxed mb-2">${t('fingerprint.definition', 'A fingerprint is a combination of your internet identifiers: IP address, browser user-agent, screen resolution, timezone, installed fonts, etc.')}</p>
            <hr class="border-terminal-dim/30 my-2">
            <p class="text-terminal-dim text-xs leading-relaxed">${this._getSchemeFingerTip(this.selectedMethod)}</p>
        `;
        
        const renderers = {
            match: () => this._renderMatchFingerprint(configDiv),
            blend: () => this._renderBlendFingerprint(configDiv),
            unique: () => this._renderUniqueFingerprint(configDiv),
            consistent: () => this._renderConsistentFingerprint(configDiv)
        };
        
        const renderer = renderers[scheme.fingerprintType];
        if (renderer) renderer();
    },
    
    _renderMatchFingerprint(container) {
        const fp = GAME_CONFIG.FINGERPRINT.match_victim;
        container.innerHTML = `
            <button 
                onclick="EvasionPhase.selectFingerprint('match_victim')"
                class="fingerprint-btn w-full p-4 border-2 border-terminal-warning rounded hover:bg-terminal-warning/20 transition-all text-left"
                data-fp="match_victim"
            >
                <div class="font-bold text-terminal-warning">🎭 ${t('fingerprint.match_victim', "Clone Victim's Fingerprint")}</div>
                <div class="text-xs text-terminal-dim mt-1">${t('fingerprint.match_victim_desc', 'Uses stealer logs data. IP, timezone, browser must all match.')}</div>
                <div class="text-xs mt-2"><span class="text-terminal-text">$${fp.cost}</span></div>
            </button>
        `;
    },
    
    _renderBlendFingerprint(container) {
        const common = GAME_CONFIG.FINGERPRINT.common;
        const rotating = GAME_CONFIG.FINGERPRINT.rotating;
        
        container.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                    onclick="EvasionPhase.selectFingerprint('common')"
                    class="fingerprint-btn p-4 border-2 border-terminal-dim rounded hover:border-terminal-text transition-all text-left"
                    data-fp="common"
                >
                    <div class="font-bold text-terminal-text">🌐 ${t('fingerprint.common', 'Common Identity')}</div>
                    <div class="text-xs text-terminal-dim mt-1">${t('fingerprint.common_desc', 'Windows 11 + Chrome + US East Coast. Blend in with millions.')}</div>
                    <div class="text-xs mt-2"><span class="text-terminal-text">$${common.cost}</span></div>
                </button>
                <button 
                    onclick="EvasionPhase.selectFingerprint('rotating')"
                    class="fingerprint-btn p-4 border-2 border-terminal-dim rounded hover:border-terminal-accent transition-all text-left"
                    data-fp="rotating"
                >
                    <div class="font-bold text-terminal-accent">🔄 ${t('fingerprint.rotating', 'Rapidly Rotating')}</div>
                    <div class="text-xs text-terminal-dim mt-1">${t('fingerprint.rotating_desc', 'New fingerprint every transaction. Hard to profile.')}</div>
                    <div class="text-xs mt-2"><span class="text-terminal-warning">$${rotating.cost}</span></div>
                </button>
            </div>
        `;
    },
    
    _renderUniqueFingerprint(container) {
        const fp = GAME_CONFIG.FINGERPRINT.unique_generator;
        container.innerHTML = `
            <button 
                onclick="EvasionPhase.selectFingerprint('unique_generator')"
                class="fingerprint-btn w-full p-4 border-2 border-green-500/50 rounded hover:bg-green-500/20 transition-all text-left"
                data-fp="unique_generator"
            >
                <div class="font-bold text-green-400">🎲 ${t('fingerprint.unique_generator', 'Fingerprint Generator')}</div>
                <div class="text-xs text-terminal-dim mt-1">${t('fingerprint.unique_generator_desc', 'Auto-generates unique but believable fingerprints per account')}</div>
                <div class="text-xs mt-2"><span class="text-terminal-warning">$${fp.cost}</span></div>
            </button>
        `;
    },
    
    _renderConsistentFingerprint(container) {
        const fp = GAME_CONFIG.FINGERPRINT.persistent;
        container.innerHTML = `
            <button 
                onclick="EvasionPhase.selectFingerprint('persistent')"
                class="fingerprint-btn w-full p-4 border-2 border-purple-500/50 rounded hover:bg-purple-500/20 transition-all text-left"
                data-fp="persistent"
            >
                <div class="font-bold text-purple-400">👤 ${t('fingerprint.persistent', 'Persistent Identity')}</div>
                <div class="text-xs text-terminal-dim mt-1">${t('fingerprint.persistent_desc', 'Maintains consistent fingerprint. Builds trust over time.')}</div>
                <div class="text-xs mt-2"><span class="text-terminal-text">$${fp.cost}</span></div>
            </button>
        `;
    },
    
    selectFingerprint(strategy) {
        const fpConfig = GAME_CONFIG.FINGERPRINT[strategy];
        if (!fpConfig) return;
        
        const currentDollars = GameState.get('dollars') || 0;
        if (currentDollars < fpConfig.cost) {
            Message.error(`${t('messages.not_enough_dollars', 'Not enough dollars!')} $${currentDollars}`);
            return;
        }
        
        GameState.spendDollars(fpConfig.cost);
        GameState.set('fingerprintStrategy', strategy);
        this.fingerprintConfigured = true;
        
        // Highlight selected
        document.querySelectorAll('.fingerprint-btn').forEach(btn => {
            btn.classList.remove('ring-2', 'ring-terminal-accent');
            if (btn.dataset.fp === strategy) {
                btn.classList.add('ring-2', 'ring-terminal-accent');
            }
        });
        
        Message.success(`${t('fingerprint.configured', 'Fingerprint configured!')} -$${fpConfig.cost}`);
        this._checkCanAdvance();
    },
    
    // ==========================================================================
    // PROXY CONFIGURATION
    // ==========================================================================
    
    _renderProxyOptions() {
        const container = document.getElementById('proxy-options');
        if (!container) return;
        
        const dcProxy = GAME_CONFIG.PROXY.datacenter;
        const resProxy = GAME_CONFIG.PROXY.residential;
        
        container.innerHTML = `
            <button 
                onclick="EvasionPhase.selectProxy('datacenter')"
                class="p-4 border border-terminal-dim rounded hover:border-terminal-warning transition-all text-left"
            >
                <div class="font-bold text-terminal-warning mb-1">${t('evasion.proxy.datacenter', 'Datacenter Proxy')}</div>
                <div class="text-xs text-terminal-dim">${t('evasion.proxy.datacenter_desc', 'Cheap, High Detection Risk')}</div>
                <div class="text-xs text-terminal-warning mt-2">+${dcProxy.heat}% ${t('common.base_heat', 'Base Heat')}</div>
            </button>
            <button 
                onclick="EvasionPhase.selectProxy('residential')"
                class="p-4 border border-terminal-dim rounded hover:border-terminal-text transition-all text-left"
            >
                <div class="font-bold text-terminal-text mb-1">${t('evasion.proxy.residential', 'Residential Proxy')}</div>
                <div class="text-xs text-terminal-dim">${t('evasion.proxy.residential_desc', 'Expensive, Low Detection Risk')}</div>
                <div class="text-xs text-terminal-text mt-2">+${resProxy.heat}% ${t('common.base_heat', 'Base Heat')}</div>
            </button>
        `;
    },
    
    selectProxy(type) {
        const proxyConfig = GAME_CONFIG.PROXY[type];
        if (!proxyConfig) return;
        
        const currentDollars = GameState.get('dollars') || 0;
        if (currentDollars < proxyConfig.cost) {
            Message.error(`${t('messages.not_enough_dollars', 'Not enough dollars!')} $${currentDollars}`);
            return;
        }
        
        GameState.spendDollars(proxyConfig.cost);
        GameState.set('proxyType', type);
        GameState.set('proxyCost', proxyConfig.cost);
        
        if (proxyConfig.heat > 0) {
            GameState.addHeat(proxyConfig.heat, 'proxy_selection');
            
            if (GameState.get('heat') >= GAME_CONFIG.HEAT.BUST_THRESHOLD) {
                setTimeout(() => GameEngine.getBusted('datacenter_proxy_detected'), 500);
                return;
            }
        }
        
        this.proxyConfigured = true;
        this._updateProxyUI();
        this._checkCanAdvance();
        
        const proxyName = t(`evasion.proxy.${type}`, type);
        const heatMsg = proxyConfig.heat > 0 ? ` (+${proxyConfig.heat}% ${t('heat_meter.title', 'heat')})` : '';
        Message.success(`${proxyName} ${t('evasion.proxy.configured', 'configured!')} -$${proxyConfig.cost}${heatMsg}`);
    },
    
    _updateProxyUI() {
        const statusDiv = document.getElementById('proxy-status');
        const typeSpan = document.getElementById('proxy-type-display');
        const proxyType = GameState.get('proxyType');
        
        if (proxyType && statusDiv && typeSpan) {
            const proxyName = t(`evasion.proxy.${proxyType}`, proxyType);
            const icon = proxyType === 'residential' ? '✓' : '⚠️';
            typeSpan.textContent = `${icon} ${proxyName}`;
            typeSpan.className = proxyType === 'residential' ? 'font-bold ml-2 text-terminal-text' : 'font-bold ml-2 text-terminal-warning';
            statusDiv.classList.remove('hidden');
        }
    },
    
    // ==========================================================================
    // PHASE ADVANCEMENT
    // ==========================================================================
    
    _checkCanAdvance() {
        const btn = document.getElementById('evasion-advance-btn');
        if (!btn) return;
        
        const canAdvance = this.selectedMethod && this.proxyConfigured && this.fingerprintConfigured;
        btn.disabled = !canAdvance;
    }
};


// =============================================================================
// CASH OUT PHASE CONTROLLER (Phase 4)
// =============================================================================

const LaunderingPhase = {
    currentAmount: 0,
    
    init() {
        const heat = GameState.get('heat') || 0;
        if (heat >= GAME_CONFIG.HEAT.BUST_THRESHOLD) {
            setTimeout(() => GameEngine.getBusted('heat_exceeded'), 500);
            return;
        }
        
        this.renderCheckout();
    },
    
    renderCheckout() {
        const container = document.getElementById('checkout-ui');
        if (!container) return;
        
        const method = GameState.get('fraudMethod');
        const methodName = t(`schemes.${method}.name`, method);
        const amounts = GAME_CONFIG.CASHOUT.AMOUNTS;
        
        container.innerHTML = `
            <div class="bg-terminal-dim/20 rounded p-3 mb-4 text-sm">
                <span class="font-bold">${methodName}</span>
            </div>
            
            <div class="text-center">
                <div class="text-4xl mb-4">🎁</div>
                <div class="text-lg mb-2">${t('cashout.checkout_title', 'Gift Card Purchase')}</div>
                
                <div class="mb-4">
                    <label class="text-sm text-terminal-dim">${t('laundering.checkout.amount', 'Amount')}</label>
                    <select id="checkout-amount" class="input-terminal ml-2" onchange="LaunderingPhase.updateRiskPreview()">
                        ${amounts.map((amt, i) => `<option value="${amt}" ${i === 0 ? 'selected' : ''}>$${amt}</option>`).join('')}
                    </select>
                </div>
                
                <div id="risk-preview" class="mb-4 p-3 bg-terminal-dim/10 rounded">
                    <div class="text-sm text-terminal-dim mb-1">${t('cashout.risk_preview', 'Estimated Detection Risk')}:</div>
                    <div id="risk-bar" class="h-4 bg-gray-700 rounded overflow-hidden">
                        <div id="risk-fill" class="h-full bg-green-500 transition-all" style="width: 0%"></div>
                    </div>
                    <div id="risk-percent" class="text-xs mt-1 text-terminal-dim">~0% ${t('common.chance_of_detection', 'chance of detection')}</div>
                </div>
                
                <div id="checkout-result" class="mb-4 min-h-16"></div>
                
                <button onclick="LaunderingPhase.attemptCheckout()" class="btn-terminal px-8 py-3">
                    💳 ${t('buttons.confirm', 'Complete Purchase')}
                </button>
                
                <div class="mt-4 text-xs text-terminal-dim">
                    ${t('heat_meter.title', 'Heat')}: <span id="current-heat">${GameState.get('heat')}%</span>
                </div>
            </div>
        `;
        
        this.updateRiskPreview();
    },
    
    updateRiskPreview() {
        const amountEl = document.getElementById('checkout-amount');
        const amount = parseInt(amountEl?.value) || 100;
        
        const state = GameState.state;
        const baseHeat = state.heat || 0;
        
        // Amount-based risk
        const amountRisk = GAME_CONFIG.CASHOUT.RISK_BY_AMOUNT[amount] || 50;
        
        // Method modifier
        const method = state.fraudMethod;
        const schemeConfig = GAME_CONFIG.SCHEMES[method];
        const methodMod = schemeConfig?.riskMod || 1.0;
        
        // Proxy modifier
        const proxy = state.proxyType;
        const proxyMod = GAME_CONFIG.PROXY[proxy]?.riskMod || 1.0;
        
        // Fingerprint modifier
        const fingerprint = state.fingerprintStrategy;
        const fpMod = GAME_CONFIG.FINGERPRINT[fingerprint]?.riskMod || 1.0;
        
        const totalRisk = Math.min(
            GAME_CONFIG.CASHOUT.MAX_RISK,
            Math.round((baseHeat * 0.3 + amountRisk) * methodMod * proxyMod * fpMod)
        );
        
        this._updateRiskUI(totalRisk);
        
        return totalRisk;
    },
    
    _updateRiskUI(totalRisk) {
        const fillEl = document.getElementById('risk-fill');
        const percentEl = document.getElementById('risk-percent');
        
        if (fillEl) {
            fillEl.style.width = `${totalRisk}%`;
            
            const colors = ['#22c55e', '#eab308', '#f97316', '#ef4444'];
            const colorIdx = totalRisk < 25 ? 0 : totalRisk < 50 ? 1 : totalRisk < 75 ? 2 : 3;
            fillEl.style.background = colors[colorIdx];
        }
        
        if (percentEl) {
            const chanceText = t('common.chance_of_detection', 'chance of detection');
            let riskText = `~${totalRisk}% ${chanceText}`;
            
            if (totalRisk >= 75) {
                riskText += ` ⚠️ ${t('cashout.dangerous', 'DANGEROUS!')}`;
            } else if (totalRisk >= 50) {
                riskText += ` - ${t('cashout.consider_lower', 'Consider lower amount')}`;
            }
            
            percentEl.textContent = riskText;
        }
    },
    
    attemptCheckout() {
        const amountEl = document.getElementById('checkout-amount');
        const amount = parseInt(amountEl?.value) || 100;
        const resultEl = document.getElementById('checkout-result');
        
        const riskScore = this.updateRiskPreview();
        const roll = Math.random() * 100;
        
        let result;
        if (roll > riskScore) {
            result = 'approved';
        } else if (roll > riskScore * 0.5) {
            result = 'manual_review';
        } else {
            result = 'declined';
        }
        
        const handlers = {
            approved: () => this._handleApproved(resultEl, amount),
            manual_review: () => this._handleManualReview(resultEl, amount),
            declined: () => this._handleDeclined(resultEl)
        };
        
        handlers[result]();
    },
    
    _handleApproved(resultEl, amount) {
        if (resultEl) {
            resultEl.innerHTML = `
                <div class="text-terminal-text text-2xl font-bold mb-2">✓ ${t('cashout.approved', 'APPROVED!')}</div>
                <div class="text-sm">${t('cashout.gift_card_code', 'Gift card code')}: ${this._generateCode()}</div>
                <div class="text-xs text-terminal-dim mt-2">+$${amount} ${t('cashout.to_payout', 'to your payout')}</div>
                <div class="mt-4 flex justify-center gap-4">
                    <button onclick="LaunderingPhase.renderCheckout()" class="btn-terminal">🎁 ${t('cashout.cash_out_more', 'Cash Out More')}</button>
                    <button onclick="GameEngine.completeRound()" class="btn-terminal success">✓ ${t('cashout.complete_round', 'Complete Round')}</button>
                </div>
            `;
        }
        
        GameState.addDollars(amount);
    },
    
    _handleManualReview(resultEl, amount) {
        this.currentAmount = amount;
        
        if (resultEl) {
            const detectChance = Math.round(GAME_CONFIG.CASHOUT.MANUAL_REVIEW_DETECTION_CHANCE * 100);
            resultEl.innerHTML = `
                <div class="text-terminal-warning text-xl font-bold mb-2">⏳ ${t('cashout.manual_review', 'MANUAL REVIEW')}</div>
                <div class="text-xs text-terminal-dim mb-3">${t('cashout.flagged_for_review', 'Order flagged for human review.')} ${detectChance}% ${t('common.chance_of_detection', 'chance of detection')}.</div>
                <div class="flex justify-center gap-4">
                    <button onclick="LaunderingPhase.waitReview()" class="btn-terminal warning">🎲 ${t('cashout.wait_risky', 'Wait (Risky)')}</button>
                    <button onclick="LaunderingPhase.cancelOrder()" class="btn-terminal">❌ ${t('cashout.cancel_safe', 'Cancel (Safe)')}</button>
                </div>
            `;
        }
    },
    
    _handleDeclined(resultEl) {
        if (resultEl) {
            resultEl.innerHTML = `
                <div class="text-terminal-danger text-2xl font-bold">✗ ${t('cashout.declined', 'DECLINED')}</div>
                <div class="text-xs text-terminal-dim mt-2">${t('cashout.transaction_blocked', 'Transaction blocked.')} +${GAME_CONFIG.HEAT.CHECKOUT_DECLINED}% ${t('heat_meter.title', 'heat')}.</div>
            `;
        }
        
        GameState.addHeat(GAME_CONFIG.HEAT.CHECKOUT_DECLINED, 'checkout_declined');
        
        // Update heat display
        const heatEl = document.getElementById('current-heat');
        if (heatEl) heatEl.textContent = `${GameState.get('heat')}%`;
        
        if (GameState.get('heat') >= GAME_CONFIG.HEAT.BUST_THRESHOLD) {
            setTimeout(() => GameEngine.getBusted('checkout_declined_heat'), 1500);
        }
    },
    
    waitReview() {
        const resultEl = document.getElementById('checkout-result');
        
        if (Math.random() < GAME_CONFIG.CASHOUT.MANUAL_REVIEW_DETECTION_CHANCE) {
            if (resultEl) {
                resultEl.innerHTML = `
                    <div class="text-terminal-danger text-2xl font-bold">🚨 ${t('cashout.detected', 'DETECTED!')}</div>
                    <div class="text-xs text-terminal-dim mt-2">${t('cashout.manual_reviewer_flagged', 'Manual reviewer flagged the transaction.')}</div>
                `;
            }
            setTimeout(() => GameEngine.getBusted('manual_review_detected'), 2000);
        } else {
            if (resultEl) {
                resultEl.innerHTML = `
                    <div class="text-terminal-text text-2xl font-bold mb-2">✓ ${t('cashout.approved_after_review', 'APPROVED (after review)')}</div>
                    <div class="text-sm">${t('cashout.gift_card_code', 'Gift card code')}: ${this._generateCode()}</div>
                    <div class="text-xs text-terminal-dim mt-2">+$${this.currentAmount} ${t('cashout.lucky', 'Lucky!')}</div>
                    <div class="mt-4 flex justify-center gap-4">
                        <button onclick="LaunderingPhase.renderCheckout()" class="btn-terminal">🎁 ${t('cashout.cash_out_more', 'Cash Out More')}</button>
                        <button onclick="GameEngine.completeRound()" class="btn-terminal success">✓ ${t('cashout.complete_round', 'Complete Round')}</button>
                    </div>
                `;
            }
            GameState.addDollars(this.currentAmount);
        }
    },
    
    cancelOrder() {
        const resultEl = document.getElementById('checkout-result');
        if (resultEl) {
            resultEl.innerHTML = `
                <div class="text-terminal-dim">${t('cashout.order_cancelled', 'Order cancelled. No payout, but you\'re safe.')}</div>
                <div class="text-xs mt-2">${t('cashout.try_smaller', 'Try a smaller amount next time.')}</div>
            `;
        }
    },
    
    _generateCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 16; i++) {
            if (i > 0 && i % 4 === 0) code += '-';
            code += chars[Math.floor(Math.random() * chars.length)];
        }
        return code;
    }
};


// =============================================================================
// EXPORTS
// =============================================================================

window.EvasionPhase = EvasionPhase;
window.LaunderingPhase = LaunderingPhase;
