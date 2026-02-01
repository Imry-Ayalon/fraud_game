"""
Pytest configuration and fixtures for Red Team: Financial Defense
"""
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.game.engine import GameEngine, GameState
from app.game.economics import EconomicEngine
from app.game.progression import ProgressionSystem
from app.game.heat_meter import HeatMeter, SecurityLevel
from app.config import GamePhase, PlayerLevel, CryptoType, settings


@pytest.fixture
def client():
    """FastAPI test client"""
    return TestClient(app)


@pytest.fixture
def game_engine():
    """Fresh game engine instance"""
    return GameEngine()


@pytest.fixture
def game_state():
    """Fresh game state"""
    return GameState()


@pytest.fixture
def economic_engine():
    """Economic engine with starting credits"""
    return EconomicEngine(credits=settings.starting_credits)


@pytest.fixture
def progression_system():
    """Progression system at level 1"""
    return ProgressionSystem(current_level=PlayerLevel.SCRIPT_KIDDIE)


@pytest.fixture
def heat_meter():
    """Heat meter at low security"""
    return HeatMeter(security_level=SecurityLevel.LOW)


@pytest.fixture
def high_security_heat_meter():
    """Heat meter at high security for APT testing"""
    return HeatMeter(security_level=SecurityLevel.HIGH)


@pytest.fixture
def rich_player_engine():
    """Economic engine with lots of credits"""
    return EconomicEngine(credits=10000)


@pytest.fixture
def intermediate_progression():
    """Progression system at intermediate level"""
    return ProgressionSystem(current_level=PlayerLevel.INTERMEDIATE)


@pytest.fixture
def apt_progression():
    """Progression system at APT level"""
    return ProgressionSystem(current_level=PlayerLevel.APT)
