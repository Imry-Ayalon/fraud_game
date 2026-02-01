"""
Tests for the Heat Meter - Risk Scoring System
"""
import pytest
import time
from app.game.heat_meter import HeatMeter, SecurityLevel, HeatWeights, WEIGHT_CONFIGS
from app.config import settings


class TestHeatWeights:
    """Tests for HeatWeights configuration"""
    
    def test_low_security_weights(self):
        """Test low security weight configuration"""
        weights = WEIGHT_CONFIGS[SecurityLevel.LOW]
        
        # Low security emphasizes velocity
        assert weights.velocity == 0.6
        assert weights.geolocation == 0.1
        assert weights.device == 0.1
        assert weights.behavior == 0.1
        assert weights.global_heat == 0.1
        
        # Weights should sum to 1.0 (use approx for floating point)
        total = (weights.velocity + weights.geolocation + 
                 weights.device + weights.behavior + weights.global_heat)
        assert total == pytest.approx(1.0)
    
    def test_high_security_weights(self):
        """Test high security weight configuration"""
        weights = WEIGHT_CONFIGS[SecurityLevel.HIGH]
        
        # High security emphasizes device and behavior
        assert weights.velocity == 0.1
        assert weights.device == 0.3
        assert weights.behavior == 0.3
        
        # Weights should sum to 1.0 (use approx for floating point)
        total = (weights.velocity + weights.geolocation + 
                 weights.device + weights.behavior + weights.global_heat)
        assert total == pytest.approx(1.0)


class TestHeatMeterBasics:
    """Basic heat meter tests"""
    
    def test_initial_state(self, heat_meter):
        """Test initial heat meter state"""
        assert heat_meter.velocity_score == 0
        assert heat_meter.geo_score == 0
        assert heat_meter.device_score == 0
        assert heat_meter.behavior_score == 0
        assert heat_meter.global_heat == 0
        assert heat_meter.current_heat == 0
    
    def test_set_security_level(self, heat_meter):
        """Test changing security level"""
        heat_meter.set_security_level(SecurityLevel.HIGH)
        
        assert heat_meter.security_level == SecurityLevel.HIGH
        assert heat_meter.weights == WEIGHT_CONFIGS[SecurityLevel.HIGH]


class TestAddHeat:
    """Tests for adding heat to various components"""
    
    def test_add_velocity(self, heat_meter):
        """Test adding velocity heat"""
        result = heat_meter.add_velocity(50, "rapid_requests")
        
        assert heat_meter.velocity_score == 50
        assert result["component"] == "velocity"
        assert result["amount_added"] == 50
        assert result["source"] == "rapid_requests"
    
    def test_add_geo(self, heat_meter):
        """Test adding geolocation heat"""
        result = heat_meter.add_geo(40, "ip_mismatch")
        
        assert heat_meter.geo_score == 40
        assert result["component"] == "geolocation"
    
    def test_add_device(self, heat_meter):
        """Test adding device heat"""
        result = heat_meter.add_device(30, "fingerprint_mismatch")
        
        assert heat_meter.device_score == 30
        assert result["component"] == "device"
    
    def test_add_behavior(self, heat_meter):
        """Test adding behavior heat"""
        result = heat_meter.add_behavior(35, "bot_detected")
        
        assert heat_meter.behavior_score == 35
        assert result["component"] == "behavior"
    
    def test_add_global(self, heat_meter):
        """Test adding global heat"""
        result = heat_meter.add_global(20, "previous_offense")
        
        assert heat_meter.global_heat == 20
        assert result["component"] == "global"
    
    def test_heat_capped_at_100(self, heat_meter):
        """Test individual scores cap at 100"""
        heat_meter.add_velocity(150)
        
        assert heat_meter.velocity_score == 100


