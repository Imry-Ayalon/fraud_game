"""
Tests for Frontend Assets - Constants, Translations, and Static Files
"""
import pytest
import json
from pathlib import Path
from fastapi.testclient import TestClient

# Get the project root directory
PROJECT_ROOT = Path(__file__).parent.parent


class TestConstantsFile:
    """Tests for the constants.js configuration file"""
    
    def test_constants_file_exists(self):
        """Test constants.js file exists"""
        path = PROJECT_ROOT / "static" / "js" / "constants.js"
        assert path.exists(), "constants.js should exist"
    
    def test_constants_file_served(self, client):
        """Test constants.js is served by the app"""
        response = client.get("/static/js/constants.js")
        assert response.status_code == 200
        assert "GAME_CONFIG" in response.text
    
    def test_constants_has_required_sections(self, client):
        """Test constants.js has all required config sections"""
        response = client.get("/static/js/constants.js")
        content = response.text
        
        required_sections = [
            "INITIAL",
            "LEVELS",
            "HEAT",
            "PROXY",
            "FINGERPRINT",
            "ITEMS",
            "SCHEMES",
            "CARD_TEST",
            "LEAKY_BUCKET",
            "CASHOUT",
            "BUST",
            "CRYPTO",
            "TOR"
        ]
        
        for section in required_sections:
            assert section in content, f"constants.js should contain {section}"
    
    def test_constants_values_are_frozen(self, client):
        """Test constants are frozen to prevent mutation"""
        response = client.get("/static/js/constants.js")
        assert "Object.freeze(GAME_CONFIG)" in response.text


class TestTranslationFiles:
    """Tests for translation JSON files"""
    
    def test_english_translations_exist(self):
        """Test English translation file exists and is valid JSON"""
        path = PROJECT_ROOT / "app" / "i18n" / "en.json"
        assert path.exists(), "en.json should exist"
        
        with open(path) as f:
            data = json.load(f)
        
        assert "meta" in data
        assert data["meta"]["language"] == "en"
    
    def test_hebrew_translations_exist(self):
        """Test Hebrew translation file exists and is valid JSON"""
        path = PROJECT_ROOT / "app" / "i18n" / "he.json"
        assert path.exists(), "he.json should exist"
        
        with open(path) as f:
            data = json.load(f)
        
        assert "meta" in data
        assert data["meta"]["language"] == "he"
        assert data["meta"]["direction"] == "rtl"
    
    def test_translation_keys_match(self):
        """Test both translation files have matching keys"""
        en_path = PROJECT_ROOT / "app" / "i18n" / "en.json"
        he_path = PROJECT_ROOT / "app" / "i18n" / "he.json"
        
        with open(en_path) as f:
            en_data = json.load(f)
        with open(he_path) as f:
            he_data = json.load(f)
        
        def get_keys(d, prefix=""):
            """Recursively get all keys from a nested dict"""
            keys = set()
            for k, v in d.items():
                full_key = f"{prefix}.{k}" if prefix else k
                if isinstance(v, dict):
                    keys.update(get_keys(v, full_key))
                else:
                    keys.add(full_key)
            return keys
        
        en_keys = get_keys(en_data)
        he_keys = get_keys(he_data)
        
        # Check for missing keys in either direction
        missing_in_he = en_keys - he_keys
        missing_in_en = he_keys - en_keys
        
        assert len(missing_in_he) == 0, f"Keys missing in Hebrew: {missing_in_he}"
        assert len(missing_in_en) == 0, f"Keys missing in English: {missing_in_en}"
    
    def test_common_section_exists(self):
        """Test both translations have the common section"""
        for lang in ["en", "he"]:
            path = PROJECT_ROOT / "app" / "i18n" / f"{lang}.json"
            with open(path) as f:
                data = json.load(f)
            
            assert "common" in data, f"{lang}.json should have 'common' section"
            common = data["common"]
            
            required_keys = [
                "optional", "required", "pick_one", "owned", "risk",
                "next", "next_phase", "tip", "safe", "danger", "warning",
                "base_heat", "chance_of_detection"
            ]
            
            for key in required_keys:
                assert key in common, f"{lang}.json common section missing '{key}'"
    
    def test_messages_section_exists(self):
        """Test both translations have the messages section"""
        for lang in ["en", "he"]:
            path = PROJECT_ROOT / "app" / "i18n" / f"{lang}.json"
            with open(path) as f:
                data = json.load(f)
            
            assert "messages" in data, f"{lang}.json should have 'messages' section"
            messages = data["messages"]
            
            required_keys = [
                "not_enough_dollars", "not_enough_crypto", "purchased",
                "exchanged", "round_complete", "level_up"
            ]
            
            for key in required_keys:
                assert key in messages, f"{lang}.json messages section missing '{key}'"
    
    def test_rate_limiter_section_exists(self):
        """Test both translations have rate_limiter section"""
        for lang in ["en", "he"]:
            path = PROJECT_ROOT / "app" / "i18n" / f"{lang}.json"
            with open(path) as f:
                data = json.load(f)
            
            assert "rate_limiter" in data, f"{lang}.json should have 'rate_limiter' section"


