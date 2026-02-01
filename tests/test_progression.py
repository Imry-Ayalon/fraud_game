"""
Tests for the Progression System - Levels and Target Scaling
"""
import pytest
from app.game.progression import ProgressionSystem, Target, TargetSecurityLevel, TARGETS
from app.config import PlayerLevel


class TestTarget:
    """Tests for Target model"""
    
    def test_target_creation(self):
        """Test creating a target"""
        target = Target(
            id="test_target",
            name_en="Test Target",
            name_he="יעד בדיקה",
            security_level=TargetSecurityLevel.LOW,
            min_player_level=PlayerLevel.SCRIPT_KIDDIE,
            base_payout=100,
            heat_weights={"velocity": 0.5, "geolocation": 0.2}
        )
        assert target.id == "test_target"
        assert target.security_level == TargetSecurityLevel.LOW
    
    def test_predefined_targets_exist(self):
        """Test that predefined targets are configured"""
        assert "gaming_forum" in TARGETS
        assert "small_store" in TARGETS
        assert "midtier_retailer" in TARGETS
        assert "major_bank" in TARGETS


class TestProgressionSystem:
    """Tests for ProgressionSystem class"""
    
    def test_initial_level(self, progression_system):
        """Test initial level is Script Kiddie"""
        assert progression_system.current_level == PlayerLevel.SCRIPT_KIDDIE
    
    def test_level_thresholds(self, progression_system):
        """Test level thresholds are defined"""
        thresholds = ProgressionSystem.LEVEL_THRESHOLDS
        assert thresholds[PlayerLevel.SCRIPT_KIDDIE] == 0
        assert thresholds[PlayerLevel.INTERMEDIATE] == 1000
        assert thresholds[PlayerLevel.APT] == 5000
    
    def test_level_names_bilingual(self, progression_system):
        """Test level names have both languages"""
        names = ProgressionSystem.LEVEL_NAMES
        for level in PlayerLevel:
            assert "en" in names[level]
            assert "he" in names[level]


class TestLevelUp:
    """Tests for level up mechanics"""
    
    def test_no_level_up_below_threshold(self, progression_system):
        """Test no level up when below threshold"""
        result = progression_system.check_level_up(500)
        
        assert result["leveled_up"] is False
        assert progression_system.current_level == PlayerLevel.SCRIPT_KIDDIE
    
    def test_level_up_to_intermediate(self, progression_system):
        """Test leveling up to Intermediate"""
        result = progression_system.check_level_up(1500)
        
        assert result["leveled_up"] is True
        assert result["to_level"] == "intermediate"
        assert progression_system.current_level == PlayerLevel.INTERMEDIATE
    
    def test_level_up_to_apt(self, intermediate_progression):
        """Test leveling up to APT from Intermediate"""
        result = intermediate_progression.check_level_up(6000)
        
        assert result["leveled_up"] is True
        assert result["to_level"] == "apt"
        assert intermediate_progression.current_level == PlayerLevel.APT
    
    def test_no_level_up_same_level(self, intermediate_progression):
        """Test no level up when already at correct level"""
        result = intermediate_progression.check_level_up(2000)
        
        assert result["leveled_up"] is False
    
    def test_skip_level_not_possible(self, progression_system):
        """Test skipping directly to APT"""
        # Even with high earnings, should still level up correctly
        result = progression_system.check_level_up(10000)
        
        # Should jump to APT (highest eligible level)
        assert progression_system.current_level == PlayerLevel.APT