class TestHeatCalculation:
    """Tests for weighted heat calculation"""
    
    def test_low_security_calculation(self, heat_meter):
        """Test heat calculation with low security weights"""
        # At low security, velocity is weighted 0.6
        heat_meter.add_velocity(100)  # Should contribute 60 to total
        
        assert heat_meter.current_heat == 60
    
    def test_high_security_calculation(self, high_security_heat_meter):
        """Test heat calculation with high security weights"""
        # At high security, device is weighted 0.3
        high_security_heat_meter.add_device(100)  # Should contribute 30
        
        assert high_security_heat_meter.current_heat == 30
    
    def test_combined_heat_calculation(self, heat_meter):
        """Test combined heat from multiple sources"""
        heat_meter.add_velocity(50)   # 0.6 * 50 = 30
        heat_meter.add_geo(50)        # 0.1 * 50 = 5
        heat_meter.add_device(50)     # 0.1 * 50 = 5
        heat_meter.add_behavior(50)   # 0.1 * 50 = 5
        heat_meter.add_global(50)     # 0.1 * 50 = 5
        
        # Total should be 50
        assert heat_meter.current_heat == 50
    
    def test_total_heat_capped(self, heat_meter):
        """Test total heat is capped at 100"""
        heat_meter.add_velocity(100)
        heat_meter.add_geo(100)
        heat_meter.add_device(100)
        heat_meter.add_behavior(100)
        heat_meter.add_global(100)
        
        assert heat_meter.current_heat == 100


class TestHeatStatus:
    """Tests for heat status and thresholds"""
    
    def test_warning_threshold(self, heat_meter):
        """Test warning threshold detection"""
        heat_meter.add_velocity(int(settings.heat_warning / 0.6) + 1)
        result = heat_meter.get_status()
        
        assert result["warning"] is True
    
    def test_critical_threshold(self, heat_meter):
        """Test critical threshold detection"""
        # At low security, need to max components to reach critical (85+)
        # velocity: 100 * 0.6 = 60
        # geo: 100 * 0.1 = 10
        # device: 100 * 0.1 = 10  
        # behavior: 100 * 0.1 = 10
        # global: 0 * 0.1 = 0
        # Total = 90 which is >= 85 (critical)
        heat_meter.add_velocity(100)
        heat_meter.add_geo(100)
        heat_meter.add_device(100)
        heat_meter.add_behavior(100)
        
        result = heat_meter.get_status()
        assert result["critical"] is True
    
    def test_busted_threshold(self, heat_meter):
        """Test busted threshold detection"""
        # Max out all components
        heat_meter.add_velocity(100)
        heat_meter.add_geo(100)
        heat_meter.add_device(100)
        heat_meter.add_behavior(100)
        heat_meter.add_global(100)
        
        result = heat_meter.get_status()
        assert result["busted"] is True
    
    def test_heat_level_names(self, heat_meter):
        """Test heat level name assignment"""
        # Cold (0-24)
        assert heat_meter.get_status()["level"] == "cold"
        
        # Warm (25-49)
        heat_meter.add_velocity(60)  # ~36 heat
        assert heat_meter.get_status()["level"] == "warm"
    
    def test_heat_colors(self, heat_meter):
        """Test heat color assignment"""
        # Green when cold
        assert heat_meter.get_status()["color"] == "#22c55e"


class TestHeatDecay:
    """Tests for heat decay mechanic"""
    
    def test_decay_reduces_velocity(self, heat_meter):
        """Test decay reduces velocity score"""
        heat_meter.add_velocity(50)
        initial = heat_meter.velocity_score
        
        # Manually advance time and apply decay
        heat_meter._last_action_time = time.time() - 5  # 5 seconds ago
        heat_meter.apply_decay()
        
        assert heat_meter.velocity_score < initial
    
    def test_global_heat_no_decay(self, heat_meter):
        """Test global heat does not decay"""
        heat_meter.add_global(50)
        
        heat_meter._last_action_time = time.time() - 100
        heat_meter.apply_decay()
        
        # Global heat should remain unchanged
        assert heat_meter.global_heat == 50
    
    def test_decay_not_below_zero(self, heat_meter):
        """Test decay doesn't go below zero"""
        heat_meter.add_velocity(5)
        
        heat_meter._last_action_time = time.time() - 1000  # Long time ago
        heat_meter.apply_decay()
        
        assert heat_meter.velocity_score >= 0


