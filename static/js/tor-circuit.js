/**
 * Tor Circuit Visualization & Reconnaissance Phase
 * Handles Tor connection animation, PGP keys, crypto exchange, and marketplace
 */

// =============================================================================
// TOR CIRCUIT VISUALIZATION
// =============================================================================

const TorCircuit = {
    nodes: GAME_CONFIG.TOR.NODES,
    currentNode: -1,
    
    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const isRTL = window.IS_RTL;
        
        container.innerHTML = `
            <!-- Educational Info -->
            <div class="bg-terminal-accent/10 border border-terminal-accent/30 rounded p-3 mb-4 text-sm">
                <div class="font-bold text-terminal-accent mb-2">🧅 ${t('tor.why_3_nodes', 'Why 3 Nodes?')}</div>
                <p class="text-terminal-dim text-xs leading-relaxed">
                    ${t('tor.explanation', 'Tor uses <strong>3 relay nodes</strong> for anonymity. Each node only knows the previous and next hop:')}
                    <br>• <strong>${t('recon.tor.guard_node', 'Guard')}</strong>: ${t('tor.guard_knows', 'Knows YOU but not the destination')}
                    <br>• <strong>${t('recon.tor.middle_node', 'Middle')}</strong>: ${t('tor.middle_knows', 'Knows neither you nor destination')}
                    <br>• <strong>${t('recon.tor.exit_node', 'Exit')}</strong>: ${t('tor.exit_knows', 'Knows destination but not YOU')}
                    <br><br>${t('tor.conclusion', 'This way, no single node can connect your identity to your activity!')}
                </p>
            </div>
            
            <div class="flex items-center justify-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}">
                ${this._renderNode('💻', t('tor.you', 'You'), 'border-terminal-accent')}
                <div id="tor-line-1" class="w-12 h-0.5 bg-terminal-dim tor-connection-line"></div>
                ${this._renderTorNode('guard', '🛡️', t('recon.tor.guard_node', 'Guard'))}
                <div id="tor-line-2" class="w-12 h-0.5 bg-terminal-dim tor-connection-line"></div>
                ${this._renderTorNode('middle', '🔀', t('recon.tor.middle_node', 'Middle'))}
                <div id="tor-line-3" class="w-12 h-0.5 bg-terminal-dim tor-connection-line"></div>
                ${this._renderTorNode('exit', '🚪', t('recon.tor.exit_node', 'Exit'))}
                <div id="tor-line-4" class="w-12 h-0.5 bg-terminal-dim tor-connection-line"></div>
                ${this._renderNode('🕸️', t('tor.dark_web', 'Dark Web'), 'border-terminal-danger')}
            </div>
            
            <div id="tor-status" class="text-center mt-4 text-sm text-terminal-dim">
                ${t('recon.tor.connecting', 'Ready to connect...')}
            </div>
            
            <div id="tor-latency" class="text-center mt-2 text-xs text-terminal-dim hidden">
                ${t('recon.tor.latency', 'Latency')}: <span id="latency-value">0</span>ms
            </div>
        `;
    },
    
    _renderNode(icon, label, borderClass) {
        return `
            <div class="text-center">
                <div class="w-12 h-12 border-2 ${borderClass} rounded flex items-center justify-center">
                    ${icon}
                </div>
                <div class="text-xs mt-1 text-terminal-dim">${label}</div>
            </div>
        `;
    },
    
    _renderTorNode(id, icon, label) {
        return `
            <div class="text-center">
                <div id="tor-node-${id}" class="tor-node">${icon}</div>
                <div class="text-xs mt-1 text-terminal-dim">${label}</div>
            </div>
        `;
    },
    
    async animate() {
        const statusEl = document.getElementById('tor-status');
        const latencyEl = document.getElementById('tor-latency');
        let totalLatency = 0;
        
        for (let i = 0; i < this.nodes.length; i++) {
            const node = this.nodes[i];
            const nodeEl = document.getElementById(`tor-node-${node}`);
            const lineEl = document.getElementById(`tor-line-${i + 1}`);
            
            if (nodeEl) nodeEl.classList.add('connecting');
            
            // Random latency within configured range
            const latency = GAME_CONFIG.TOR.MIN_LATENCY + 
                Math.floor(Math.random() * (GAME_CONFIG.TOR.MAX_LATENCY - GAME_CONFIG.TOR.MIN_LATENCY));
            totalLatency += latency;
            
            await this._delay(latency);
            
            if (nodeEl) {
                nodeEl.classList.remove('connecting');
                nodeEl.classList.add('active');
            }
            if (lineEl) lineEl.classList.add('active');
            
            if (statusEl) {
                statusEl.textContent = `${t('recon.tor.connecting', 'Connecting')}: ${node.toUpperCase()}...`;
            }
        }
        
        // Final connection
        const finalLine = document.getElementById('tor-line-4');
        if (finalLine) finalLine.classList.add('active');
        
        if (statusEl) {
            statusEl.innerHTML = `<span class="text-terminal-text">${t('recon.tor.connected', 'Connection Established')} ✓</span>`;
        }
        
        if (latencyEl) {
            latencyEl.classList.remove('hidden');
            document.getElementById('latency-value').textContent = totalLatency;
        }
        
        return totalLatency;
    },
    
    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
    
    reset() {
        this.nodes.forEach((node, i) => {
            document.getElementById(`tor-node-${node}`)?.classList.remove('active', 'connecting');
            document.getElementById(`tor-line-${i + 1}`)?.classList.remove('active');
        });
        document.getElementById('tor-line-4')?.classList.remove('active');
    }
};


