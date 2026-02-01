"""
Game Engine - State Machine and Core Game Logic
"""
from enum import Enum
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from datetime import datetime
import random

from app.config import GamePhase, PlayerLevel, CryptoType, settings


class GameState(BaseModel):
    """Complete game state - stored client-side"""
    # Core state
    phase: GamePhase = GamePhase.IDLE
    level: PlayerLevel = PlayerLevel.SCRIPT_KIDDIE
    
    # Economics
    credits: int = Field(default_factory=lambda: settings.starting_credits)
    crypto_balance: float = 0.0
    crypto_type: Optional[CryptoType] = None
    
    # Heat/Risk scores
    heat: int = 0
    global_heat: int = 0
    velocity_score: int = 0
    geo_score: int = 0
    device_score: int = 0
    behavior_score: int = 0
    
    # Inventory
    inventory: List[Dict[str, Any]] = Field(default_factory=list)
    
    # Dark Web Access state
    has_pgp_key: bool = False
    pgp_public_key: Optional[str] = None
    has_tor_connection: bool = False
    patience: int = 100
    
    # Evasion state
    proxy_type: Optional[str] = None
    proxy_cost: int = 0
    fingerprint_config: Dict[str, Any] = Field(default_factory=dict)
    session_cookies: bool = False
    cookie_ttl: int = 0
    
    # Progress tracking
    rounds_played: int = 0
    rounds_won: int = 0
    total_earnings: int = 0
    total_losses: int = 0
    
    # Session info
    language: str = "en"
    started_at: Optional[str] = None
    last_action_at: Optional[str] = None


