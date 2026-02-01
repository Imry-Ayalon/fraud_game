"""
Progression System - Level scaling and target difficulty
"""
from typing import Dict, Any, List
from enum import Enum
from pydantic import BaseModel

from app.config import PlayerLevel, MARKETPLACE_ITEMS


class TargetSecurityLevel(str, Enum):
    """Security level of targets"""
    LOW = "low"        # Gaming forums, small stores
    MEDIUM = "medium"  # Mid-tier retailers
    HIGH = "high"      # Banks, major platforms


class Target(BaseModel):
    """Target configuration"""
    id: str
    name_en: str
    name_he: str
    security_level: TargetSecurityLevel
    min_player_level: PlayerLevel
    base_payout: int
    heat_weights: Dict[str, float]


# Target configurations by level
TARGETS = {
    # Level 1 (Script Kiddie) targets
    "gaming_forum": Target(
        id="gaming_forum",
        name_en="Gaming Forum",
        name_he="פורום גיימינג",
        security_level=TargetSecurityLevel.LOW,
        min_player_level=PlayerLevel.SCRIPT_KIDDIE,
        base_payout=100,
        heat_weights={
            "velocity": 0.6,
            "geolocation": 0.1,
            "device": 0.1,
            "behavior": 0.1,
            "global": 0.1
        }
    ),
    "small_store": Target(
        id="small_store",
        name_en="Small Online Store",
        name_he="חנות מקוונת קטנה",
        security_level=TargetSecurityLevel.LOW,
        min_player_level=PlayerLevel.SCRIPT_KIDDIE,
        base_payout=150,
        heat_weights={
            "velocity": 0.5,
            "geolocation": 0.15,
            "device": 0.15,
            "behavior": 0.1,
            "global": 0.1
        }
    ),
    
    # Level 2 (Intermediate) targets
    "midtier_retailer": Target(
        id="midtier_retailer",
        name_en="Mid-Tier Retailer",
        name_he="קמעונאי בינוני",
        security_level=TargetSecurityLevel.MEDIUM,
        min_player_level=PlayerLevel.INTERMEDIATE,
        base_payout=300,
        heat_weights={
            "velocity": 0.3,
            "geolocation": 0.2,
            "device": 0.2,
            "behavior": 0.2,
            "global": 0.1
        }
    ),
    "streaming_service": Target(
        id="streaming_service",
        name_en="Streaming Service",
        name_he="שירות סטרימינג",
        security_level=TargetSecurityLevel.MEDIUM,
        min_player_level=PlayerLevel.INTERMEDIATE,
        base_payout=250,
        heat_weights={
            "velocity": 0.25,
            "geolocation": 0.25,
            "device": 0.2,
            "behavior": 0.2,
            "global": 0.1
        }
    ),
    
    # Level 3 (APT) targets
    "major_bank": Target(
        id="major_bank",
        name_en="Major Bank",
        name_he="בנק מרכזי",
        security_level=TargetSecurityLevel.HIGH,
        min_player_level=PlayerLevel.APT,
        base_payout=1000,
        heat_weights={
            "velocity": 0.1,
            "geolocation": 0.2,
            "device": 0.3,
            "behavior": 0.3,
            "global": 0.1
        }
    ),
    "crypto_exchange": Target(
        id="crypto_exchange",
        name_en="Cryptocurrency Exchange",
        name_he="בורסת קריפטו",
        security_level=TargetSecurityLevel.HIGH,
        min_player_level=PlayerLevel.APT,
        base_payout=2000,
        heat_weights={
            "velocity": 0.1,
            "geolocation": 0.15,
            "device": 0.35,
            "behavior": 0.3,
            "global": 0.1
        }
    ),
}


