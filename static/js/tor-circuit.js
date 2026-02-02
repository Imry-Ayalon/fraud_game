/**
 * Tor Circuit Visualization
 * Animates the Guard -> Middle -> Exit node connection
 */

const TorCircuit = {
    nodes: ['guard', 'middle', 'exit'],
    currentNode: -1,
    
    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const isRTL = window.IS_RTL;
        const t = window.TRANSLATIONS?.recon?.tor || {};
        
        container.innerHTML = `
            <!-- Educational Info -->
            <div class="bg-terminal-accent/10 border border-terminal-accent/30 rounded p-3 mb-4 text-sm">
                <div class="font-bold text-terminal-accent mb-2">🧅 Why 3 Nodes?</div>
                <p class="text-terminal-dim text-xs leading-relaxed">
                    Tor uses <strong>3 relay nodes</strong> for anonymity. Each node only knows the previous and next hop:
                    <br>• <strong>Guard</strong>: Knows YOU but not the destination
                    <br>• <strong>Middle</strong>: Knows neither you nor destination  
                    <br>• <strong>Exit</strong>: Knows destination but not YOU
                    <br><br>This way, no single node can connect your identity to your activity!
                </p>
            </div>
            
            <div class="flex items-center justify-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}">
                <!-- Your Computer -->
                <div class="text-center">
                    <div class="w-12 h-12 border-2 border-terminal-accent rounded flex items-center justify-center">
                        💻
                    </div>
                    <div class="text-xs mt-1 text-terminal-dim">You</div>
                </div>
                
                <!-- Connection line 1 -->
                <div id="tor-line-1" class="w-12 h-0.5 bg-terminal-dim tor-connection-line"></div>
                
                <!-- Guard Node -->
                <div class="text-center">
                    <div id="tor-node-guard" class="tor-node">
                        🛡️
                    </div>
                    <div class="text-xs mt-1 text-terminal-dim">${t.guard_node || 'Guard'}</div>
                </div>
                
                <!-- Connection line 2 -->
                <div id="tor-line-2" class="w-12 h-0.5 bg-terminal-dim tor-connection-line"></div>
                
                <!-- Middle Node -->
                <div class="text-center">
                    <div id="tor-node-middle" class="tor-node">
                        🔀
                    </div>
                    <div class="text-xs mt-1 text-terminal-dim">${t.middle_node || 'Middle'}</div>
                </div>
                
                <!-- Connection line 3 -->
                <div id="tor-line-3" class="w-12 h-0.5 bg-terminal-dim tor-connection-line"></div>
                
                <!-- Exit Node -->
                <div class="text-center">
                    <div id="tor-node-exit" class="tor-node">
                        🚪
                    </div>
                    <div class="text-xs mt-1 text-terminal-dim">${t.exit_node || 'Exit'}</div>
                </div>
                
                <!-- Connection line 4 -->
                <div id="tor-line-4" class="w-12 h-0.5 bg-terminal-dim tor-connection-line"></div>
                
                <!-- Dark Web -->
                <div class="text-center">
                    <div class="w-12 h-12 border-2 border-terminal-danger rounded flex items-center justify-center">
                        🕸️
                    </div>
                    <div class="text-xs mt-1 text-terminal-dim">Dark Web</div>
                </div>
            </div>
            
            <!-- Status -->
            <div id="tor-status" class="text-center mt-4 text-sm text-terminal-dim">
                ${t.connecting || 'Ready to connect...'}
            </div>
            
            <!-- Latency display -->
            <div id="tor-latency" class="text-center mt-2 text-xs text-terminal-dim hidden">
                ${t.latency || 'Latency'}: <span id="latency-value">0</span>ms
            </div>
        `;
    },
    
    async animate() {
        const statusEl = document.getElementById('tor-status');
        const latencyEl = document.getElementById('tor-latency');
        let totalLatency = 0;
        
        // Animate each node connection
        for (let i = 0; i < this.nodes.length; i++) {
            const node = this.nodes[i];
            const nodeEl = document.getElementById(`tor-node-${node}`);
            const lineEl = document.getElementById(`tor-line-${i + 1}`);
            
            // Start connecting animation
            if (nodeEl) nodeEl.classList.add('connecting');
            
            // Random latency for this hop
            const latency = 200 + Math.floor(Math.random() * 500);
            totalLatency += latency;
            
            // Wait for connection
            await this.delay(latency);
            
            // Mark as connected
            if (nodeEl) {
                nodeEl.classList.remove('connecting');
                nodeEl.classList.add('active');
            }
            if (lineEl) lineEl.classList.add('active');
            
            // Update status
            if (statusEl) {
                const t = window.TRANSLATIONS?.recon?.tor || {};
                statusEl.textContent = `${t.connecting || 'Connecting'}: ${node.toUpperCase()}...`;
            }
        }
        
        // Final connection to dark web
        const finalLine = document.getElementById('tor-line-4');
        if (finalLine) finalLine.classList.add('active');
        
        // Show success
        if (statusEl) {
            const t = window.TRANSLATIONS?.recon?.tor || {};
            statusEl.innerHTML = `<span class="text-terminal-text">${t.connected || 'Connection Established'} ✓</span>`;
        }
        
        // Show latency
        if (latencyEl) {
            latencyEl.classList.remove('hidden');
            document.getElementById('latency-value').textContent = totalLatency;
        }
        
        return totalLatency;
    },
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
    
    reset() {
        this.nodes.forEach((node, i) => {
            const nodeEl = document.getElementById(`tor-node-${node}`);
            const lineEl = document.getElementById(`tor-line-${i + 1}`);
            
            if (nodeEl) {
                nodeEl.classList.remove('active', 'connecting');
            }
            if (lineEl) {
                lineEl.classList.remove('active');
            }
        });
        
        const finalLine = document.getElementById('tor-line-4');
        if (finalLine) finalLine.classList.remove('active');
    }
};