class TestBreakdown:
    """Tests for heat breakdown"""
    
    def test_breakdown_structure(self, heat_meter):
        """Test breakdown returns proper structure"""
        heat_meter.add_velocity(50)
        heat_meter.add_geo(30)
        
        breakdown = heat_meter.get_breakdown()
        
        assert "velocity" in breakdown
        assert "geolocation" in breakdown
        assert "device" in breakdown
        assert "behavior" in breakdown
        assert "global_heat" in breakdown
        assert "total" in breakdown
    
    def test_breakdown_contributions(self, heat_meter):
        """Test breakdown shows correct contributions"""
        heat_meter.add_velocity(100)
        
        breakdown = heat_meter.get_breakdown()
        
        assert breakdown["velocity"]["score"] == 100
        assert breakdown["velocity"]["weight"] == 0.6
        assert breakdown["velocity"]["contribution"] == 60
    
    def test_global_heat_marked_persistent(self, heat_meter):
        """Test global heat is marked as persistent"""
        breakdown = heat_meter.get_breakdown()
        
        assert breakdown["global_heat"]["persistent"] is True


class TestRaidProbability:
    """Tests for Dawn Raid probability"""
    
    def test_no_raid_below_threshold(self, heat_meter):
        """Test no raid probability below threshold"""
        heat_meter.global_heat = 10
        
        result = heat_meter.check_raid_probability()
        
        assert result["probability"] == 0
        assert result["safe"] is True
    
    def test_raid_probability_above_threshold(self, heat_meter):
        """Test raid probability increases above threshold"""
        heat_meter.global_heat = settings.raid_threshold + 20
        
        result = heat_meter.check_raid_probability()
        
        assert result["probability"] > 0
        assert result["safe"] is False
        assert result["excess"] == 20
    
    def test_raid_probability_capped(self, heat_meter):
        """Test raid probability is capped at 50%"""
        heat_meter.global_heat = 100
        
        result = heat_meter.check_raid_probability()
        
        assert result["probability"] <= 50


class TestResetAndSerialization:
    """Tests for reset and serialization"""
    
    def test_reset_round(self, heat_meter):
        """Test resetting per-round scores"""
        heat_meter.add_velocity(50)
        heat_meter.add_geo(50)
        heat_meter.add_device(50)
        heat_meter.add_behavior(50)
        heat_meter.add_global(30)
        
        heat_meter.reset_round()
        
        assert heat_meter.velocity_score == 0
        assert heat_meter.geo_score == 0
        assert heat_meter.device_score == 0
        assert heat_meter.behavior_score == 0
        # Global heat persists
        assert heat_meter.global_heat == 30
    
    def test_to_dict(self, heat_meter):
        """Test serialization to dict"""
        heat_meter.add_velocity(50)
        heat_meter.add_global(20)
        
        data = heat_meter.to_dict()
        
        assert data["velocity_score"] == 50
        assert data["global_heat"] == 20
        assert data["security_level"] == "low"
    
    def test_from_dict(self, heat_meter):
        """Test creating from saved state"""
        data = {
            "security_level": "high",
            "velocity_score": 40,
            "geo_score": 30,
            "device_score": 20,
            "behavior_score": 10,
            "global_heat": 25
        }
        
        restored = HeatMeter.from_dict(data)
        
        assert restored.security_level == SecurityLevel.HIGH
        assert restored.velocity_score == 40
        assert restored.global_heat == 25


class TestIntegration:
    """Integration tests for heat meter"""
    
    def test_full_operation_cycle(self, heat_meter):
        """Test a full operation cycle with heat"""
        # Start reconnaissance
        heat_meter.add_velocity(10)  # Initial Tor connection
        assert heat_meter.current_heat < 25
        
        # Testing phase
        heat_meter.add_velocity(20)  # Card testing
        heat_meter.add_device(15)    # Fingerprint issues
        
        # Evasion adjustments
        heat_meter.set_security_level(SecurityLevel.MEDIUM)
        heat_meter.add_geo(30)       # IP mismatch detected
        
        # Verify heat is tracking correctly
        status = heat_meter.get_status()
        assert "level" in status
        assert status["current"] > 0
        
        # Complete and reset for next round
        heat_meter.add_global(5)  # Some reputation damage
        heat_meter.reset_round()
        
        # Per-round scores reset but global persists
        assert heat_meter.velocity_score == 0
        assert heat_meter.global_heat == 5