// =============================================================================
// RECONNAISSANCE PHASE CONTROLLER
// =============================================================================

const ReconPhase = {
    selectedScheme: null,
    
    // ==========================================================================
    // INITIALIZATION
    // ==========================================================================
    
    init() {
        const savedScheme = GameState.get('selectedScheme');
        
        if (savedScheme) {
            this.selectedScheme = savedScheme;
            this._hideSchemeSelection();
            TorCircuit.render('tor-circuit');
            
            if (GameState.get('hasTorConnection')) {
                this._showAfterTor();
            }
        } else {
            this._showSchemeSelection();
        }
    },
    
    _hideSchemeSelection() {
        document.getElementById('method-selection-section')?.classList.add('hidden');
        document.getElementById('tor-section')?.classList.remove('hidden');
    },
    
    _showSchemeSelection() {
        document.getElementById('method-selection-section')?.classList.remove('hidden');
        document.getElementById('tor-section')?.classList.add('hidden');
        this._updateSchemeLocks();
    },
    
    // ==========================================================================
    // SCHEME SELECTION
    // ==========================================================================
    
    _updateSchemeLocks() {
        const playerLevel = GameState.get('level') || 'script_kiddie';
        
        Object.entries(GAME_CONFIG.SCHEMES).forEach(([schemeId, scheme]) => {
            const card = document.querySelector(`[data-scheme="${schemeId}"]`);
            if (!card) return;
            
            const isLocked = !hasReachedLevel(scheme.minLevel, playerLevel);
            
            if (isLocked) {
                card.classList.add('opacity-40', 'cursor-not-allowed');
                card.setAttribute('data-locked', 'true');
                this._addLockOverlay(card, scheme.minLevel);
            } else {
                card.classList.remove('opacity-40', 'cursor-not-allowed');
                card.removeAttribute('data-locked');
                card.querySelector('.lock-overlay')?.remove();
            }
        });
    },
    
    _addLockOverlay(card, minLevel) {
        if (card.querySelector('.lock-overlay')) return;
        
        const levelDisplay = getLevelConfig(minLevel).display;
        const overlay = document.createElement('div');
        overlay.className = 'lock-overlay absolute inset-0 bg-black/50 flex items-center justify-center rounded';
        overlay.innerHTML = `
            <div class="text-center">
                <div class="text-2xl mb-1">🔒</div>
                <div class="text-xs text-terminal-dim">${t('common.requires', 'Requires')} ${levelDisplay}</div>
            </div>
        `;
        card.style.position = 'relative';
        card.appendChild(overlay);
    },
    
    getSchemeName(schemeId) {
        const config = GAME_CONFIG.SCHEMES[schemeId];
        return `${config?.icon || ''} ${t(`schemes.${schemeId}.name`, schemeId)}`;
    },
    
    getSchemeDesc(schemeId) {
        return t(`schemes.${schemeId}.desc`, '');
    },
    
    selectScheme(schemeId) {
        const scheme = GAME_CONFIG.SCHEMES[schemeId];
        if (!scheme) return;
        
        const playerLevel = GameState.get('level') || 'script_kiddie';
        if (!hasReachedLevel(scheme.minLevel, playerLevel)) {
            const levelDisplay = getLevelConfig(scheme.minLevel).display;
            Message.warning(`${t('messages.requires_level', 'Requires')} ${levelDisplay}`);
            return;
        }
        
        this.selectedScheme = schemeId;
        this._highlightSelectedScheme(schemeId, scheme);
        this._showConfirmSection(schemeId, scheme);
    },
    
    _highlightSelectedScheme(schemeId, scheme) {
        document.querySelectorAll('.scheme-card').forEach(card => {
            card.classList.remove(
                'border-terminal-warning', 'border-terminal-danger',
                'border-terminal-accent', 'border-terminal-text',
                'border-green-400', 'border-purple-400', 'bg-terminal-dim/30'
            );
            if (!card.hasAttribute('data-locked')) {
                card.classList.add('border-terminal-dim');
            }
        });
        
        const selectedCard = document.querySelector(`[data-scheme="${schemeId}"]`);
        if (selectedCard) {
            selectedCard.classList.remove('border-terminal-dim');
            selectedCard.classList.add(`border-${scheme.color}`, 'bg-terminal-dim/30');
        }
    },
    
    _showConfirmSection(schemeId, scheme) {
        const confirmSection = document.getElementById('selected-scheme-display');
        const schemeNameEl = document.getElementById('scheme-name');
        
        if (confirmSection && schemeNameEl) {
            schemeNameEl.textContent = this.getSchemeName(schemeId);
            schemeNameEl.className = `font-bold ml-2 text-${scheme.color}`;
            confirmSection.classList.remove('hidden');
        }
    },
    
    confirmScheme() {
        if (!this.selectedScheme) return;
        
        GameState.set('selectedScheme', this.selectedScheme);
        this._hideSchemeSelection();
        TorCircuit.render('tor-circuit');
    },
    
    // ==========================================================================
    // TOR CONNECTION
    // ==========================================================================
    
    async connectTor() {
        const btn = document.getElementById('tor-connect-btn');
        if (btn) btn.disabled = true;
        
        await TorCircuit.animate();
        
        GameState.set('hasTorConnection', true);
        this._showAfterTor();
        
        if (btn) btn.textContent = t('recon.tor.connected', 'Connected');
    },
    
    _showAfterTor() {
        document.getElementById('pgp-section')?.classList.remove('hidden');
        
        if (GameState.get('hasPgpKey')) {
            this._showAfterPGP();
        }
    },
    
    // ==========================================================================
    // PGP KEY GENERATION
    // ==========================================================================
    
    async generatePGP() {
        const btn = document.getElementById('pgp-generate-btn');
        if (btn) btn.disabled = true;
        
        const publicKey = this._generateFakeKey(20);
        
        const keysEl = document.getElementById('pgp-keys');
        if (keysEl) {
            keysEl.innerHTML = `
                <div class="bg-terminal-accent/10 border border-terminal-accent/30 rounded p-3 mb-3 text-sm">
                    <div class="font-bold text-terminal-accent mb-2">🔐 ${t('recon.pgp.why', 'Why PGP Keys?')}</div>
                    <p class="text-terminal-dim text-xs leading-relaxed">
                        ${t('recon.pgp.explanation', 'PGP creates a key pair for secure communication. Your public key lets sellers encrypt messages to you. Only your private key can decrypt them.')}
                    </p>
                </div>
                <div class="bg-black/50 p-3 rounded mb-2">
                    <div class="text-xs text-terminal-dim mb-1">${t('recon.pgp.public_key', 'Public Key')}:</div>
                    <div class="text-terminal-text break-all font-mono text-xs">PGP: ${publicKey.substring(0, 16)}...</div>
                </div>
                <div class="text-xs text-terminal-dim mt-2">
                    ✓ ${t('recon.pgp.generated_msg', 'Keys generated for this session.')}
                </div>
            `;
        }
        
        GameState.set('hasPgpKey', true);
        GameState.set('pgpPublicKey', publicKey);
        
        if (btn) btn.textContent = t('recon.pgp.generated', 'Generated') + ' ✓';
        
        this._showAfterPGP();
    },
    
    _generateFakeKey(length) {
        const chars = '0123456789ABCDEF';
        return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    },
    
    _showAfterPGP() {
        document.getElementById('crypto-section')?.classList.remove('hidden');
        
        if (GameState.get('cryptoBalance') > 0) {
            document.getElementById('marketplace-section')?.classList.remove('hidden');
            this.renderMarketplace();
        }
        
        this._checkCanAdvance();
    },
    
    // ==========================================================================
    // CRYPTO EXCHANGE
    // ==========================================================================
    
    exchangeCrypto(type) {
        const amountEl = document.getElementById('exchange-amount');
        const amount = parseInt(amountEl?.value) || 100;
        const currentDollars = GameState.get('dollars') || 0;
        
        if (currentDollars < amount) {
            Message.error(`${t('messages.not_enough_dollars', 'Not enough dollars!')} $${currentDollars}`);
            return;
        }
        
        // Spend dollars
        GameState.spendDollars(amount);
        
        let cryptoAmount = amount;
        let heatAdded = 0;
        
        if (type === 'btc') {
            heatAdded = GAME_CONFIG.HEAT.BTC_EXCHANGE;
            GameState.addHeat(heatAdded, 'btc_exchange');
        } else {
            // XMR - apply fee
            cryptoAmount = Math.floor(amount * (1 - GAME_CONFIG.CRYPTO.XMR_FEE));
        }
        
        // Add crypto
        GameState.addCrypto(cryptoAmount, type);
        
        // Check for bust
        if (GameState.get('heat') >= GAME_CONFIG.HEAT.BUST_THRESHOLD) {
            setTimeout(() => GameEngine.getBusted('btc_chain_analysis'), 500);
            return;
        }
        
        // Update displays
        this._updateCryptoDisplays(type);
        
        // Show marketplace
        document.getElementById('marketplace-section')?.classList.remove('hidden');
        this.renderMarketplace();
        
        const heatMsg = heatAdded ? ` (+${heatAdded}% ${t('heat_meter.title', 'heat')})` : '';
        Message.success(`${t('messages.exchanged', 'Exchanged')} $${amount} → ${cryptoAmount} ${type.toUpperCase()}${heatMsg}`);
        
        this._checkCanAdvance();
    },
    
    _updateCryptoDisplays(type) {
        const cryptoBalance = GameState.get('cryptoBalance');
        const typeUpper = type.toUpperCase();
        
        // Exchange section display
        const cryptoDisplay = document.getElementById('crypto-balance-display');
        const cryptoSection = document.getElementById('crypto-balance-section');
        if (cryptoDisplay && cryptoSection) {
            cryptoDisplay.textContent = `${cryptoBalance} ${typeUpper}`;
            cryptoSection.classList.remove('hidden');
        }
        
        // Header display
        const headerDisplay = document.getElementById('crypto-display');
        const headerContainer = document.getElementById('crypto-container');
        if (headerDisplay && headerContainer) {
            headerDisplay.textContent = `${cryptoBalance} ${typeUpper}`;
            headerContainer.classList.remove('hidden');
        }
    },
    
    // ==========================================================================
    // MARKETPLACE
    // ==========================================================================
    
    renderMarketplace() {
        const container = document.getElementById('marketplace-items');
        if (!container) return;
        
        const state = {
            level: GameState.get('level'),
            cryptoBalance: GameState.get('cryptoBalance') || 0,
            cryptoType: (GameState.get('cryptoType') || 'BTC').toUpperCase(),
            selectedScheme: GameState.get('selectedScheme'),
            inventory: GameState.get('inventory') || []
        };
        
        const schemeConfig = GAME_CONFIG.SCHEMES[state.selectedScheme];
        const items = this._getRelevantItems(schemeConfig);
        
        container.innerHTML = this._renderSchemeHeader(state, schemeConfig) + 
                             this._renderMarketplaceItems(items, state, schemeConfig);
    },
    
    _getRelevantItems(schemeConfig) {
        if (!schemeConfig) {
            return Object.entries(GAME_CONFIG.ITEMS).map(([id, item]) => ({ id, ...item }));
        }
        
        const relevantIds = [
            ...schemeConfig.required,
            ...(schemeConfig.requiredOneOf || []),
            ...schemeConfig.recommended
        ];
        
        return relevantIds.map(id => ({ id, ...GAME_CONFIG.ITEMS[id] })).filter(item => item.cost);
    },
    
    _renderSchemeHeader(state, schemeConfig) {
        if (!schemeConfig) {
            return `
                <div class="col-span-full bg-terminal-dim/20 p-3 rounded mb-2 flex justify-between items-center">
                    <span class="text-sm">${t('recon.marketplace.your_balance', 'Your')} ${state.cryptoType}:</span>
                    <span class="font-bold text-terminal-accent">${state.cryptoBalance} ${state.cryptoType}</span>
                </div>
            `;
        }
        
        return `
            <div class="col-span-full bg-${schemeConfig.color}/10 border border-${schemeConfig.color}/30 p-3 rounded mb-2">
                <div class="flex justify-between items-center">
                    <div>
                        <span class="font-bold text-${schemeConfig.color}">${this.getSchemeName(state.selectedScheme)}</span>
                        <span class="text-xs text-terminal-dim ml-2">${this.getSchemeDesc(state.selectedScheme)}</span>
                    </div>
                    <span class="font-bold text-terminal-accent">${state.cryptoBalance} ${state.cryptoType}</span>
                </div>
                <div class="text-xs text-terminal-dim mt-2">
                    ${t('recon.marketplace.items', 'Required items shown below.')}
                </div>
            </div>
        `;
    },
    
    _renderMarketplaceItems(items, state, schemeConfig) {
        const ownedIds = state.inventory.map(i => i.id);
        const hasOneOfAlready = schemeConfig?.requiredOneOf?.some(id => ownedIds.includes(id));
        
        return items.map(item => this._renderMarketplaceItem(item, state, schemeConfig, ownedIds, hasOneOfAlready)).join('');
    },
    
    _renderMarketplaceItem(item, state, schemeConfig, ownedIds, hasOneOfAlready) {
        const playerLevelIdx = GAME_CONFIG.LEVEL_ORDER.indexOf(state.level);
        const itemLevelIdx = GAME_CONFIG.LEVEL_ORDER.indexOf(item.level);
        
        const locked = itemLevelIdx > playerLevelIdx;
        const cantAfford = state.cryptoBalance < item.cost;
        const alreadyOwned = ownedIds.includes(item.id);
        const disabled = locked || cantAfford || alreadyOwned;
        
        const isRequired = schemeConfig?.required.includes(item.id);
        const isRequiredOneOf = schemeConfig?.requiredOneOf?.includes(item.id);
        const isRecommended = schemeConfig?.recommended.includes(item.id);
        
        const badge = this._getItemBadge(isRequired, isRequiredOneOf, isRecommended, hasOneOfAlready);
        const heatClass = this._getHeatClass(item.heat);
        const needsHighlight = (isRequired && !alreadyOwned) || (isRequiredOneOf && !hasOneOfAlready && !alreadyOwned);
        
        return `
            <div class="marketplace-item ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${needsHighlight ? 'border-terminal-warning/50' : ''}" 
                 ${disabled ? '' : `onclick="ReconPhase.purchaseItem('${item.id}')"`}>
                <div class="flex justify-between items-start mb-2">
                    <span class="font-bold text-sm">${t(`items.${item.id}.name`, item.id)}</span>
                    ${badge}
                </div>
                <p class="text-xs text-terminal-dim mb-3">${t(`items.${item.id}.desc`, '')}</p>
                <div class="flex justify-between items-center gap-2">
                    <div class="flex items-center gap-2">
                        <span class="text-terminal-accent font-bold">${item.cost} ${state.cryptoType}</span>
                        <span class="heat-indicator ${heatClass} text-xs">+${item.heat}% ${t('common.risk', 'risk')}</span>
                    </div>
                    ${locked ? `<span class="text-xs text-terminal-dim">🔒 L${itemLevelIdx + 1}</span>` : ''}
                    ${alreadyOwned ? `<span class="text-xs text-green-400">✓ ${t('common.owned', 'Owned')}</span>` : ''}
                </div>
            </div>
        `;
    },
    
    _getItemBadge(isRequired, isRequiredOneOf, isRecommended, hasOneOfAlready) {
        if (isRequired) {
            return `<span class="text-xs px-2 py-0.5 bg-terminal-danger/20 text-terminal-danger rounded">${t('common.required', 'REQUIRED')}</span>`;
        }
        if (isRequiredOneOf && !hasOneOfAlready) {
            return `<span class="text-xs px-2 py-0.5 bg-terminal-warning/20 text-terminal-warning rounded">${t('common.pick_one', 'PICK ONE')}</span>`;
        }
        if (isRequiredOneOf && hasOneOfAlready) {
            return `<span class="text-xs px-2 py-0.5 bg-terminal-dim/30 text-terminal-dim rounded">${t('common.optional', 'OPTIONAL')}</span>`;
        }
        if (isRecommended) {
            return `<span class="text-xs px-2 py-0.5 bg-terminal-accent/20 text-terminal-accent rounded">${t('common.recommended', 'RECOMMENDED')}</span>`;
        }
        return '';
    },
    
    _getHeatClass(heat) {
        if (heat >= 60) return 'critical';
        if (heat >= 40) return 'high';
        if (heat >= 20) return 'medium';
        return 'low';
    },
    
    purchaseItem(itemId) {
        const item = GAME_CONFIG.ITEMS[itemId];
        if (!item) return;
        
        const currentCrypto = GameState.get('cryptoBalance') || 0;
        if (currentCrypto < item.cost) {
            Message.error(`${t('messages.not_enough_crypto', 'Not enough crypto!')} ${currentCrypto}`);
            return;
        }
        
        // Spend crypto
        GameState.spendCrypto(item.cost);
        
        // Add to inventory
        const itemName = t(`items.${itemId}.name`, itemId);
        GameState.addToInventory({ id: itemId, cost: item.cost, heat: item.heat, name: itemName });
        
        // Add heat
        GameState.addHeat(item.heat, 'marketplace_purchase');
        
        Message.success(`${t('messages.purchased', 'Purchased')} ${itemName}. +${item.heat}% ${t('heat_meter.title', 'heat')}`);
        
        // Check for bust
        if (GameState.get('heat') >= GAME_CONFIG.HEAT.BUST_THRESHOLD) {
            setTimeout(() => GameEngine.getBusted('marketplace_activity_flagged'), 1000);
            return;
        }
        
        this.renderMarketplace();
        this._checkCanAdvance();
    },
    
    // ==========================================================================
    // PHASE ADVANCEMENT
    // ==========================================================================
    
    _checkCanAdvance() {
        const hasTor = GameState.get('hasTorConnection');
        const inventory = GameState.get('inventory') || [];
        const selectedScheme = GameState.get('selectedScheme');
        const schemeConfig = GAME_CONFIG.SCHEMES[selectedScheme];
        
        const { hasAllRequired, missingItems } = this._checkRequirements(inventory, schemeConfig);
        
        const btn = document.getElementById('recon-advance-btn');
        if (!btn) return;
        
        btn.disabled = !(hasTor && hasAllRequired);
        
        if (!hasAllRequired && schemeConfig) {
            btn.textContent = this._getMissingItemsText(schemeConfig, inventory, missingItems);
        } else {
            btn.textContent = t('buttons.next', 'Next Phase') + ' →';
        }
    },
    
    _checkRequirements(inventory, schemeConfig) {
        if (!schemeConfig) {
            return { hasAllRequired: inventory.length > 0, missingItems: [] };
        }
        
        const ownedIds = inventory.map(i => i.id);
        let hasAllRequired = true;
        let missingItems = [];
        
        // Check required items
        const missingRequired = schemeConfig.required.filter(id => !ownedIds.includes(id));
        if (missingRequired.length > 0) {
            hasAllRequired = false;
            missingItems = missingRequired;
        }
        
        // Check requiredOneOf
        if (schemeConfig.requiredOneOf?.length > 0) {
            const hasOneOf = schemeConfig.requiredOneOf.some(id => ownedIds.includes(id));
            if (!hasOneOf) {
                hasAllRequired = false;
                missingItems = [...missingItems, ...schemeConfig.requiredOneOf];
            }
        }
        
        return { hasAllRequired, missingItems };
    },
    
    _getMissingItemsText(schemeConfig, inventory, missingItems) {
        const ownedIds = inventory.map(i => i.id);
        
        if (schemeConfig.requiredOneOf?.length > 0) {
            const hasOneOf = schemeConfig.requiredOneOf.some(id => ownedIds.includes(id));
            if (!hasOneOf) {
                const oneOfNames = schemeConfig.requiredOneOf.map(id => t(`items.${id}.name`, id)).join(` ${t('common.or', 'or')} `);
                return `${t('messages.need', 'Need')}: ${oneOfNames}`;
            }
        }
        
        const missingNames = missingItems.map(id => t(`items.${id}.name`, id)).join(', ');
        return `${t('messages.missing', 'Missing')}: ${missingNames}`;
    }
};


// =============================================================================
// EXPORTS
// =============================================================================

window.TorCircuit = TorCircuit;
window.ReconPhase = ReconPhase;