// Reconnaissance Phase Controller
const ReconPhase = {
    // Define which items each scheme needs + minimum level required
    schemeItems: {
        ato: {
            name: '🔓 Account Takeover',
            color: 'terminal-warning',
            required: ['stealer_logs'],
            recommended: ['rdp_access', 'otp_bot'],
            description: 'Drain bank accounts using stolen credentials',
            minLevel: 'intermediate' // Stealer logs require L2
        },
        carding: {
            name: '💳 Carding',
            color: 'terminal-danger',
            required: [], // Either cc_cvv OR fullz_packet works (handled in checkCanAdvance)
            requiredOneOf: ['cc_cvv', 'fullz_packet'], // Need at least one of these
            recommended: [],
            description: 'Buy gift cards with stolen credit cards',
            minLevel: 'script_kiddie' // CC/CVV available at L1
        },
        refund: {
            name: '📦 Refund Fraud',
            color: 'terminal-accent',
            required: ['method_pdf'],
            recommended: [],
            description: 'FTID/DNA refund scams',
            minLevel: 'script_kiddie' // Method PDF available at L1
        },
        triangulation: {
            name: '🔺 Triangulation',
            color: 'terminal-text',
            required: ['cc_cvv', 'method_pdf'],
            recommended: [],
            description: 'Fake store middleman scheme',
            minLevel: 'script_kiddie' // All items available at L1
        },
        promo: {
            name: '🎁 Promo Abuse',
            color: 'green-400',
            required: ['otp_bot'],
            recommended: [],
            description: 'Farm sign-up bonuses',
            minLevel: 'intermediate' // OTP Bot requires L2
        },
        synthetic: {
            name: '🧬 Synthetic Identity',
            color: 'purple-400',
            required: ['kyc_pack', 'fullz_packet'],
            recommended: [],
            description: 'Build fake identity for credit fraud',
            minLevel: 'apt' // KYC Pack requires L3
        }
    },
    
    levelOrder: ['script_kiddie', 'intermediate', 'apt'],
    
    selectedScheme: null,
    
    init() {
        // Check if scheme already selected
        const savedScheme = GameState.get('selectedScheme');
        if (savedScheme) {
            this.selectedScheme = savedScheme;
            // Hide scheme selection, show rest
            document.getElementById('method-selection-section')?.classList.add('hidden');
            document.getElementById('tor-section')?.classList.remove('hidden');
            TorCircuit.render('tor-circuit');
            
            // Check if already connected
            if (GameState.get('hasTorConnection')) {
                this.showAfterTor();
            }
        } else {
            // Show scheme selection
            document.getElementById('method-selection-section')?.classList.remove('hidden');
            document.getElementById('tor-section')?.classList.add('hidden');
            
            // Lock schemes based on player level
            this.updateSchemeLocks();
        }
    },
    
    updateSchemeLocks() {
        const playerLevel = GameState.get('level') || 'script_kiddie';
        const playerLevelIdx = this.levelOrder.indexOf(playerLevel);
        const levelNames = { script_kiddie: 'L1', intermediate: 'L2', apt: 'L3' };
        
        Object.entries(this.schemeItems).forEach(([schemeId, scheme]) => {
            const card = document.querySelector(`[data-scheme="${schemeId}"]`);
            if (!card) return;
            
            const schemeLevelIdx = this.levelOrder.indexOf(scheme.minLevel);
            const isLocked = schemeLevelIdx > playerLevelIdx;
            
            if (isLocked) {
                // Lock the card
                card.classList.add('opacity-40', 'cursor-not-allowed');
                card.setAttribute('data-locked', 'true');
                
                // Add lock overlay if not already present
                if (!card.querySelector('.lock-overlay')) {
                    const overlay = document.createElement('div');
                    overlay.className = 'lock-overlay absolute inset-0 bg-black/50 flex items-center justify-center rounded';
                    overlay.innerHTML = `
                        <div class="text-center">
                            <div class="text-2xl mb-1">🔒</div>
                            <div class="text-xs text-terminal-dim">Requires ${levelNames[scheme.minLevel]}</div>
                        </div>
                    `;
                    card.style.position = 'relative';
                    card.appendChild(overlay);
                }
            } else {
                // Ensure unlocked
                card.classList.remove('opacity-40', 'cursor-not-allowed');
                card.removeAttribute('data-locked');
                const overlay = card.querySelector('.lock-overlay');
                if (overlay) overlay.remove();
            }
        });
    },
    
    selectScheme(schemeId) {
        const scheme = this.schemeItems[schemeId];
        
        // Check if locked
        const playerLevel = GameState.get('level') || 'script_kiddie';
        const playerLevelIdx = this.levelOrder.indexOf(playerLevel);
        const schemeLevelIdx = this.levelOrder.indexOf(scheme.minLevel);
        
        if (schemeLevelIdx > playerLevelIdx) {
            // Locked - show message
            const levelNames = { script_kiddie: 'L1', intermediate: 'L2', apt: 'L3' };
            alert(`This scheme requires ${levelNames[scheme.minLevel]}! Earn more credits to level up.`);
            return;
        }
        
        this.selectedScheme = schemeId;
        
        // Update UI - highlight selected
        document.querySelectorAll('.scheme-card').forEach(card => {
            card.classList.remove('border-terminal-warning', 'border-terminal-danger', 
                'border-terminal-accent', 'border-terminal-text', 'border-green-400', 
                'border-purple-400', 'bg-terminal-dim/30');
            if (!card.hasAttribute('data-locked')) {
                card.classList.add('border-terminal-dim');
            }
        });
        
        const selectedCard = document.querySelector(`[data-scheme="${schemeId}"]`);
        if (selectedCard) {
            selectedCard.classList.remove('border-terminal-dim');
            selectedCard.classList.add(`border-${scheme.color}`, 'bg-terminal-dim/30');
        }
        
        // Show confirm section
        const confirmSection = document.getElementById('selected-scheme-display');
        const schemeName = document.getElementById('scheme-name');
        if (confirmSection && schemeName) {
            schemeName.textContent = scheme.name;
            schemeName.className = `font-bold ml-2 text-${scheme.color}`;
            confirmSection.classList.remove('hidden');
        }
    },
    
    confirmScheme() {
        if (!this.selectedScheme) return;
        
        // Save to state (permanent!)
        GameState.set('selectedScheme', this.selectedScheme);
        
        // Hide selection, show Tor
        document.getElementById('method-selection-section')?.classList.add('hidden');
        document.getElementById('tor-section')?.classList.remove('hidden');
        TorCircuit.render('tor-circuit');
    },
    
    async connectTor() {
        const btn = document.getElementById('tor-connect-btn');
        if (btn) btn.disabled = true;
        
        // Consume patience
        const patience = GameState.get('patience');
        GameState.set('patience', Math.max(0, patience - 10));
        
        // Animate connection
        const latency = await TorCircuit.animate();
        
        // Mark as connected
        GameState.set('hasTorConnection', true);
        
        // Show next sections
        this.showAfterTor();
        
        if (btn) btn.textContent = window.TRANSLATIONS?.recon?.tor?.connected || 'Connected';
    },
    
    showAfterTor() {
        document.getElementById('pgp-section')?.classList.remove('hidden');
        
        if (GameState.get('hasPgpKey')) {
            this.showAfterPGP();
        }
    },
    
    async generatePGP() {
        const btn = document.getElementById('pgp-generate-btn');
        if (btn) btn.disabled = true;
        
        // Generate fake keys
        const publicKey = this.generateFakeKey(20);
        
        // Display keys with educational info
        const keysEl = document.getElementById('pgp-keys');
        if (keysEl) {
            const t = window.TRANSLATIONS?.recon?.pgp || {};
            keysEl.innerHTML = `
                <!-- Educational Info -->
                <div class="bg-terminal-accent/10 border border-terminal-accent/30 rounded p-3 mb-3 text-sm">
                    <div class="font-bold text-terminal-accent mb-2">🔐 Why PGP Keys?</div>
                    <p class="text-terminal-dim text-xs leading-relaxed">
                        PGP (Pretty Good Privacy) creates a <strong>key pair</strong> for secure communication:
                        <br>• <strong>Public Key</strong>: Share with sellers so they can encrypt messages TO you
                        <br>• <strong>Private Key</strong>: Only you have this - decrypts messages meant for you
                        <br><br>On the Dark Web, sellers require your public key to send purchase confirmations securely. Each marketplace session generates new keys for safety.
                    </p>
                </div>
                
                <div class="bg-black/50 p-3 rounded mb-2">
                    <div class="text-xs text-terminal-dim mb-1">${t.public_key || 'Public Key'} (shareable):</div>
                    <div class="text-terminal-text break-all font-mono text-xs">PGP: ${publicKey.substring(0, 16)}...</div>
                </div>
                <div class="text-xs text-terminal-dim mt-2">
                    ✓ Keys generated for this session. New keys are created each game for your protection.
                </div>
            `;
        }
        
        // Save state
        GameState.set('hasPgpKey', true);
        GameState.set('pgpPublicKey', publicKey);
        
        if (btn) btn.textContent = window.TRANSLATIONS?.recon?.pgp?.generated || 'Generated ✓';
        
        // Show next sections
        this.showAfterPGP();
    },
    
    showAfterPGP() {
        document.getElementById('crypto-section')?.classList.remove('hidden');
        
        // Only show marketplace after crypto exchange
        if (GameState.get('cryptoBalance') > 0) {
            document.getElementById('marketplace-section')?.classList.remove('hidden');
            this.renderMarketplace();
        }
        
        // Enable advance button
        this.checkCanAdvance();
    },
    
    generateFakeKey(length) {
        const chars = '0123456789ABCDEF';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars[Math.floor(Math.random() * chars.length)];
        }
        return result;
    },
    
    exchangeCrypto(type) {
        console.log('exchangeCrypto called with type:', type);
        
        const amountEl = document.getElementById('exchange-amount');
        const amount = parseInt(amountEl?.value) || 100;
        
        // Check current dollars
        const currentDollars = GameState.get('dollars') || 0;
        console.log('Current dollars:', currentDollars, 'Trying to spend:', amount);
        
        if (currentDollars < amount) {
            this.showMessage(`Not enough dollars! You have $${currentDollars}`, 'error');
            return;
        }
        
        // Manually update dollars to ensure it works
        GameState.state.dollars = currentDollars - amount;
        
        let cryptoAmount = amount;
        let heatAdded = 0;
        
        if (type === 'btc') {
            heatAdded = 15;
            GameState.state.heat = Math.min(100, (GameState.state.heat || 0) + heatAdded);
        } else {
            // XMR - 10% fee
            cryptoAmount = Math.floor(amount * 0.9);
        }
        
        // Add crypto
        GameState.state.cryptoBalance = (GameState.state.cryptoBalance || 0) + cryptoAmount;
        GameState.state.cryptoType = type;
        
        // Save state
        GameState.save();
        GameState.updateUI();
        
        // Check for bust after BTC exchange
        if (GameState.state.heat >= 100) {
            setTimeout(() => GameEngine.getBusted('btc_chain_analysis'), 500);
            return;
        }
        
        console.log('After exchange - Dollars:', GameState.state.dollars, 'Crypto:', GameState.state.cryptoBalance);
        
        // Update crypto balance display in exchange section
        const cryptoDisplay = document.getElementById('crypto-balance-display');
        const cryptoSection = document.getElementById('crypto-balance-section');
        if (cryptoDisplay && cryptoSection) {
            cryptoDisplay.textContent = `${GameState.state.cryptoBalance} ${type.toUpperCase()}`;
            cryptoSection.classList.remove('hidden');
        }
        
        // Update header crypto display
        const headerCryptoDisplay = document.getElementById('crypto-display');
        const headerCryptoContainer = document.getElementById('crypto-container');
        if (headerCryptoDisplay && headerCryptoContainer) {
            headerCryptoDisplay.textContent = `${GameState.state.cryptoBalance} ${type.toUpperCase()}`;
            headerCryptoContainer.classList.remove('hidden');
        }
        
        // Show marketplace now that we have crypto
        document.getElementById('marketplace-section')?.classList.remove('hidden');
        this.renderMarketplace();
        
        this.showMessage(`Exchanged $${amount} → ${cryptoAmount} ${type.toUpperCase()}${heatAdded ? ` (+${heatAdded}% heat)` : ''}`, 'success');
        
        this.checkCanAdvance();
    },
    
    showMessage(msg, type = 'info') {
        // Show inline message instead of popup
        const msgEl = document.getElementById('recon-message');
        if (msgEl) {
            msgEl.textContent = msg;
            msgEl.className = `text-sm p-2 rounded mb-2 ${type === 'error' ? 'bg-red-500/20 text-red-400' : type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`;
            msgEl.classList.remove('hidden');
            setTimeout(() => msgEl.classList.add('hidden'), 3000);
        }
    },
    
    renderMarketplace() {
        const container = document.getElementById('marketplace-items');
        if (!container) return;
        
        const level = GameState.get('level');
        const cryptoBalance = GameState.get('cryptoBalance') || 0;
        const cryptoType = GameState.get('cryptoType') || 'BTC';
        const t = window.TRANSLATIONS?.items || {};
        const selectedScheme = GameState.get('selectedScheme');
        const schemeConfig = this.schemeItems[selectedScheme];
        
        // All available items
        const allItems = [
            { id: 'dump_list', cost: 10, heat: 90, level: 'script_kiddie' },
            { id: 'fullz_packet', cost: 50, heat: 40, level: 'script_kiddie' },
            { id: 'cc_cvv', cost: 30, heat: 25, level: 'script_kiddie' },
            { id: 'stealer_logs', cost: 200, heat: 10, level: 'intermediate' },
            { id: 'rdp_access', cost: 80, heat: 15, level: 'intermediate' },
            { id: 'kyc_pack', cost: 150, heat: 35, level: 'apt' },
            { id: 'otp_bot', cost: 10, heat: 60, level: 'intermediate', perUse: true },
            { id: 'method_pdf', cost: 40, heat: 0, level: 'script_kiddie' },
        ];
        
        // Filter items based on selected scheme - show required, requiredOneOf, and recommended
        const relevantItemIds = schemeConfig 
            ? [
                ...schemeConfig.required, 
                ...(schemeConfig.requiredOneOf || []),
                ...schemeConfig.recommended
              ]
            : allItems.map(i => i.id); // Show all if no scheme selected
        
        const items = allItems.filter(item => relevantItemIds.includes(item.id));
        
        const levelOrder = ['script_kiddie', 'intermediate', 'apt'];
        const playerLevelIdx = levelOrder.indexOf(level);
        
        // Show scheme info and crypto balance at top
        const schemeInfo = schemeConfig ? `
            <div class="col-span-full bg-${schemeConfig.color}/10 border border-${schemeConfig.color}/30 p-3 rounded mb-2">
                <div class="flex justify-between items-center">
                    <div>
                        <span class="font-bold text-${schemeConfig.color}">${schemeConfig.name}</span>
                        <span class="text-xs text-terminal-dim ml-2">${schemeConfig.description}</span>
                    </div>
                    <span class="font-bold text-terminal-accent">${cryptoBalance} ${cryptoType.toUpperCase()}</span>
                </div>
                <div class="text-xs text-terminal-dim mt-2">
                    Required items shown below. Buy what you need to execute your scheme.
                </div>
            </div>
        ` : `
            <div class="col-span-full bg-terminal-dim/20 p-3 rounded mb-2 flex justify-between items-center">
                <span class="text-sm">Your ${cryptoType.toUpperCase()} Balance:</span>
                <span class="font-bold text-terminal-accent">${cryptoBalance} ${cryptoType.toUpperCase()}</span>
            </div>
        `;
        
        container.innerHTML = schemeInfo + items.map(item => {
            const itemLevelIdx = levelOrder.indexOf(item.level);
            const locked = itemLevelIdx > playerLevelIdx;
            const cantAfford = cryptoBalance < item.cost;
            const alreadyOwned = GameState.get('inventory').some(i => i.id === item.id);
            const itemT = t[item.id] || { name: item.id, desc: '' };
            const isRequired = schemeConfig?.required.includes(item.id);
            const isRequiredOneOf = schemeConfig?.requiredOneOf?.includes(item.id);
            const isRecommended = schemeConfig?.recommended.includes(item.id);
            
            // Check if any "one of" item is already owned
            const ownedIds = GameState.get('inventory').map(i => i.id);
            const hasOneOfAlready = schemeConfig?.requiredOneOf?.some(id => ownedIds.includes(id));
            
            let heatClass = 'low';
            if (item.heat >= 60) heatClass = 'critical';
            else if (item.heat >= 40) heatClass = 'high';
            else if (item.heat >= 20) heatClass = 'medium';
            
            const disabled = locked || cantAfford || alreadyOwned;
            
            // Badge logic: Required > Pick One (unsatisfied) > Pick One (satisfied) > Recommended
            let badgeHtml = '';
            if (isRequired) {
                badgeHtml = `<span class="text-xs px-2 py-0.5 bg-terminal-danger/20 text-terminal-danger rounded">REQUIRED</span>`;
            } else if (isRequiredOneOf && !hasOneOfAlready) {
                badgeHtml = `<span class="text-xs px-2 py-0.5 bg-terminal-warning/20 text-terminal-warning rounded">PICK ONE</span>`;
            } else if (isRequiredOneOf && hasOneOfAlready) {
                badgeHtml = `<span class="text-xs px-2 py-0.5 bg-terminal-dim/30 text-terminal-dim rounded">OPTIONAL</span>`;
            } else if (isRecommended) {
                badgeHtml = `<span class="text-xs px-2 py-0.5 bg-terminal-accent/20 text-terminal-accent rounded">RECOMMENDED</span>`;
            }
            
            // Highlight items that still need to be purchased
            const needsHighlight = (isRequired && !alreadyOwned) || (isRequiredOneOf && !hasOneOfAlready && !alreadyOwned);
            const highlightClass = needsHighlight ? 'border-terminal-warning/50' : '';
            
            return `
                <div class="marketplace-item ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${highlightClass}" 
                     ${disabled ? '' : `onclick="ReconPhase.purchaseItem('${item.id}', ${item.cost}, ${item.heat})"`}>
                    <div class="flex justify-between items-start mb-2">
                        <span class="font-bold text-sm">${itemT.name}</span>
                        ${badgeHtml}
                    </div>
                    <p class="text-xs text-terminal-dim mb-3">${itemT.desc}</p>
                    <div class="flex justify-between items-center gap-2">
                        <div class="flex items-center gap-2">
                            <span class="text-terminal-accent font-bold">${item.cost} ${cryptoType.toUpperCase()}</span>
                            <span class="heat-indicator ${heatClass} text-xs">+${item.heat}% risk</span>
                        </div>
                        ${locked ? `<span class="text-xs text-terminal-dim">🔒 L${itemLevelIdx + 1}</span>` : ''}
                        ${alreadyOwned ? `<span class="text-xs text-green-400">✓ Owned</span>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    },
    
    purchaseItem(itemId, cost, heat) {
        console.log('purchaseItem called:', itemId, cost, heat);
        
        const currentCrypto = GameState.state.cryptoBalance || 0;
        console.log('Current crypto:', currentCrypto);
        
        if (currentCrypto < cost) {
            this.showMessage(`Not enough crypto! You have ${currentCrypto}`, 'error');
            return;
        }
        
        // Deduct crypto
        GameState.state.cryptoBalance = currentCrypto - cost;
        
        // Add to inventory
        const t = window.TRANSLATIONS?.items || {};
        const itemT = t[itemId] || { name: itemId };
        GameState.state.inventory = GameState.state.inventory || [];
        GameState.state.inventory.push({ id: itemId, cost, heat, name: itemT.name });
        
        // Add heat
        GameState.state.heat = Math.min(100, (GameState.state.heat || 0) + heat);
        
        // Save and update UI
        GameState.save();
        GameState.updateUI();
        
        console.log('After purchase - Crypto:', GameState.state.cryptoBalance, 'Inventory:', GameState.state.inventory.length);
        
        // Show inline message (no popup!)
        this.showMessage(`Purchased ${itemT.name}. Heat: +${heat}%`, 'success');
        
        // Check for bust after purchase
        if (GameState.state.heat >= 100) {
            setTimeout(() => GameEngine.getBusted('marketplace_activity_flagged'), 1000);
            return;
        }
        
        // Re-render marketplace to update owned status
        this.renderMarketplace();
        
        this.checkCanAdvance();
    },
    
    checkCanAdvance() {
        const hasTor = GameState.get('hasTorConnection');
        const inventory = GameState.get('inventory') || [];
        const selectedScheme = GameState.get('selectedScheme');
        const schemeConfig = this.schemeItems[selectedScheme];
        
        // Check if all required items are purchased
        let hasAllRequired = true;
        let missingItems = [];
        
        if (schemeConfig) {
            const ownedIds = inventory.map(i => i.id);
            
            // Check required items (must have ALL)
            const missingRequired = schemeConfig.required.filter(reqId => !ownedIds.includes(reqId));
            if (missingRequired.length > 0) {
                hasAllRequired = false;
                missingItems = missingRequired;
            }
            
            // Check requiredOneOf (must have AT LEAST ONE)
            if (schemeConfig.requiredOneOf && schemeConfig.requiredOneOf.length > 0) {
                const hasOneOf = schemeConfig.requiredOneOf.some(reqId => ownedIds.includes(reqId));
                if (!hasOneOf) {
                    hasAllRequired = false;
                    missingItems = [...missingItems, ...schemeConfig.requiredOneOf];
                }
            }
        } else {
            // No scheme = just need any item
            hasAllRequired = inventory.length > 0;
        }
        
        const btn = document.getElementById('recon-advance-btn');
        if (btn) {
            btn.disabled = !(hasTor && hasAllRequired);
            
            // Update button text to show what's missing
            if (!hasAllRequired && schemeConfig) {
                const t = window.TRANSLATIONS?.items || {};
                
                // For "one of" requirements, show "X or Y"
                if (schemeConfig.requiredOneOf && schemeConfig.requiredOneOf.length > 0) {
                    const ownedIds = inventory.map(i => i.id);
                    const hasOneOf = schemeConfig.requiredOneOf.some(reqId => ownedIds.includes(reqId));
                    if (!hasOneOf) {
                        const oneOfNames = schemeConfig.requiredOneOf.map(id => t[id]?.name || id).join(' or ');
                        btn.textContent = `Need: ${oneOfNames}`;
                    } else {
                        // Has one of, but missing other required items
                        const missingNames = missingItems.map(id => t[id]?.name || id).join(', ');
                        btn.textContent = `Missing: ${missingNames}`;
                    }
                } else {
                    const missingNames = missingItems.map(id => t[id]?.name || id).join(', ');
                    btn.textContent = `Missing: ${missingNames}`;
                }
            } else {
                btn.textContent = window.TRANSLATIONS?.buttons?.next || 'Next Phase';
                btn.textContent += ' →';
            }
        }
    }
};


window.TorCircuit = TorCircuit;
window.ReconPhase = ReconPhase;
