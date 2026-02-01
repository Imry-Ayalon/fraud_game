/**
 * Theme Manager for Red Team: Financial Defense
 * Handles theme selection, persistence, and application
 */

const ThemeManager = {
    // Available themes
    themes: {
        hacker: {
            name: 'Hacker Mode',
            icon: '💻',
            class: 'hacker'
        },
        kpop: {
            name: 'K-Pop Idol',
            icon: '🎤',
            class: 'kpop'
        },
        corporate: {
            name: 'Corporate Pro',
            icon: '📊',
            class: 'corporate'
        }
    },
    
    // Currently selected theme (not confirmed)
    selectedTheme: null,
    
    // Applied theme (confirmed and saved)
    currentTheme: 'hacker',
    
    // Callback after confirmation
    onConfirm: null,
    
    /**
     * Initialize theme manager
     */
    init() {
        // Load saved theme from localStorage
        const savedTheme = localStorage.getItem('gameTheme');
        const hasSeenThemePicker = localStorage.getItem('hasSeenThemePicker');
        
        if (savedTheme && this.themes[savedTheme]) {
            this.currentTheme = savedTheme;
            this.applyTheme(savedTheme);
            
            // If user has already picked a theme, skip the selector
            if (hasSeenThemePicker) {
                this.hideThemeSelector();
            }
        }
        
        // Pre-select current theme in selector
        if (this.currentTheme) {
            this.selectTheme(this.currentTheme, false);
        }
    },
    
    /**
     * Select a theme (preview, not yet confirmed)
     */
    selectTheme(themeName, playSound = true) {
        if (!this.themes[themeName]) {
            console.error('Unknown theme:', themeName);
            return;
        }
        
        this.selectedTheme = themeName;
        
        // Update UI - remove selected from all, add to chosen
        document.querySelectorAll('.theme-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        const selectedCard = document.querySelector(`[data-theme-option="${themeName}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
        }
        
        // Enable confirm button
        const confirmBtn = document.getElementById('theme-confirm-btn');
        if (confirmBtn) {
            confirmBtn.disabled = false;
        }
        
        // Preview the theme
        this.applyTheme(themeName);
        
        // Play selection sound effect (optional)
        if (playSound) {
            this.playSelectSound(themeName);
        }
    },
    
    /**
     * Confirm selected theme and proceed to game
     */
    confirmTheme() {
        if (!this.selectedTheme) {
            // Auto-select hacker if nothing selected
            this.selectedTheme = 'hacker';
        }
        
        // Save to localStorage
        this.currentTheme = this.selectedTheme;
        localStorage.setItem('gameTheme', this.currentTheme);
        localStorage.setItem('hasSeenThemePicker', 'true');
        
        // Apply final theme
        this.applyTheme(this.currentTheme);
        
        // Hide theme selector
        const themeSelector = document.getElementById('theme-selector-screen');
        if (themeSelector) {
            themeSelector.classList.add('hidden');
        }
        
        // Call callback if set (from GameEngine.startNewGame)
        const callback = this.onConfirm;
        this.onConfirm = null;  // Clear first to prevent double-call
        
        if (callback) {
            callback();
        } else {
            // Show welcome screen if no callback
            const welcomeScreen = document.getElementById('welcome-screen');
            if (welcomeScreen) {
                welcomeScreen.classList.remove('hidden');
            }
        }
    },
    
    /**
     * Apply a theme to the document
     */
    applyTheme(themeName) {
        const html = document.documentElement;
        
        // Set data-theme attribute
        html.setAttribute('data-theme', themeName);
        
        // Update body classes based on theme
        document.body.classList.remove('theme-hacker', 'theme-kpop', 'theme-corporate');
        document.body.classList.add(`theme-${themeName}`);
        
        // Update any theme-specific elements
        this.updateThemeElements(themeName);
    },
    
    /**
     * Update theme-specific UI elements
     */
    updateThemeElements(themeName) {
        // Update header style based on theme
        const header = document.querySelector('header');
        if (header) {
            if (themeName === 'corporate') {
                header.classList.remove('border-terminal-dim/30');
                header.classList.add('border-gray-200', 'bg-white', 'shadow-sm');
            } else {
                header.classList.remove('border-gray-200', 'bg-white', 'shadow-sm');
                header.classList.add('border-terminal-dim/30');
            }
        }
        
        // Update scanlines visibility
        const scanlines = document.querySelector('.scanlines');
        if (scanlines) {
            if (themeName === 'corporate') {
                scanlines.style.display = 'none';
            } else {
                scanlines.style.display = 'block';
            }
        }
    },
    
    /**
     * Hide theme selector and show game
     */
    hideThemeSelector() {
        const themeSelector = document.getElementById('theme-selector-screen');
        const welcomeScreen = document.getElementById('welcome-screen');
        
        if (themeSelector) {
            themeSelector.classList.add('hidden');
        }
        
        if (welcomeScreen) {
            welcomeScreen.classList.remove('hidden');
        }
    },
    
    /**
     * Show theme selector (for settings/change theme)
     */
    showThemeSelector() {
        // Hide ALL other screens first
        const screensToHide = [
            'welcome-screen',
            'phase-recon',
            'phase-testing',
            'phase-evasion',
            'phase-laundering',
            'busted-screen'
        ];
        
        screensToHide.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });
        
        // Show theme selector
        const themeSelector = document.getElementById('theme-selector-screen');
        if (themeSelector) {
            themeSelector.classList.remove('hidden');
        }
        
        // Pre-select current theme
        this.selectTheme(this.currentTheme, false);
    },
    
    /**
     * Play theme selection sound
     */
    playSelectSound(themeName) {
        // Create a simple click/blip sound using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Different sounds for different themes
            switch (themeName) {
                case 'hacker':
                    oscillator.type = 'square';
                    oscillator.frequency.value = 800;
                    break;
                case 'kpop':
                    oscillator.type = 'sine';
                    oscillator.frequency.value = 1200;
                    break;
                case 'corporate':
                    oscillator.type = 'triangle';
                    oscillator.frequency.value = 600;
                    break;
            }
            
            gainNode.gain.value = 0.1;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            // Audio not supported or blocked
        }
    },
    
    /**
     * Play confirmation effect
     */
    playConfirmEffect() {
        const themeSelector = document.getElementById('theme-selector-screen');
        if (themeSelector) {
            // Add flash effect
            themeSelector.style.transition = 'opacity 0.3s ease-out';
            themeSelector.style.opacity = '0';
            
            setTimeout(() => {
                themeSelector.classList.add('hidden');
                themeSelector.style.opacity = '1';
            }, 300);
        }
    },
    
    /**
     * Get current theme name
     */
    getCurrentTheme() {
        return this.currentTheme;
    },
    
    /**
     * Get theme config
     */
    getThemeConfig(themeName) {
        return this.themes[themeName || this.currentTheme];
    }
};

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeManager;
}