class ProgressionSystem:
    """
    Manages player progression through levels:
    
    Level 1 (Script Kiddie): 0-999 earnings
    - Low security targets
    - Basic tools available
    - Forgiving heat mechanics
    
    Level 2 (Intermediate): 1000-4999 earnings  
    - Medium security targets
    - Residential proxies required
    - Velocity checks are stricter
    
    Level 3 (APT): 5000+ earnings
    - High security targets (banks)
    - Behavioral biometrics active
    - ML defense adapts to patterns
    """
    
    LEVEL_THRESHOLDS = {
        PlayerLevel.SCRIPT_KIDDIE: 0,
        PlayerLevel.INTERMEDIATE: 1000,
        PlayerLevel.APT: 5000,
    }
    
    LEVEL_NAMES = {
        PlayerLevel.SCRIPT_KIDDIE: {
            "en": "Script Kiddie",
            "he": "סקריפט קידי"
        },
        PlayerLevel.INTERMEDIATE: {
            "en": "Intermediate",
            "he": "בינוני"
        },
        PlayerLevel.APT: {
            "en": "Advanced Persistent Threat",
            "he": "איום מתמשך מתקדם"
        }
    }
    
    def __init__(self, current_level: PlayerLevel = PlayerLevel.SCRIPT_KIDDIE):
        self.current_level = current_level
    
    def check_level_up(self, total_earnings: int) -> Dict[str, Any]:
        """Check if player should level up based on earnings"""
        for level, threshold in sorted(
            self.LEVEL_THRESHOLDS.items(), 
            key=lambda x: x[1], 
            reverse=True
        ):
            if total_earnings >= threshold:
                if level != self.current_level:
                    old_level = self.current_level
                    self.current_level = level
                    return {
                        "leveled_up": True,
                        "from_level": old_level.value,
                        "to_level": level.value,
                        "threshold_reached": threshold,
                        "message": f"level_up_{level.value}"
                    }
                break
        
        return {"leveled_up": False, "current_level": self.current_level.value}
    
    def get_available_targets(self) -> List[Target]:
        """Get targets available at current level"""
        level_order = [PlayerLevel.SCRIPT_KIDDIE, PlayerLevel.INTERMEDIATE, PlayerLevel.APT]
        current_idx = level_order.index(self.current_level)
        
        available = []
        for target in TARGETS.values():
            target_idx = level_order.index(target.min_player_level)
            if target_idx <= current_idx:
                available.append(target)
        
        return available
    
    def get_available_items(self) -> Dict[str, Any]:
        """Get marketplace items available at current level"""
        level_order = [PlayerLevel.SCRIPT_KIDDIE, PlayerLevel.INTERMEDIATE, PlayerLevel.APT]
        current_idx = level_order.index(self.current_level)
        
        available = {}
        for item_id, item in MARKETPLACE_ITEMS.items():
            item_level = PlayerLevel(item["level_required"])
            item_idx = level_order.index(item_level)
            if item_idx <= current_idx:
                available[item_id] = item
        
        return available
    
    def get_level_info(self) -> Dict[str, Any]:
        """Get information about current level"""
        next_level = None
        next_threshold = None
        
        level_order = [PlayerLevel.SCRIPT_KIDDIE, PlayerLevel.INTERMEDIATE, PlayerLevel.APT]
        current_idx = level_order.index(self.current_level)
        
        if current_idx < len(level_order) - 1:
            next_level = level_order[current_idx + 1]
            next_threshold = self.LEVEL_THRESHOLDS[next_level]
        
        return {
            "current_level": self.current_level.value,
            "level_name": self.LEVEL_NAMES[self.current_level],
            "next_level": next_level.value if next_level else None,
            "next_threshold": next_threshold,
            "available_targets": len(self.get_available_targets()),
            "available_items": len(self.get_available_items()),
            "features": self._get_level_features()
        }
    
    def _get_level_features(self) -> Dict[str, Any]:
        """Get features unlocked at current level"""
        features = {
            PlayerLevel.SCRIPT_KIDDIE: {
                "en": [
                    "Basic marketplace access",
                    "Low security targets",
                    "Datacenter proxies"
                ],
                "he": [
                    "גישה בסיסית לשוק",
                    "יעדים באבטחה נמוכה",
                    "פרוקסי מרכז נתונים"
                ]
            },
            PlayerLevel.INTERMEDIATE: {
                "en": [
                    "Stealer Logs & RDP Access",
                    "Medium security targets",
                    "Residential proxies",
                    "OTP Bot access"
                ],
                "he": [
                    "לוגים גנובים וגישת RDP",
                    "יעדים באבטחה בינונית",
                    "פרוקסי ביתי",
                    "גישה לבוט OTP"
                ]
            },
            PlayerLevel.APT: {
                "en": [
                    "KYC Packs for frozen accounts",
                    "Bank & Exchange targets",
                    "Behavioral biometrics evasion",
                    "ML defense patterns"
                ],
                "he": [
                    "חבילות KYC לחשבונות קפואים",
                    "יעדים בנקאיים ובורסות",
                    "עקיפת ביומטריקה התנהגותית",
                    "דפוסי הגנת ML"
                ]
            }
        }
        
        return features.get(self.current_level, {})
    
    def get_difficulty_multiplier(self) -> float:
        """Get difficulty multiplier for current level"""
        multipliers = {
            PlayerLevel.SCRIPT_KIDDIE: 1.0,
            PlayerLevel.INTERMEDIATE: 1.5,
            PlayerLevel.APT: 2.5,
        }
        return multipliers.get(self.current_level, 1.0)