class TestScriptVersioning:
    """Tests for script versioning system"""
    
    def test_script_version_in_settings(self):
        """Test script_version is defined in settings"""
        from app.config import settings
        assert hasattr(settings, "script_version")
        assert settings.script_version is not None
    
    def test_script_version_in_templates(self, client):
        """Test script version appears in rendered templates"""
        response = client.get("/")
        
        # Should have versioned script tags
        assert "?v=" in response.text, "Script tags should have version query params"
    
    def test_constants_js_versioned(self, client):
        """Test constants.js has version parameter"""
        response = client.get("/")
        assert "constants.js?v=" in response.text


class TestJavaScriptFiles:
    """Tests for JavaScript files structure"""
    
    def test_all_js_files_exist(self):
        """Test all required JS files exist"""
        js_dir = PROJECT_ROOT / "static" / "js"
        
        required_files = [
            "constants.js",
            "game.js",
            "tor-circuit.js",
            "leaky-bucket.js",
            "biometrics.js",
            "heat-meter.js",
            "theme-manager.js",
            "tumbler.js"
        ]
        
        for filename in required_files:
            path = js_dir / filename
            assert path.exists(), f"{filename} should exist"
    
    def test_game_js_has_translation_helper(self, client):
        """Test game.js defines the t() translation helper"""
        response = client.get("/static/js/game.js")
        assert response.status_code == 200
        assert "function t(path, fallback" in response.text
    
    def test_game_js_has_message_system(self, client):
        """Test game.js defines the MessageSystem"""
        response = client.get("/static/js/game.js")
        assert response.status_code == 200
        assert "MessageSystem" in response.text
    
    def test_game_js_exports_globals(self, client):
        """Test game.js exports required globals"""
        response = client.get("/static/js/game.js")
        content = response.text
        
        required_exports = [
            "window.GameState",
            "window.GameEngine",
            "window.t = t",
            "window.Message"
        ]
        
        for export in required_exports:
            assert export in content, f"game.js should export {export}"
    
    def test_tor_circuit_uses_constants(self, client):
        """Test tor-circuit.js uses GAME_CONFIG constants"""
        response = client.get("/static/js/tor-circuit.js")
        assert response.status_code == 200
        assert "GAME_CONFIG" in response.text
    
    def test_leaky_bucket_has_cleanup(self, client):
        """Test leaky-bucket.js has proper cleanup methods"""
        response = client.get("/static/js/leaky-bucket.js")
        content = response.text
        
        assert "stopDrain" in content, "Should have stopDrain method"
        assert "destroy" in content, "Should have destroy method"
        assert "clearInterval" in content, "Should clear intervals"


class TestCSSFiles:
    """Tests for CSS files"""
    
    def test_css_files_exist(self):
        """Test all required CSS files exist"""
        css_dir = PROJECT_ROOT / "static" / "css"
        
        required_files = ["terminal.css", "themes.css", "rtl.css"]
        
        for filename in required_files:
            path = css_dir / filename
            assert path.exists(), f"{filename} should exist"
    
    def test_css_served(self, client):
        """Test CSS files are served"""
        response = client.get("/static/css/terminal.css")
        assert response.status_code == 200


class TestLanguageSwitch:
    """Tests for language switching functionality"""
    
    def test_english_page_loads(self, client):
        """Test English page loads correctly"""
        response = client.get("/?lang=en")
        assert response.status_code == 200
        assert 'lang="en"' in response.text
    
    def test_hebrew_page_loads(self, client):
        """Test Hebrew page loads with RTL"""
        response = client.get("/?lang=he")
        assert response.status_code == 200
        assert 'dir="rtl"' in response.text
    
    def test_hebrew_has_hebrew_title(self, client):
        """Test Hebrew page has Hebrew title"""
        response = client.get("/?lang=he")
        assert response.status_code == 200
        assert "צוות אדום" in response.text or "הגנה פיננסית" in response.text
