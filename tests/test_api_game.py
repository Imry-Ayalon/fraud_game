"""
Tests for Game API Router
"""
import pytest
from fastapi.testclient import TestClient
from app.config import settings, GamePhase, PlayerLevel


class TestNewGame:
    """Tests for new game endpoint"""
    
    def test_new_game_default(self, client):
        """Test starting a new game with defaults"""
        response = client.post("/api/game/new", json={"language": "en"})
        
        assert response.status_code == 200
        data = response.json()
        assert data["phase"] == "idle"
        assert data["level"] == "script_kiddie"
        assert data["credits"] == settings.starting_credits
    
    def test_new_game_hebrew(self, client):
        """Test starting a new game in Hebrew"""
        response = client.post("/api/game/new", json={"language": "he"})
        
        assert response.status_code == 200


class TestGameState:
    """Tests for game state endpoint"""
    
    def test_validate_state(self, client):
        """Test state validation"""
        state = {
            "phase": "idle",
            "level": "script_kiddie",
            "credits": 500,
            "heat": 0,
            "global_heat": 0
        }
        response = client.post("/api/game/state", json=state)
        
        assert response.status_code == 200
        data = response.json()
        assert data["credits"] == 500


class TestAdvancePhase:
    """Tests for phase advancement endpoint"""
    
    def test_advance_from_idle(self, client):
        """Test advancing from IDLE"""
        state = {
            "phase": "idle",
            "level": "script_kiddie",
            "credits": 500
        }
        response = client.post("/api/game/advance-phase", json=state)
        
        assert response.status_code == 200
        data = response.json()
        assert data["phase"] == "reconnaissance"
    
    def test_advance_through_phases(self, client):
        """Test advancing through all phases"""
        phases = ["idle", "reconnaissance", "testing", "evasion", "laundering"]
        
        state = {
            "phase": "idle",
            "level": "script_kiddie",
            "credits": 500
        }
        
        for i, expected_phase in enumerate(phases[1:], 1):
            response = client.post("/api/game/advance-phase", json=state)
            data = response.json()
            state = data
            assert data["phase"] == expected_phase
    
    def test_advance_from_laundering(self, client):
        """Test advancing from LAUNDERING starts new round"""
        state = {
            "phase": "laundering",
            "level": "script_kiddie",
            "credits": 500,
            "rounds_played": 0
        }
        response = client.post("/api/game/advance-phase", json=state)
        
        assert response.status_code == 200
        data = response.json()
        # Should cycle back to reconnaissance
        assert data["phase"] == "reconnaissance"
        assert data["rounds_played"] == 1


class TestCheckBust:
    """Tests for bust check endpoint"""
    
    def test_not_busted_low_heat(self, client):
        """Test not busted with low heat"""
        state = {
            "phase": "testing",
            "level": "script_kiddie",
            "credits": 500,
            "heat": 50,
            "global_heat": 0
        }
        response = client.post("/api/game/check-bust", json=state)
        
        assert response.status_code == 200
        data = response.json()
        assert data["busted"] is False
    
    def test_busted_high_heat(self, client):
        """Test busted with max heat"""
        state = {
            "phase": "testing",
            "level": "script_kiddie",
            "credits": 500,
            "heat": 100,
            "global_heat": 0
        }
        response = client.post("/api/game/check-bust", json=state)
        
        assert response.status_code == 200
        data = response.json()
        assert data["busted"] is True
        assert data["reason"] == "heat_exceeded"
        assert "penalty" in data
    
    def test_bust_applies_penalty(self, client):
        """Test bust applies 50% penalty"""
        state = {
            "phase": "testing",
            "level": "script_kiddie",
            "credits": 1000,
            "heat": 100,
            "global_heat": 0
        }
        response = client.post("/api/game/check-bust", json=state)
        
        data = response.json()
        assert data["penalty"] == 500
        assert data["state"]["credits"] == 500
    
    def test_bust_increases_global_heat(self, client):
        """Test bust increases global heat"""
        state = {
            "phase": "testing",
            "level": "script_kiddie",
            "credits": 500,
            "heat": 100,
            "global_heat": 10
        }
        response = client.post("/api/game/check-bust", json=state)
        
        data = response.json()
        assert data["state"]["global_heat"] == 20


class TestCheckRaid:
    """Tests for raid check endpoint"""
    
    def test_no_raid_low_global_heat(self, client):
        """Test no raid with low global heat"""
        state = {
            "phase": "idle",
            "level": "script_kiddie",
            "credits": 500,
            "heat": 0,
            "global_heat": 10
        }
        response = client.post("/api/game/check-raid", json=state)
        
        assert response.status_code == 200
        data = response.json()
        assert data["raid"] is False
    
    def test_raid_possible_high_global_heat(self, client):
        """Test raid can occur with high global heat"""
        state = {
            "phase": "idle",
            "level": "script_kiddie",
            "credits": 500,
            "heat": 0,
            "global_heat": settings.raid_threshold + 30
        }
        
        # Run multiple times to test probability
        responses = []
        for _ in range(10):
            response = client.post("/api/game/check-raid", json=state)
            responses.append(response.json())
        
        # Should have returned valid responses
        assert all(r.get("raid") in [True, False] for r in responses)


class TestLevelUp:
    """Tests for level up endpoint"""
    
    def test_no_level_up_low_earnings(self, client):
        """Test no level up with low earnings"""
        state = {
            "phase": "idle",
            "level": "script_kiddie",
            "credits": 500,
            "total_earnings": 500
        }
        response = client.post("/api/game/level-up", json=state)
        
        assert response.status_code == 200
        data = response.json()
        assert data["leveled_up"] is False
    
    def test_level_up_to_intermediate(self, client):
        """Test leveling up to intermediate"""
        state = {
            "phase": "idle",
            "level": "script_kiddie",
            "credits": 500,
            "total_earnings": 1500
        }
        response = client.post("/api/game/level-up", json=state)
        
        assert response.status_code == 200
        data = response.json()
        assert data["leveled_up"] is True
        assert data["new_level"] == PlayerLevel.INTERMEDIATE
    
    def test_level_up_to_apt(self, client):
        """Test leveling up to APT"""
        state = {
            "phase": "idle",
            "level": "intermediate",
            "credits": 500,
            "total_earnings": 6000
        }
        response = client.post("/api/game/level-up", json=state)
        
        assert response.status_code == 200
        data = response.json()
        assert data["leveled_up"] is True
        assert data["new_level"] == PlayerLevel.APT
    
    def test_no_level_up_same_level(self, client):
        """Test no level up when already at correct level"""
        state = {
            "phase": "idle",
            "level": "intermediate",
            "credits": 500,
            "total_earnings": 1500
        }
        response = client.post("/api/game/level-up", json=state)
        
        data = response.json()
        assert data["leveled_up"] is False