class GameEngine:
    """
    Core game engine implementing the state machine
    
    State Flow:
    IDLE -> RECONNAISSANCE -> TESTING -> EVASION -> LAUNDERING -> (VICTORY/BUSTED/loop)
    """
    
    PHASE_ORDER = [
        GamePhase.IDLE,
        GamePhase.RECONNAISSANCE,
        GamePhase.TESTING,
        GamePhase.EVASION,
        GamePhase.LAUNDERING,
    ]
    
    def __init__(self, state: Optional[GameState] = None):
        self.state = state or GameState()
    
    def new_game(self, language: str = "en") -> GameState:
        """Initialize a fresh game state"""
        self.state = GameState(
            language=language,
            started_at=datetime.utcnow().isoformat(),
        )
        return self.state
    
    def start_round(self) -> Dict[str, Any]:
        """Begin a new round - enter reconnaissance phase"""
        if self.state.phase != GamePhase.IDLE:
            return {"error": "Cannot start round - not in IDLE phase"}
        
        self.state.phase = GamePhase.RECONNAISSANCE
        self.state.last_action_at = datetime.utcnow().isoformat()
        
        # Reset per-round scores (but keep global heat)
        self.state.velocity_score = 0
        self.state.geo_score = 0
        self.state.device_score = 0
        self.state.behavior_score = 0
        self.state.heat = 0
        
        # Reset evasion state
        self.state.proxy_type = None
        self.state.fingerprint_config = {}
        self.state.session_cookies = False
        self.state.cookie_ttl = 0
        
        return {
            "success": True,
            "phase": self.state.phase,
            "message": "round_started"
        }
    
    def advance_phase(self) -> Dict[str, Any]:
        """Move to the next phase in the fraud lifecycle"""
        current_idx = self.PHASE_ORDER.index(self.state.phase)
        
        if current_idx >= len(self.PHASE_ORDER) - 1:
            # At laundering - need to complete round
            return {"error": "At final phase - must complete or abort"}
        
        # Check if ready to advance
        ready, reason = self._check_phase_requirements()
        if not ready:
            return {"error": reason, "can_advance": False}
        
        # Advance
        self.state.phase = self.PHASE_ORDER[current_idx + 1]
        self.state.last_action_at = datetime.utcnow().isoformat()
        
        return {
            "success": True,
            "phase": self.state.phase,
            "message": f"advanced_to_{self.state.phase.value}"
        }
    
    def _check_phase_requirements(self) -> tuple[bool, str]:
        """Check if player meets requirements to advance"""
        phase = self.state.phase
        
        if phase == GamePhase.RECONNAISSANCE:
            # Must have Tor connection and at least one item
            if not self.state.has_tor_connection:
                return False, "Must establish Tor connection first"
            if not self.state.inventory:
                return False, "Must acquire at least one item from marketplace"
        
        elif phase == GamePhase.TESTING:
            # Must have validated at least one credential
            pass  # Validation happens within phase
        
        elif phase == GamePhase.EVASION:
            # Must have configured fingerprint
            if not self.state.fingerprint_config:
                return False, "Must configure device fingerprint"
        
        return True, ""
    
    def complete_round(self, earnings: int) -> Dict[str, Any]:
        """Complete a successful round"""
        self.state.rounds_played += 1
        self.state.rounds_won += 1
        self.state.total_earnings += earnings
        self.state.credits += earnings
        self.state.phase = GamePhase.IDLE
        
        # Check for level up
        level_result = self._check_level_up()
        
        return {
            "success": True,
            "earnings": earnings,
            "total_credits": self.state.credits,
            "level_up": level_result,
            "message": "round_complete"
        }
    
    def get_busted(self, reason: str) -> Dict[str, Any]:
        """Handle getting caught"""
        self.state.phase = GamePhase.BUSTED
        self.state.rounds_played += 1
        
        # Calculate penalty (lose 50% of credits, minimum 100)
        penalty = max(100, int(self.state.credits * 0.5))
        self.state.credits = max(0, self.state.credits - penalty)
        self.state.total_losses += penalty
        
        # Add to global heat (persistent)
        self.state.global_heat += 10
        
        return {
            "busted": True,
            "reason": reason,
            "penalty": penalty,
            "remaining_credits": self.state.credits,
            "global_heat": self.state.global_heat,
            "message": "busted"
        }
    
    def abort_round(self) -> Dict[str, Any]:
        """Abort current round (sunk cost decision)"""
        # Calculate losses (investments made this round)
        investment = self.state.proxy_cost
        for item in self.state.inventory:
            investment += item.get("cost", 0)
        
        self.state.total_losses += investment
        self.state.inventory = []
        self.state.phase = GamePhase.IDLE
        
        return {
            "aborted": True,
            "investment_lost": investment,
            "credits_remaining": self.state.credits,
            "message": "round_aborted"
        }
    
    def check_raid(self) -> Dict[str, Any]:
        """Check for Dawn Raid based on global heat"""
        if self.state.global_heat <= settings.raid_threshold:
            return {"raid": False}
        
        # Calculate probability
        excess = self.state.global_heat - settings.raid_threshold
        probability = settings.raid_base_probability + (excess * 0.01)
        probability = min(0.5, probability)  # Cap at 50%
        
        if random.random() < probability:
            # RAID! Game Over
            self.state.phase = GamePhase.BUSTED
            return {
                "raid": True,
                "game_over": True,
                "probability": probability,
                "global_heat": self.state.global_heat,
                "message": "dawn_raid"
            }
        
        return {
            "raid": False,
            "probability": probability,
            "message": "raid_avoided"
        }
    
    def _check_level_up(self) -> Optional[Dict[str, Any]]:
        """Check and apply level progression"""
        thresholds = {
            PlayerLevel.INTERMEDIATE: 1000,
            PlayerLevel.APT: 5000,
        }
        
        for level, threshold in thresholds.items():
            if self.state.total_earnings >= threshold and self.state.level.value < level.value:
                old_level = self.state.level
                self.state.level = level
                return {
                    "leveled_up": True,
                    "from": old_level,
                    "to": level,
                    "threshold": threshold
                }
        
        return None
    
    def add_heat(self, amount: int, source: str) -> Dict[str, Any]:
        """Add heat from an action"""
        self.state.heat = min(100, self.state.heat + amount)
        
        # Check if busted
        if self.state.heat >= settings.heat_max:
            return self.get_busted(f"heat_exceeded_{source}")
        
        return {
            "heat_added": amount,
            "current_heat": self.state.heat,
            "source": source,
            "warning": self.state.heat >= settings.heat_warning,
            "critical": self.state.heat >= settings.heat_critical
        }
    
    def decay_heat(self, seconds: float) -> int:
        """Apply heat decay over time"""
        decay = int(seconds * settings.heat_decay_rate)
        self.state.heat = max(0, self.state.heat - decay)
        return self.state.heat
    
    def to_dict(self) -> Dict[str, Any]:
        """Export state as dictionary for client storage"""
        return self.state.model_dump()
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "GameEngine":
        """Create engine from saved state"""
        state = GameState(**data)
        return cls(state)
