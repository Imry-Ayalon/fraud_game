"""
Game State Router - Handles core game state operations
"""
from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from typing import Optional
from app.config import settings, GamePhase, PlayerLevel, CryptoType

router = APIRouter()


class GameState(BaseModel):
    """Current game state model"""
    phase: GamePhase = GamePhase.IDLE
    level: PlayerLevel = PlayerLevel.SCRIPT_KIDDIE
    credits: int = settings.starting_credits
    crypto_balance: float = 0.0
    crypto_type: Optional[CryptoType] = None
    heat: int = 0
    global_heat: int = 0
    velocity_score: int = 0
    geo_score: int = 0
    device_score: int = 0
    behavior_score: int = 0
    inventory: list = []
    has_pgp_key: bool = False
    has_tor_connection: bool = False
    patience: int = 100
    rounds_played: int = 0
    total_earnings: int = 0


class NewGameRequest(BaseModel):
    """Request to start a new game"""
    language: str = "en"


class ActionRequest(BaseModel):
    """Generic action request"""
    action: str
    data: Optional[dict] = None


@router.post("/new")
async def new_game(request: NewGameRequest):
    """Initialize a new game state"""
    return GameState().model_dump()


@router.post("/state")
async def get_state(state: GameState):
    """Validate and return current game state"""
    return state.model_dump()


@router.post("/advance-phase")
async def advance_phase(state: GameState):
    """Advance to the next game phase"""
    phase_order = [
        GamePhase.IDLE,
        GamePhase.RECONNAISSANCE,
        GamePhase.TESTING,
        GamePhase.EVASION,
        GamePhase.LAUNDERING,
    ]
    
    current_idx = phase_order.index(state.phase)
    if current_idx < len(phase_order) - 1:
        state.phase = phase_order[current_idx + 1]
    else:
        # Completed cycle - check for victory or continue
        state.rounds_played += 1
        state.phase = GamePhase.RECONNAISSANCE
    
    return state.model_dump()


@router.post("/check-bust")
async def check_bust(state: GameState):
    """Check if player is busted based on heat level"""
    if state.heat >= settings.heat_max:
        state.phase = GamePhase.BUSTED
        # Apply penalty
        penalty = int(state.credits * 0.5)
        state.credits -= penalty
        state.global_heat += 10
        return {
            "busted": True,
            "reason": "heat_exceeded",
            "penalty": penalty,
            "state": state.model_dump()
        }
    return {"busted": False, "state": state.model_dump()}


@router.post("/check-raid")
async def check_raid(state: GameState):
    """Check for Dawn Raid based on global heat"""
    import random
    
    if state.global_heat > settings.raid_threshold:
        # Calculate probability based on how far over threshold
        excess = state.global_heat - settings.raid_threshold
        probability = settings.raid_base_probability + (excess * 0.01)
        
        if random.random() < probability:
            return {
                "raid": True,
                "game_over": True,
                "message": "dawn_raid",
                "global_heat": state.global_heat,
                "probability": probability
            }
    
    return {"raid": False, "state": state.model_dump()}


@router.post("/level-up")
async def level_up(state: GameState):
    """Check and apply level progression"""
    level_thresholds = {
        PlayerLevel.SCRIPT_KIDDIE: 0,
        PlayerLevel.INTERMEDIATE: 1000,
        PlayerLevel.APT: 5000,
    }
    
    new_level = state.level
    for level, threshold in level_thresholds.items():
        if state.total_earnings >= threshold:
            new_level = level
    
    if new_level != state.level:
        state.level = new_level
        return {"leveled_up": True, "new_level": new_level, "state": state.model_dump()}
    
    return {"leveled_up": False, "state": state.model_dump()}
