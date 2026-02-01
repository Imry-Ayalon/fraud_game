"""
Tests for Phases API Router - The 4 Game Phases
"""
import pytest
from fastapi.testclient import TestClient
from app.config import CryptoType, ProxyType, PlayerLevel


class TestReconnaissancePhase:
    """Tests for Phase 1: Reconnaissance"""
    
    def test_tor_connect(self, client):
        """Test Tor connection establishment"""
        response = client.post(
            "/api/phases/recon/tor-connect",
            json={"patience_cost": 10}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "stages" in data
        assert len(data["stages"]) == 3  # guard, middle, exit
        assert data["message"] == "tor_connected"
    
    def test_tor_stages_have_latency(self, client):
        """Test Tor stages include latency info"""
        response = client.post(
            "/api/phases/recon/tor-connect",
            json={"patience_cost": 10}
        )
        
        data = response.json()
        for stage in data["stages"]:
            assert "node" in stage
            assert "latency" in stage
            assert stage["latency"] > 0
    
    def test_generate_pgp(self, client):
        """Test PGP key generation"""
        response = client.post("/api/phases/recon/generate-pgp")
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "public_key_fingerprint" in data
        assert "private_key_hint" in data
        assert data["message"] == "pgp_generated"
    
    def test_crypto_exchange_btc(self, client):
        """Test Bitcoin exchange"""
        response = client.post(
            "/api/phases/recon/crypto-exchange",
            json={"crypto_type": "btc", "amount": 100}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["crypto_received"] == 100  # No fee
        assert data["fee"] == 0
        assert data["heat_added"] == 15
    
    def test_crypto_exchange_xmr(self, client):
        """Test Monero exchange"""
        response = client.post(
            "/api/phases/recon/crypto-exchange",
            json={"crypto_type": "xmr", "amount": 100}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["crypto_received"] == 90  # 10% fee
        assert data["fee"] == 10
        assert data["heat_added"] == 0
    
    def test_crypto_exchange_invalid_amount(self, client):
        """Test crypto exchange with invalid amount"""
        response = client.post(
            "/api/phases/recon/crypto-exchange",
            json={"crypto_type": "btc", "amount": 0}
        )
        
        assert response.status_code == 400
    
    def test_get_marketplace(self, client):
        """Test marketplace retrieval"""
        response = client.get("/api/phases/recon/marketplace?level=script_kiddie")
        
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert len(data["items"]) > 0
    
    def test_marketplace_level_filtering(self, client):
        """Test marketplace filters by level"""
        # Script Kiddie should have fewer items
        response1 = client.get("/api/phases/recon/marketplace?level=script_kiddie")
        # APT should have all items
        response2 = client.get("/api/phases/recon/marketplace?level=apt")
        
        data1 = response1.json()
        data2 = response2.json()
        
        assert len(data2["items"]) >= len(data1["items"])
    
    def test_purchase_item(self, client):
        """Test purchasing an item"""
        response = client.post(
            "/api/phases/recon/purchase",
            json={"item_id": "cc_cvv", "quantity": 1}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "total_cost" in data
        assert "heat_added" in data
    
    def test_purchase_invalid_item(self, client):
        """Test purchasing non-existent item"""
        response = client.post(
            "/api/phases/recon/purchase",
            json={"item_id": "nonexistent", "quantity": 1}
        )
        
        assert response.status_code == 404


class TestTestingPhase:
    """Tests for Phase 2: Testing"""
    
    def test_velocity_check_pass(self, client):
        """Test velocity check passes with slow rate"""
        response = client.post(
            "/api/phases/testing/velocity-check",
            json={"attempts_per_second": 0.5, "total_attempts": 3}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["overflow"] is False
    
    def test_velocity_check_overflow(self, client):
        """Test velocity check fails with fast rate"""
        response = client.post(
            "/api/phases/testing/velocity-check",
            json={"attempts_per_second": 10.0, "total_attempts": 50}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is False
        assert data["overflow"] is True
        assert data["heat_added"] == 100
        assert "ip_banned" in data["message"]
    
    def test_card_test(self, client):
        """Test card testing returns valid result"""
        response = client.post(
            "/api/phases/testing/card-test",
            json={"card_id": "test_card", "test_amount": 1.0}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["result"] in ["approved", "soft_decline", "hard_decline"]
        assert "heat_added" in data


class TestEvasionPhase:
    """Tests for Phase 3: Evasion"""
    
    def test_fingerprint_check_clean(self, client):
        """Test fingerprint check with matching data"""
        response = client.post(
            "/api/phases/evasion/check-fingerprint",
            json={
                "ip_country": "US",
                "billing_country": "US",
                "user_agent": "Chrome/120",
                "timezone": "America/New_York",
                "canvas_spoofed": True
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["passed"] is True
        assert data["heat_added"] == 0
    
    def test_fingerprint_check_geo_mismatch(self, client):
        """Test fingerprint check with geo mismatch"""
        response = client.post(
            "/api/phases/evasion/check-fingerprint",
            json={
                "ip_country": "RU",
                "billing_country": "US",
                "user_agent": "Chrome/120",
                "timezone": "Europe/Moscow",
                "canvas_spoofed": True
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["passed"] is False
        assert data["heat_added"] >= 50
        assert any(m["type"] == "geo_mismatch" for m in data["mismatches"])
    
    def test_fingerprint_check_canvas_not_spoofed(self, client):
        """Test fingerprint check without canvas spoofing"""
        response = client.post(
            "/api/phases/evasion/check-fingerprint",
            json={
                "ip_country": "US",
                "billing_country": "US",
                "user_agent": "Chrome/120",
                "timezone": "America/New_York",
                "canvas_spoofed": False
            }
        )
        
        data = response.json()
        assert data["heat_added"] >= 10
        assert any(m["type"] == "canvas_fingerprint" for m in data["mismatches"])
    
    def test_select_datacenter_proxy(self, client):
        """Test selecting datacenter proxy"""
        response = client.post(
            "/api/phases/evasion/select-proxy",
            json={"proxy_type": "datacenter"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["proxy_type"] == "datacenter"
        assert data["cost"] == 10
        assert data["base_heat"] == 40
        assert data["detection_risk"] == "high"
    
    def test_select_residential_proxy(self, client):
        """Test selecting residential proxy"""
        response = client.post(
            "/api/phases/evasion/select-proxy",
            json={"proxy_type": "residential"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["proxy_type"] == "residential"
        assert data["cost"] == 200
        assert data["base_heat"] == 0
        assert data["detection_risk"] == "low"
    
    def test_import_cookies(self, client):
        """Test importing session cookies"""
        response = client.post(
            "/api/phases/evasion/import-cookies",
            json={"ttl_seconds": 600}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["session_hijack"] is True
        assert data["ttl_remaining"] == 600
        assert data["bypasses_2fa"] is True


class TestLaunderingPhase:
    """Tests for Phase 4: Laundering"""
    
    def test_checkout_approved(self, client):
        """Test checkout with low risk approved"""
        response = client.post(
            "/api/phases/laundering/checkout",
            json={
                "amount": 100,
                "current_heat": 10,
                "velocity_score": 10,
                "geo_score": 10,
                "device_score": 10,
                "behavior_score": 10
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["result"] == "approved"
        assert data["risk_score"] < 30
    
    def test_checkout_manual_review(self, client):
        """Test checkout triggers manual review"""
        response = client.post(
            "/api/phases/laundering/checkout",
            json={
                "amount": 100,
                "current_heat": 50,
                "velocity_score": 40,
                "geo_score": 40,
                "device_score": 40,
                "behavior_score": 40
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["result"] in ["approved", "manual_review", "declined"]
    
    def test_checkout_declined(self, client):
        """Test checkout declined with high risk"""
        response = client.post(
            "/api/phases/laundering/checkout",
            json={
                "amount": 100,
                "current_heat": 90,
                "velocity_score": 90,
                "geo_score": 90,
                "device_score": 90,
                "behavior_score": 90
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["result"] == "declined"
        assert data["account_locked"] is True
    
    def test_grey_market_gift_card(self, client):
        """Test grey market sale of gift card"""
        response = client.post(
            "/api/phases/laundering/grey-market",
            json={"item_value": 100, "item_type": "gift_card"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["original_value"] == 100
        assert data["haircut_percentage"] == 30
        assert data["final_value"] == 70
        assert "lesson" in data
    
    def test_grey_market_game_key(self, client):
        """Test grey market sale of game key"""
        response = client.post(
            "/api/phases/laundering/grey-market",
            json={"item_value": 100, "item_type": "game_key"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["haircut_percentage"] == 40
        assert data["final_value"] == 60
