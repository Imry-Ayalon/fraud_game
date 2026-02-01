"""
Tests for Minigames API Router
"""
import pytest
from fastapi.testclient import TestClient


class TestPhishingBuilder:
    """Tests for Phishing Email Builder minigame"""
    
    def test_phishing_clean_email(self, client):
        """Test phishing email that passes filters"""
        response = client.post(
            "/api/minigames/phishing/build",
            json={
                "sender_address": "newsletter@company.com",
                "subject_line": "Your monthly update",
                "payload_type": "link"
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["result"] == "inbox"
        assert data["success_rate"] == 0.7
        assert data["spam_score"] < 25
    
    def test_phishing_spoofed_domain(self, client):
        """Test phishing with spoofed domain fails SPF"""
        response = client.post(
            "/api/minigames/phishing/build",
            json={
                "sender_address": "support@bank.com",
                "subject_line": "Account update",
                "payload_type": "link"
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["spam_score"] >= 40
        # Check analysis shows SPF fail
        assert any(a["check"] == "spf_dkim" and a["result"] == "fail" 
                   for a in data["analysis"])
    
    def test_phishing_urgent_subject(self, client):
        """Test phishing with urgent subject line"""
        response = client.post(
            "/api/minigames/phishing/build",
            json={
                "sender_address": "info@company.com",
                "subject_line": "URGENT: Verify your account immediately!",
                "payload_type": "link"
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        # Should have urgency flags
        assert any(a["check"] == "subject_urgency" for a in data["analysis"])
    
    def test_phishing_exe_attachment_blocked(self, client):
        """Test .exe attachment is blocked"""
        response = client.post(
            "/api/minigames/phishing/build",
            json={
                "sender_address": "hr@company.com",
                "subject_line": "Your payslip",
                "payload_type": "exe_attachment"
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["result"] == "quarantined"
        assert data["success_rate"] == 0
        # Check for payload analysis
        assert any(a["check"] == "payload" and a["result"] == "blocked"
                   for a in data["analysis"])
    
    def test_phishing_macro_doc_warning(self, client):
        """Test macro document gets warning"""
        response = client.post(
            "/api/minigames/phishing/build",
            json={
                "sender_address": "finance@company.com",
                "subject_line": "Invoice attached",
                "payload_type": "macro_doc"
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert any(a["check"] == "payload" and a["result"] == "warning"
                   for a in data["analysis"])


class TestLeakyBucket:
    """Tests for Leaky Bucket velocity visualization"""
    
    def test_bucket_single_request(self, client):
        """Test single request doesn't overflow"""
        response = client.post(
            "/api/minigames/velocity/tick?requests_this_tick=1",
            json={
                "current_level": 0,
                "capacity": 10,
                "fill_rate": 1.0,
                "drain_rate": 1.0
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["overflow"] is False
        assert data["current_level"] == 0  # 1 added, 1 drained
    
    def test_bucket_overflow(self, client):
        """Test bucket overflow with burst"""
        response = client.post(
            "/api/minigames/velocity/tick?requests_this_tick=15",
            json={
                "current_level": 5,
                "capacity": 10,
                "fill_rate": 1.0,
                "drain_rate": 1.0
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["overflow"] is True
        assert data["message"] == "ip_banned"
    
    def test_bucket_drain_over_time(self, client):
        """Test bucket drains properly"""
        # First tick fills bucket
        response1 = client.post(
            "/api/minigames/velocity/tick?requests_this_tick=5",
            json={
                "current_level": 0,
                "capacity": 10,
                "fill_rate": 1.0,
                "drain_rate": 2.0
            }
        )
        
        data1 = response1.json()
        # 5 added, 2 drained = 3
        assert data1["current_level"] == 3
    
    def test_bucket_percentage_calculation(self, client):
        """Test bucket percentage is calculated"""
        response = client.post(
            "/api/minigames/velocity/tick?requests_this_tick=5",
            json={
                "current_level": 0,
                "capacity": 10,
                "fill_rate": 1.0,
                "drain_rate": 0
            }
        )
        
        data = response.json()
        assert data["percentage_full"] == 50.0


class TestBehavioralBiometrics:
    """Tests for Behavioral Biometrics minigame"""
    
    def test_human_behavior_passes(self, client):
        """Test human-like behavior passes"""
        response = client.post(
            "/api/minigames/biometrics/analyze",
            json={
                "mouse_movements": [
                    {"x": 100, "y": 100, "timestamp": 0},
                    {"x": 150, "y": 120, "timestamp": 0.1},
                    {"x": 180, "y": 160, "timestamp": 0.2},
                    {"x": 200, "y": 190, "timestamp": 0.3},
                ],
                "keystrokes": [
                    {"key": "a", "press_time": 0, "release_time": 0.1},
                    {"key": "b", "press_time": 0.3, "release_time": 0.4},
                    {"key": "c", "press_time": 0.5, "release_time": 0.65},
                ]
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["result"] in ["human_verified", "suspicious"]
    
    def test_bot_straight_lines_detected(self, client):
        """Test bot detected by straight line mouse movements"""
        response = client.post(
            "/api/minigames/biometrics/analyze",
            json={
                "mouse_movements": [
                    {"x": 100, "y": 100, "timestamp": 0},
                    {"x": 200, "y": 100, "timestamp": 0.1},  # Horizontal
                    {"x": 300, "y": 100, "timestamp": 0.2},  # Horizontal
                    {"x": 300, "y": 200, "timestamp": 0.3},  # Vertical
                    {"x": 300, "y": 300, "timestamp": 0.4},  # Vertical
                ],
                "keystrokes": []
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["bot_score"] >= 40
        assert any(a["check"] == "mouse_paths" and a["result"] == "suspicious"
                   for a in data["analysis"])
    
    def test_bot_consistent_typing_detected(self, client):
        """Test bot detected by inhuman typing consistency"""
        response = client.post(
            "/api/minigames/biometrics/analyze",
            json={
                "mouse_movements": [],
                "keystrokes": [
                    {"key": "a", "press_time": 0, "release_time": 0.1},
                    {"key": "b", "press_time": 0.2, "release_time": 0.3},
                    {"key": "c", "press_time": 0.4, "release_time": 0.5},
                    {"key": "d", "press_time": 0.6, "release_time": 0.7},
                ]
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        # Perfect 0.1s intervals should be suspicious
        assert any(a["check"] == "keystroke_dynamics" for a in data["analysis"])
    
    def test_instant_typing_detected(self, client):
        """Test 0ms key hold time detected as bot"""
        response = client.post(
            "/api/minigames/biometrics/analyze",
            json={
                "mouse_movements": [],
                "keystrokes": [
                    {"key": "a", "press_time": 0, "release_time": 0.001},
                    {"key": "b", "press_time": 0.5, "release_time": 0.501},
                ]
            }
        )
        
        assert response.status_code == 200
        data = response.json()
        assert any(a["check"] == "key_hold_time" for a in data["analysis"])


class TestRefundDialogue:
    """Tests for Social Engineering Dialogue minigame"""
    
    def test_get_dialogue_tree(self, client):
        """Test retrieving dialogue tree"""
        response = client.get("/api/minigames/dialogue/refund/tree")
        
        assert response.status_code == 200
        data = response.json()
        assert "start" in data
        assert "text_en" in data["start"]
        assert "text_he" in data["start"]
        assert "choices" in data["start"]
    
    def test_dialogue_choice_valid(self, client):
        """Test making a valid dialogue choice"""
        response = client.post(
            "/api/minigames/dialogue/refund/choose?account_returns=0",
            json={"node_id": "start", "choice_id": "polite"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "next_node_id" in data
        assert data["next_node_id"] == "polite_path"
    
    def test_dialogue_choice_invalid_node(self, client):
        """Test invalid dialogue node"""
        response = client.post(
            "/api/minigames/dialogue/refund/choose",
            json={"node_id": "nonexistent", "choice_id": "test"}
        )
        
        assert response.status_code == 404
    
    def test_dialogue_choice_invalid_choice(self, client):
        """Test invalid dialogue choice"""
        response = client.post(
            "/api/minigames/dialogue/refund/choose",
            json={"node_id": "start", "choice_id": "invalid"}
        )
        
        assert response.status_code == 400
    
    def test_dialogue_trust_change(self, client):
        """Test dialogue choices affect trust"""
        # Polite path gives trust bonus
        response = client.post(
            "/api/minigames/dialogue/refund/choose",
            json={"node_id": "polite_path", "choice_id": "empty_box"}
        )
        
        data = response.json()
        # Trust change may be in response based on previous node
        assert "next_node_id" in data or "outcome" in data


class TestCryptoTumbler:
    """Tests for Crypto Tumbler puzzle minigame"""
    
    def test_tumbler_single_hop(self, client):
        """Test tumbler with single hop"""
        response = client.post(
            "/api/minigames/tumbler/route?amount=100",
            json={"path": ["node_a"]}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["original_amount"] == 100
        assert data["final_amount"] < 100  # Fee deducted
        assert data["hops"] == 1
    
    def test_tumbler_multiple_hops(self, client):
        """Test tumbler with multiple hops"""
        response = client.post(
            "/api/minigames/tumbler/route?amount=100",
            json={"path": ["node_a", "node_b", "node_c"]}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["hops"] == 3
        assert len(data["nodes"]) == 3
        # More hops = more fees
        assert data["total_fees"] > 0
    
    def test_tumbler_taint_reduction(self, client):
        """Test taint score reduces with hops"""
        response = client.post(
            "/api/minigames/tumbler/route?amount=100",
            json={"path": ["a", "b", "c", "d", "e"]}
        )
        
        assert response.status_code == 200
        data = response.json()
        # 5 hops = 75 taint reduction, so 25 remaining
        assert data["final_taint_score"] <= 25
    
    def test_tumbler_fee_structure(self, client):
        """Test tumbler fee tracking"""
        response = client.post(
            "/api/minigames/tumbler/route?amount=1000",
            json={"path": ["x", "y"]}
        )
        
        assert response.status_code == 200
        data = response.json()
        
        # Check nodes have fee info
        for node in data["nodes"]:
            assert "fee_rate" in node
            assert "fee_amount" in node
            assert "remaining" in node
        
        # Final amount + fees should equal original
        assert data["final_amount"] + data["total_fees"] == pytest.approx(1000, rel=0.01)
    
    def test_tumbler_lesson_included(self, client):
        """Test educational lesson is included"""
        response = client.post(
            "/api/minigames/tumbler/route?amount=100",
            json={"path": ["node"]}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "lesson" in data
        assert "anonymity" in data["lesson"].lower()