class TestAvailableTargets:
    """Tests for target availability"""
    
    def test_script_kiddie_targets(self, progression_system):
        """Test Script Kiddie gets low security targets"""
        targets = progression_system.get_available_targets()
        
        assert len(targets) >= 2
        for target in targets:
            assert target.min_player_level == PlayerLevel.SCRIPT_KIDDIE
    
    def test_intermediate_targets(self, intermediate_progression):
        """Test Intermediate gets more targets"""
        targets = intermediate_progression.get_available_targets()
        
        # Should have low + medium security targets
        security_levels = {t.security_level for t in targets}
        assert TargetSecurityLevel.LOW in security_levels
        assert TargetSecurityLevel.MEDIUM in security_levels
    
    def test_apt_targets(self, apt_progression):
        """Test APT gets all targets"""
        targets = apt_progression.get_available_targets()
        
        # Should have all security levels
        security_levels = {t.security_level for t in targets}
        assert TargetSecurityLevel.LOW in security_levels
        assert TargetSecurityLevel.MEDIUM in security_levels
        assert TargetSecurityLevel.HIGH in security_levels


class TestAvailableItems:
    """Tests for marketplace item availability"""
    
    def test_script_kiddie_items(self, progression_system):
        """Test Script Kiddie marketplace access"""
        items = progression_system.get_available_items()
        
        assert len(items) > 0
        for item_id, item in items.items():
            assert item["level_required"] == "script_kiddie"
    
    def test_intermediate_items(self, intermediate_progression):
        """Test Intermediate gets more items"""
        items = intermediate_progression.get_available_items()
        
        # Should include both levels
        levels = {item["level_required"] for item in items.values()}
        assert "script_kiddie" in levels
        assert "intermediate" in levels
    
    def test_apt_items(self, apt_progression):
        """Test APT gets all items"""
        items = apt_progression.get_available_items()
        
        levels = {item["level_required"] for item in items.values()}
        assert "script_kiddie" in levels
        assert "intermediate" in levels
        assert "apt" in levels


class TestLevelInfo:
    """Tests for level info retrieval"""
    
    def test_level_info_structure(self, progression_system):
        """Test level info contains expected fields"""
        info = progression_system.get_level_info()
        
        assert "current_level" in info
        assert "level_name" in info
        assert "next_level" in info
        assert "next_threshold" in info
        assert "features" in info
    
    def test_script_kiddie_next_level(self, progression_system):
        """Test Script Kiddie shows next level info"""
        info = progression_system.get_level_info()
        
        assert info["current_level"] == "script_kiddie"
        assert info["next_level"] == "intermediate"
        assert info["next_threshold"] == 1000
    
    def test_apt_no_next_level(self, apt_progression):
        """Test APT has no next level"""
        info = apt_progression.get_level_info()
        
        assert info["current_level"] == "apt"
        assert info["next_level"] is None
        assert info["next_threshold"] is None


class TestLevelFeatures:
    """Tests for level-specific features"""
    
    def test_features_bilingual(self, progression_system):
        """Test features available in both languages"""
        info = progression_system.get_level_info()
        features = info["features"]
        
        assert "en" in features
        assert "he" in features
        assert len(features["en"]) > 0
        assert len(features["he"]) > 0
    
    def test_script_kiddie_features(self, progression_system):
        """Test Script Kiddie specific features"""
        info = progression_system.get_level_info()
        features = info["features"]["en"]
        
        # Should mention basic access
        assert any("basic" in f.lower() or "low" in f.lower() for f in features)
    
    def test_apt_features(self, apt_progression):
        """Test APT specific features"""
        info = apt_progression.get_level_info()
        features = info["features"]["en"]
        
        # Should mention advanced features like biometrics
        assert any("biometric" in f.lower() or "ml" in f.lower() or "bank" in f.lower() for f in features)


class TestDifficultyMultiplier:
    """Tests for difficulty scaling"""
    
    def test_script_kiddie_multiplier(self, progression_system):
        """Test Script Kiddie has base difficulty"""
        multiplier = progression_system.get_difficulty_multiplier()
        assert multiplier == 1.0
    
    def test_intermediate_multiplier(self, intermediate_progression):
        """Test Intermediate has higher difficulty"""
        multiplier = intermediate_progression.get_difficulty_multiplier()
        assert multiplier == 1.5
    
    def test_apt_multiplier(self, apt_progression):
        """Test APT has highest difficulty"""
        multiplier = apt_progression.get_difficulty_multiplier()
        assert multiplier == 2.5
