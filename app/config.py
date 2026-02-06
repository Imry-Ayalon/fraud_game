"""
Pydantic Settings for Red Team: Financial Defense
"""
from pydantic_settings import BaseSettings
from pydantic import Field
from typing import Literal
from enum import Enum


class GamePhase(str, Enum):
    """Game phases in the fraud lifecycle"""
    IDLE = "idle"
    RECONNAISSANCE = "reconnaissance"
    TESTING = "testing"
    EVASION = "evasion"
    LAUNDERING = "laundering"
    BUSTED = "busted"
    VICTORY = "victory"


class PlayerLevel(str, Enum):
    """Progression levels"""
    SCRIPT_KIDDIE = "script_kiddie"  # Level 1
    INTERMEDIATE = "intermediate"     # Level 2
    APT = "apt"                       # Level 3 - Advanced Persistent Threat


class CryptoType(str, Enum):
    """Cryptocurrency options"""
    BTC = "btc"  # Bitcoin - traceable, +15 Heat
    XMR = "xmr"  # Monero - 10% fee, 0 Heat


class ProxyType(str, Enum):
    """Proxy infrastructure types"""
    DATACENTER = "datacenter"    # Expensive, low detection
    RESIDENTIAL = "residential"  # Cheap, high detection


class Settings(BaseSettings):
    """Application settings"""
    # App info
    app_name: str = "Red Team: Financial Defense"
    app_version: str = "1.0.0"
    debug: bool = False
    
    # Script versioning - increment to bust browser cache
    script_version: str = "26"
    
    # Server
    host: str = "0.0.0.0"
    port: int = 8000
    
    # Game defaults
    default_language: Literal["en", "he"] = "en"
    starting_credits: int = 500
    
    # Heat meter thresholds
    heat_warning: int = 50
    heat_critical: int = 85
    heat_max: int = 100
    
    # Decay rate (heat reduction per second of waiting)
    heat_decay_rate: float = 0.5
    
    # Raid probability threshold
    raid_threshold: int = 70
    raid_base_probability: float = 0.05  # 5% base chance when above threshold
    
    class Config:
        env_prefix = "FRAUD_GAME_"


class HeatWeights(BaseSettings):
    """Heat calculation weights by security level"""
    
    class LowSecurity:
        velocity: float = 0.6
        geolocation: float = 0.1
        device: float = 0.1
        behavior: float = 0.1
        global_heat: float = 0.1
    
    class MediumSecurity:
        velocity: float = 0.3
        geolocation: float = 0.2
        device: float = 0.2
        behavior: float = 0.2
        global_heat: float = 0.1
    
    class HighSecurity:
        velocity: float = 0.1
        geolocation: float = 0.2
        device: float = 0.3
        behavior: float = 0.3
        global_heat: float = 0.1


class MarketplaceItem(BaseSettings):
    """Base class for marketplace items"""
    id: str
    name_en: str
    name_he: str
    description_en: str
    description_he: str
    cost: int
    heat_percentage: int
    level_required: PlayerLevel = PlayerLevel.SCRIPT_KIDDIE
    per_use: bool = False  # True for items like OTP Bot


# Marketplace inventory configuration
MARKETPLACE_ITEMS = {
    "dump_list": {
        "id": "dump_list",
        "name_en": "Dump List",
        "name_he": "רשימת דליפות",
        "description_en": "Public Breach Data (Email:Pass). Already flagged by defenders.",
        "description_he": "נתוני דליפה ציבוריים (אימייל:סיסמה). כבר מסומנים על ידי מגינים.",
        "cost": 10,
        "heat_percentage": 90,
        "level_required": "script_kiddie",
    },
    "fullz_packet": {
        "id": "fullz_packet",
        "name_en": "Fullz Packet",
        "name_he": "חבילת זהות מלאה",
        "description_en": "Name + SSN + DOB + Mother's Maiden Name. Used for identity theft.",
        "description_he": "שם + מספר זהות + תאריך לידה + שם נעורים של האם. לגניבת זהות.",
        "cost": 50,
        "heat_percentage": 40,
        "level_required": "script_kiddie",
    },
    "cc_cvv": {
        "id": "cc_cvv",
        "name_en": "CC w/ CVV",
        "name_he": "כרטיס אשראי + CVV",
        "description_en": "Credit Card PAN + CVV. Heavily monitored by velocity algorithms.",
        "description_he": "מספר כרטיס אשראי + CVV. מנוטר בקפדנות על ידי אלגוריתמי מהירות.",
        "cost": 30,
        "heat_percentage": 25,
        "level_required": "script_kiddie",
    },
    "stealer_logs": {
        "id": "stealer_logs",
        "name_en": "Stealer Logs",
        "name_he": "לוגים גנובים",
        "description_en": "Session Cookies + Saved Passwords. Bypasses 2FA. Most valuable.",
        "description_he": "עוגיות סשן + סיסמאות שמורות. עוקף אימות דו-שלבי. הכי יקר.",
        "cost": 200,
        "heat_percentage": 10,
        "level_required": "intermediate",
    },
    "rdp_access": {
        "id": "rdp_access",
        "name_en": "RDP Access",
        "name_he": "גישת RDP",
        "description_en": "Remote Desktop to hacked corporate PC. Clean corporate IP address.",
        "description_he": "גישה מרחוק למחשב חברה פרוץ. כתובת IP ארגונית נקייה.",
        "cost": 80,
        "heat_percentage": 15,
        "level_required": "intermediate",
    },
    "kyc_pack": {
        "id": "kyc_pack",
        "name_en": "KYC Pack",
        "name_he": "חבילת KYC",
        "description_en": "Photo of ID + Selfie holding ID. Unlocks frozen accounts.",
        "description_he": "תמונת תעודה + סלפי עם תעודה. פותח חשבונות קפואים.",
        "cost": 150,
        "heat_percentage": 35,
        "level_required": "apt",
    },
    "otp_bot": {
        "id": "otp_bot",
        "name_en": "OTP Bot",
        "name_he": "בוט OTP",
        "description_en": "Automated call service to steal 2FA codes. Extreme risk.",
        "description_he": "שירות שיחות אוטומטי לגניבת קודי אימות. סיכון קיצוני.",
        "cost": 10,
        "heat_percentage": 60,
        "level_required": "intermediate",
        "per_use": True,
    },
    "method_pdf": {
        "id": "method_pdf",
        "name_en": "Method PDF",
        "name_he": "מדריך PDF",
        "description_en": "Guide: How to cash out. Old methods are patched, private ones work.",
        "description_he": "מדריך: איך להמיר לכסף. שיטות ישנות נחסמו, פרטיות עובדות.",
        "cost": 40,
        "heat_percentage": 0,  # Variable - determined by method quality
        "level_required": "script_kiddie",
    },
}


# Singleton settings instance
settings = Settings()
