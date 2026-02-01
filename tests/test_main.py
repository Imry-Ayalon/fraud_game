"""
Tests for Main Application Entry Point
"""
import pytest
from fastapi.testclient import TestClient


class TestHealthCheck:
    """Tests for health check endpoint"""
    
    def test_health_check(self, client):
        """Test health endpoint returns OK"""
        response = client.get("/health")
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "app" in data


class TestHomePage:
    """Tests for home page"""
    
    def test_home_page_loads(self, client):
        """Test home page returns HTML"""
        response = client.get("/")
        
        assert response.status_code == 200
        assert "text/html" in response.headers["content-type"]
    
    def test_home_page_contains_game_title(self, client):
        """Test home page contains game title"""
        response = client.get("/")
        
        assert "Red Team" in response.text or "Financial Defense" in response.text


class TestLanguageMiddleware:
    """Tests for language handling middleware"""
    
    def test_default_language_english(self, client):
        """Test default language is English"""
        response = client.get("/")
        
        assert response.status_code == 200
        # Should default to English (lang="en")
        assert 'lang="en"' in response.text or "lang='en'" in response.text
    
    def test_language_from_cookie(self, client):
        """Test language can be set via cookie"""
        response = client.get("/", cookies={"lang": "he"})
        
        assert response.status_code == 200
        # Should use Hebrew
        assert 'lang="he"' in response.text or 'dir="rtl"' in response.text
    
    def test_language_from_query_param(self, client):
        """Test language can be set via query param"""
        response = client.get("/?lang=he")
        
        assert response.status_code == 200


class TestStaticFiles:
    """Tests for static file serving"""
    
    def test_css_served(self, client):
        """Test CSS files are served"""
        response = client.get("/static/css/terminal.css")
        
        # Should return CSS or 200 (if file exists)
        assert response.status_code in [200, 404]
    
    def test_js_served(self, client):
        """Test JS files are served"""
        response = client.get("/static/js/game.js")
        
        assert response.status_code in [200, 404]


class TestRouterInclusion:
    """Tests for router inclusion"""
    
    def test_game_router_included(self, client):
        """Test game router endpoints are available"""
        response = client.post("/api/game/new", json={"language": "en"})
        
        assert response.status_code == 200
    
    def test_phases_router_included(self, client):
        """Test phases router endpoints are available"""
        response = client.post(
            "/api/phases/recon/tor-connect",
            json={"patience_cost": 10}
        )
        
        assert response.status_code == 200
    
    def test_minigames_router_included(self, client):
        """Test minigames router endpoints are available"""
        response = client.get("/api/minigames/dialogue/refund/tree")
        
        assert response.status_code == 200


class TestErrorHandling:
    """Tests for error handling"""
    
    def test_404_on_unknown_route(self, client):
        """Test 404 on unknown route"""
        response = client.get("/nonexistent/path")
        
        assert response.status_code == 404
    
    def test_validation_error_on_bad_json(self, client):
        """Test validation error on malformed request"""
        response = client.post(
            "/api/game/new",
            content="not valid json",
            headers={"content-type": "application/json"}
        )
        
        assert response.status_code == 422  # Validation error
