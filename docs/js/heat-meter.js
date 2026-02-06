/**
 * Heat Meter Visualization and Animation
 */

const HeatMeter = {
    containerId: 'heat-bar-fill',
    valueId: 'heat-value',
    
    colors: {
        cold: '#22c55e',     // Green
        warm: '#eab308',     // Yellow
        hot: '#f97316',      // Orange
        critical: '#ef4444', // Red
        busted: '#7f1d1d'    // Dark red
    },
    
    getColor(heat) {
        if (heat < 25) return this.colors.cold;
        if (heat < 50) return this.colors.warm;
        if (heat < 75) return this.colors.hot;
        if (heat < 100) return this.colors.critical;
        return this.colors.busted;
    },
    
    getLevel(heat) {
        if (heat < 25) return 'cold';
        if (heat < 50) return 'warm';
        if (heat < 75) return 'hot';
        if (heat < 100) return 'critical';
        return 'busted';
    },
    
    update(heat, animated = true) {
        const fillEl = document.getElementById(this.containerId);
        const valueEl = document.getElementById(this.valueId);
        
        if (fillEl) {
            // Set width
            if (animated) {
                fillEl.style.transition = 'width 0.5s ease-out';
            } else {
                fillEl.style.transition = 'none';
            }
            fillEl.style.width = `${heat}%`;
            
            // Set color gradient
            const color = this.getColor(heat);
            fillEl.style.background = `linear-gradient(90deg, ${this.colors.cold} 0%, ${color} 100%)`;
            
            // Add pulse effect at critical
            if (heat >= 85) {
                fillEl.classList.add('animate-pulse');
            } else {
                fillEl.classList.remove('animate-pulse');
            }
        }
        
        if (valueEl) {
            valueEl.textContent = `${Math.round(heat)}%`;
            
            // Color the value text
            const level = this.getLevel(heat);
            valueEl.className = 'text-sm font-bold w-12 text-end';
            
            if (level === 'critical' || level === 'busted') {
                valueEl.classList.add('text-red-500', 'animate-pulse');
            } else if (level === 'hot') {
                valueEl.classList.add('text-orange-500');
            } else if (level === 'warm') {
                valueEl.classList.add('text-yellow-500');
            } else {
                valueEl.classList.add('text-green-500');
            }
        }
    },
    
    // Animate a heat increase with visual feedback
    async addHeat(amount, duration = 500) {
        const currentHeat = GameState.get('heat');
        const targetHeat = Math.min(100, currentHeat + amount);
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(1, elapsed / duration);
            const easedProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
            
            const currentValue = currentHeat + (targetHeat - currentHeat) * easedProgress;
            this.update(currentValue, false);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Final update
                GameState.set('heat', targetHeat);
            }
        };
        
        requestAnimationFrame(animate);
        
        // Flash effect
        this.flash();
    },
    
    flash() {
        const fillEl = document.getElementById(this.containerId);
        if (fillEl) {
            fillEl.style.filter = 'brightness(1.5)';
            setTimeout(() => {
                fillEl.style.filter = 'brightness(1)';
            }, 200);
        }
    },
    
    // Render detailed breakdown
    renderBreakdown(containerId, breakdown) {
        const container = document.getElementById(containerId);
        if (!container || !breakdown) return;
        
        const t = window.TRANSLATIONS?.heat_meter || {};
        
        const components = [
            { key: 'velocity', label: t.velocity || 'Velocity', icon: '⚡' },
            { key: 'geolocation', label: t.geolocation || 'Geolocation', icon: '📍' },
            { key: 'device', label: t.device || 'Device', icon: '💻' },
            { key: 'behavior', label: t.behavior || 'Behavior', icon: '🖱️' },
            { key: 'global_heat', label: t.global || 'Global Heat', icon: '🌡️' },
        ];
        
        container.innerHTML = components.map(comp => {
            const data = breakdown[comp.key] || { score: 0, weight: 0, contribution: 0 };
            const barWidth = data.score;
            const color = this.getColor(data.score);
            
            return `
                <div class="mb-3">
                    <div class="flex justify-between text-xs mb-1">
                        <span>${comp.icon} ${comp.label}</span>
                        <span class="text-terminal-dim">
                            ${data.score} × ${(data.weight * 100).toFixed(0)}% = ${data.contribution}
                        </span>
                    </div>
                    <div class="h-2 bg-terminal-dim/20 rounded overflow-hidden">
                        <div 
                            class="h-full rounded transition-all duration-300"
                            style="width: ${barWidth}%; background: ${color};"
                        ></div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Total
        container.innerHTML += `
            <div class="border-t border-terminal-dim/30 pt-2 mt-2">
                <div class="flex justify-between font-bold">
                    <span>${t.title || 'Total Risk'}</span>
                    <span style="color: ${this.getColor(breakdown.total)}">${breakdown.total}%</span>
                </div>
            </div>
        `;
    }
};


window.HeatMeter = HeatMeter;
