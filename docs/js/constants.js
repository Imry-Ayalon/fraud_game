/**
 * Red Team: Financial Defense - Game Constants
 * Centralized configuration for all game values
 */

const GAME_CONFIG = {
    // Starting values
    INITIAL: {
        DOLLARS: 500,
        CRYPTO: 0,
        HEAT: 0,
        LEVEL: 'script_kiddie'
    },
    
    // Level thresholds (total earnings to reach level)
    LEVELS: {
        script_kiddie: { threshold: 0, multiplier: 1.0, display: 'L1' },
        intermediate: { threshold: 1000, multiplier: 1.5, display: 'L2' },
        apt: { threshold: 5000, multiplier: 2.5, display: 'L3' }
    },
    
    LEVEL_ORDER: ['script_kiddie', 'intermediate', 'apt'],
    
    // Heat thresholds
    HEAT: {
        MAX: 100,
        BUST_THRESHOLD: 100,
        WARNING_THRESHOLD: 85,
        BTC_EXCHANGE: 15,
        CARD_TEST_APPROVE: 5,
        CARD_TEST_SOFT_DECLINE: 15,
        CARD_TEST_HARD_DECLINE: 35,
        CHECKOUT_DECLINED: 30,
        RESIDENTIAL_PROXY: 40
    },
    
    // Proxy configuration
    // Datacenter: expensive commercial server IPs, low detection risk
    // Residential: cheap home IPs, high detection risk
    PROXY: {
        datacenter: { cost: 200, heat: 0, riskMod: 0.8 },
        residential: { cost: 10, heat: 40, riskMod: 1.3 }
    },
    
    // Fingerprint strategies
    FINGERPRINT: {
        match_victim: { cost: 50, riskMod: 0.6 },
        common: { cost: 20, riskMod: 1.0 },
        rotating: { cost: 100, riskMod: 0.7 },
        victim_fp: { cost: 60, riskMod: 0.85 },  // Carding + Fullz only: halfway between common & rotating
        unique_generator: { cost: 5, riskMod: 0.9 },
        persistent: { cost: 150, riskMod: 0.8 }
    },
    
    // Marketplace items with expiration (rounds until expired) and success rates
    ITEMS: {
        dump_list: { 
            cost: 10, heat: 90, level: 'script_kiddie', 
            expiresIn: 2, successRate: 0.3,
            desc: 'Public breach data - often already flagged'
        },
        fullz_packet: { 
            cost: 50, heat: 40, level: 'script_kiddie', 
            expiresIn: 4, successRate: 0.7,
            desc: 'Full identity - higher success rate'
        },
        cc_cvv: { 
            cost: 30, heat: 25, level: 'script_kiddie', 
            expiresIn: 3, successRate: 0.5,
            desc: 'Card + CVV - moderate success rate'
        },
        stealer_logs: { 
            cost: 200, heat: 10, level: 'intermediate', 
            expiresIn: 5, successRate: 0.85,
            desc: 'Session cookies - bypasses 2FA'
        },
        rdp_access: { 
            cost: 80, heat: 15, level: 'intermediate', 
            expiresIn: 4, successRate: 0.75,
            desc: 'Remote desktop - clean IP'
        },
        kyc_pack: { 
            cost: 150, heat: 35, level: 'apt', 
            expiresIn: 6, successRate: 0.9,
            desc: 'ID + selfie - unlocks frozen accounts'
        },
        otp_bot: { 
            cost: 10, heat: 60, level: 'intermediate', 
            perUse: true, expiresIn: 2, successRate: 0.6,
            desc: 'Automated 2FA bypass - high risk'
        },
        method_pdf: { 
            cost: 40, heat: 0, level: 'script_kiddie', 
            expiresIn: 10, successRate: 1.0,
            desc: 'Guide document - never expires quickly'
        },
        store_guide: { 
            cost: 30, heat: 30, level: 'script_kiddie', 
            expiresIn: 10, successRate: 0.7,
            desc: 'DIY fake store guide - cheap but leaves traces'
        },
        store_template: { 
            cost: 120, heat: 5, level: 'script_kiddie', 
            expiresIn: 8, successRate: 0.9,
            desc: 'Pre-built professional storefront - expensive but clean'
        }
    },
    
    // Scheme configurations
    SCHEMES: {
        ato: {
            icon: '🔓',
            color: 'terminal-warning',
            required: ['stealer_logs'],
            requiredOneOf: [],
            recommended: ['rdp_access', 'otp_bot'],
            minLevel: 'intermediate',
            fingerprintType: 'match',
            riskMod: 1.0
        },
        carding: {
            icon: '💳',
            color: 'terminal-danger',
            required: [],
            requiredOneOf: ['cc_cvv', 'fullz_packet'],
            recommended: [],
            minLevel: 'script_kiddie',
            fingerprintType: 'blend',
            riskMod: 1.5
        },
        refund: {
            icon: '📦',
            color: 'terminal-accent',
            required: [],
            requiredOneOf: ['cc_cvv', 'fullz_packet'],
            recommended: ['method_pdf'],
            minLevel: 'script_kiddie',
            fingerprintType: 'blend',
            riskMod: 0.7
        },
        fake_store: {
            icon: '🏪',
            color: 'terminal-text',
            required: ['cc_cvv'],
            requiredOneOf: ['store_guide', 'store_template'],
            recommended: [],
            minLevel: 'script_kiddie',
            fingerprintType: 'blend',
            riskMod: 1.0
        },
        promo: {
            icon: '🎁',
            color: 'green-400',
            required: ['otp_bot'],
            requiredOneOf: [],
            recommended: [],
            minLevel: 'intermediate',
            fingerprintType: 'unique',
            riskMod: 0.5
        },
        synthetic: {
            icon: '🧬',
            color: 'purple-400',
            required: ['kyc_pack', 'fullz_packet'],
            requiredOneOf: [],
            recommended: [],
            minLevel: 'apt',
            fingerprintType: 'consistent',
            riskMod: 0.3
        }
    },
    
    // Card testing probabilities
    CARD_TEST: {
        APPROVE_THRESHOLD: 0.60,
        SOFT_DECLINE_THRESHOLD: 0.82,
        MAX_CONSECUTIVE_DECLINES: 3,
        BUCKET_FILL_PER_TEST: 1
    },
    
    // Leaky bucket config
    LEAKY_BUCKET: {
        CAPACITY: 10,
        DRAIN_RATE: 0.1,  // Per 100ms
        DRAIN_INTERVAL: 100
    },
    
    // Cash out risk calculation
    CASHOUT: {
        AMOUNTS: [25, 50, 100, 250, 500, 1000],
        RISK_BY_AMOUNT: {
            25: 0,
            50: 8,
            100: 18,
            250: 35,
            500: 55,
            1000: 80
        },
        MANUAL_REVIEW_DETECTION_CHANCE: 0.4,
        MAX_RISK: 95,
        CARD_SWITCH_HEAT_REDUCTION: 10  // Heat reduced when switching to a fresh card
    },
    
    // Bust penalties
    BUST: {
        PENALTY_PERCENT: 0.5,
        MIN_PENALTY: 50
    },
    
    // XMR exchange fee
    CRYPTO: {
        XMR_FEE: 0.1  // 10%
    },
    
    // Tor connection
    TOR: {
        MIN_LATENCY: 200,
        MAX_LATENCY: 700,
        NODES: ['guard', 'middle', 'exit']
    }
};

// Freeze to prevent accidental modification
Object.freeze(GAME_CONFIG);
Object.freeze(GAME_CONFIG.INITIAL);
Object.freeze(GAME_CONFIG.LEVELS);
Object.freeze(GAME_CONFIG.HEAT);
Object.freeze(GAME_CONFIG.PROXY);
Object.freeze(GAME_CONFIG.FINGERPRINT);
Object.freeze(GAME_CONFIG.ITEMS);
Object.freeze(GAME_CONFIG.SCHEMES);
Object.freeze(GAME_CONFIG.CARD_TEST);
Object.freeze(GAME_CONFIG.LEAKY_BUCKET);
Object.freeze(GAME_CONFIG.CASHOUT);
Object.freeze(GAME_CONFIG.BUST);
Object.freeze(GAME_CONFIG.CRYPTO);
Object.freeze(GAME_CONFIG.TOR);

window.GAME_CONFIG = GAME_CONFIG;
