"""
Risk/Heat Meter - The Algorithmic Antagonist

Implements the fraud detection scoring system:
Risk = w1*V + w2*G + w3*D + w4*B + w5*H_global

Where:
- V: Velocity Score (request frequency)
- G: Geolocation Score (IP/billing distance)
- D: Device Score (fingerprint consistency)
- B: Behavior Score (mouse/keyboard anomalies)
- H_global: Global Heat (persistent reputation damage)
"""
from typing import Dict, Any, Optional
from dataclasses import dataclass
from enum import Enum
import time

from app.config import settings


class SecurityLevel(str, Enum):
    """Target security level affects weight distribution"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


@dataclass
class HeatWeights:
    """Weights for different security levels"""
    velocity: float
    geolocation: float
    device: float
    behavior: float
    global_heat: float


# Weight configurations by security level
WEIGHT_CONFIGS = {
    SecurityLevel.LOW: HeatWeights(
        velocity=0.6,
        geolocation=0.1,
        device=0.1,
        behavior=0.1,
        global_heat=0.1
    ),
    SecurityLevel.MEDIUM: HeatWeights(
        velocity=0.3,
        geolocation=0.2,
        device=0.2,
        behavior=0.2,
        global_heat=0.1
    ),
    SecurityLevel.HIGH: HeatWeights(
        velocity=0.1,
        geolocation=0.2,
        device=0.3,
        behavior=0.3,
        global_heat=0.1
    ),
}


class HeatMeter:
    """
    The Risk/Heat Meter - core antagonist system
    
    Features:
    - Weighted scoring based on target security level
    - Decay over time (patience mechanic)
    - Persistence via Global Heat (blacklists)
    - Raid probability when global heat exceeds threshold
    """
    
    def __init__(
        self,
        security_level: SecurityLevel = SecurityLevel.LOW,
        global_heat: int = 0
    ):
        self.security_level = security_level
        self.weights = WEIGHT_CONFIGS[security_level]
        
        # Component scores (0-100 each)
        self.velocity_score = 0
        self.geo_score = 0
        self.device_score = 0
        self.behavior_score = 0
        self.global_heat = global_heat
        
        # Calculated total
        self._current_heat = 0
        
        # Decay tracking
        self._last_action_time = time.time()
    
    def set_security_level(self, level: SecurityLevel):
        """Change target security level (adjusts weights)"""
        self.security_level = level
        self.weights = WEIGHT_CONFIGS[level]
        self._recalculate()
    
    def add_velocity(self, amount: int, source: str = "") -> Dict[str, Any]:
        """Add velocity heat (from rapid requests)"""
        self.velocity_score = min(100, self.velocity_score + amount)
        return self._update_and_report("velocity", amount, source)
    
    def add_geo(self, amount: int, source: str = "") -> Dict[str, Any]:
        """Add geolocation heat (from IP/billing mismatch)"""
        self.geo_score = min(100, self.geo_score + amount)
        return self._update_and_report("geolocation", amount, source)
    
    def add_device(self, amount: int, source: str = "") -> Dict[str, Any]:
        """Add device heat (from fingerprint issues)"""
        self.device_score = min(100, self.device_score + amount)
        return self._update_and_report("device", amount, source)
    
    def add_behavior(self, amount: int, source: str = "") -> Dict[str, Any]:
        """Add behavior heat (from biometric anomalies)"""
        self.behavior_score = min(100, self.behavior_score + amount)
        return self._update_and_report("behavior", amount, source)
    
    def add_global(self, amount: int, source: str = "") -> Dict[str, Any]:
        """Add to persistent global heat"""
        self.global_heat = min(100, self.global_heat + amount)
        return self._update_and_report("global", amount, source)
    
    def _update_and_report(self, component: str, amount: int, source: str) -> Dict[str, Any]:
        """Recalculate and return status"""
        self._recalculate()
        self._last_action_time = time.time()
        
        return {
            "component": component,
            "amount_added": amount,
            "source": source,
            "current_heat": self._current_heat,
            "warning": self._current_heat >= settings.heat_warning,
            "critical": self._current_heat >= settings.heat_critical,
            "busted": self._current_heat >= settings.heat_max,
            "breakdown": self.get_breakdown()
        }
    
    def _recalculate(self):
        """Recalculate total heat using weighted formula"""
        w = self.weights
        self._current_heat = int(
            w.velocity * self.velocity_score +
            w.geolocation * self.geo_score +
            w.device * self.device_score +
            w.behavior * self.behavior_score +
            w.global_heat * self.global_heat
        )
        self._current_heat = min(100, self._current_heat)
    
    def apply_decay(self) -> Dict[str, Any]:
        """Apply time-based decay to heat"""
        now = time.time()
        elapsed = now - self._last_action_time
        
        # Calculate decay (but not for global heat - that's persistent)
        decay_amount = int(elapsed * settings.heat_decay_rate)
        
        if decay_amount > 0:
            self.velocity_score = max(0, self.velocity_score - decay_amount)
            self.geo_score = max(0, self.geo_score - int(decay_amount * 0.5))
            self.device_score = max(0, self.device_score - int(decay_amount * 0.3))
            self.behavior_score = max(0, self.behavior_score - int(decay_amount * 0.3))
            
            self._recalculate()
            self._last_action_time = now
        
        return {
            "decay_applied": decay_amount,
            "elapsed_seconds": elapsed,
            "current_heat": self._current_heat,
            "message": "Heat decaying - patience is a virtue in fraud"
        }
    
    def get_breakdown(self) -> Dict[str, Any]:
        """Get detailed breakdown of heat components"""
        w = self.weights
        return {
            "velocity": {
                "score": self.velocity_score,
                "weight": w.velocity,
                "contribution": int(w.velocity * self.velocity_score)
            },
            "geolocation": {
                "score": self.geo_score,
                "weight": w.geolocation,
                "contribution": int(w.geolocation * self.geo_score)
            },
            "device": {
                "score": self.device_score,
                "weight": w.device,
                "contribution": int(w.device * self.device_score)
            },
            "behavior": {
                "score": self.behavior_score,
                "weight": w.behavior,
                "contribution": int(w.behavior * self.behavior_score)
            },
            "global_heat": {
                "score": self.global_heat,
                "weight": w.global_heat,
                "contribution": int(w.global_heat * self.global_heat),
                "persistent": True
            },
            "total": self._current_heat,
            "security_level": self.security_level.value
        }
    
    def get_status(self) -> Dict[str, Any]:
        """Get current heat status"""
        return {
            "current": self._current_heat,
            "max": settings.heat_max,
            "percentage": self._current_heat,
            "level": self._get_level_name(),
            "color": self._get_color(),
            "warning": self._current_heat >= settings.heat_warning,
            "critical": self._current_heat >= settings.heat_critical,
            "busted": self._current_heat >= settings.heat_max
        }
    
    def _get_level_name(self) -> str:
        """Get human-readable heat level"""
        if self._current_heat < 25:
            return "cold"
        elif self._current_heat < 50:
            return "warm"
        elif self._current_heat < 75:
            return "hot"
        elif self._current_heat < 100:
            return "critical"
        else:
            return "busted"
    
    def _get_color(self) -> str:
        """Get color code for visualization"""
        if self._current_heat < 25:
            return "#22c55e"  # Green
        elif self._current_heat < 50:
            return "#eab308"  # Yellow
        elif self._current_heat < 75:
            return "#f97316"  # Orange
        elif self._current_heat < 100:
            return "#ef4444"  # Red
        else:
            return "#7f1d1d"  # Dark red
    
    def check_raid_probability(self) -> Dict[str, Any]:
        """Calculate Dawn Raid probability based on global heat"""
        if self.global_heat <= settings.raid_threshold:
            return {
                "probability": 0,
                "threshold": settings.raid_threshold,
                "global_heat": self.global_heat,
                "safe": True
            }
        
        excess = self.global_heat - settings.raid_threshold
        probability = settings.raid_base_probability + (excess * 0.01)
        probability = min(0.5, probability)  # Cap at 50%
        
        return {
            "probability": round(probability * 100, 1),
            "threshold": settings.raid_threshold,
            "global_heat": self.global_heat,
            "excess": excess,
            "safe": False,
            "message": "Law enforcement attention increasing"
        }
    
    def reset_round(self):
        """Reset per-round scores (keep global heat)"""
        self.velocity_score = 0
        self.geo_score = 0
        self.device_score = 0
        self.behavior_score = 0
        self._recalculate()
        self._last_action_time = time.time()
    
    @property
    def current_heat(self) -> int:
        return self._current_heat
    
    def to_dict(self) -> Dict[str, Any]:
        """Export for client storage"""
        return {
            "security_level": self.security_level.value,
            "velocity_score": self.velocity_score,
            "geo_score": self.geo_score,
            "device_score": self.device_score,
            "behavior_score": self.behavior_score,
            "global_heat": self.global_heat,
            "current_heat": self._current_heat
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "HeatMeter":
        """Create from saved state"""
        meter = cls(
            security_level=SecurityLevel(data.get("security_level", "low")),
            global_heat=data.get("global_heat", 0)
        )
        meter.velocity_score = data.get("velocity_score", 0)
        meter.geo_score = data.get("geo_score", 0)
        meter.device_score = data.get("device_score", 0)
        meter.behavior_score = data.get("behavior_score", 0)
        meter._recalculate()
        return meter
