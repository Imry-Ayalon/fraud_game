"""
Tests for the Economic Engine - Credits, ROI, and Transactions
"""
import pytest
from app.game.economics import EconomicEngine, Transaction
from app.config import CryptoType, settings


class TestTransaction:
    """Tests for Transaction model"""
    
    def test_transaction_creation(self):
        """Test creating a transaction"""
        t = Transaction(
            type="purchase",
            amount=-100,
            description="Test purchase",
            heat_cost=5
        )
        assert t.type == "purchase"
        assert t.amount == -100
        assert t.heat_cost == 5


class TestEconomicEngineBasics:
    """Basic economic engine tests"""
    
    def test_initial_state(self, economic_engine):
        """Test initial economic engine state"""
        assert economic_engine.credits == settings.starting_credits
        assert economic_engine.crypto_balance == 0.0
        assert economic_engine.crypto_type is None
        assert economic_engine.round_investment == 0
    
    def test_can_afford_true(self, economic_engine):
        """Test can_afford returns True when sufficient credits"""
        assert economic_engine.can_afford(100) is True
    
    def test_can_afford_false(self, economic_engine):
        """Test can_afford returns False when insufficient credits"""
        assert economic_engine.can_afford(10000) is False
    
    def test_can_afford_exact_amount(self, economic_engine):
        """Test can_afford with exact amount"""
        assert economic_engine.can_afford(settings.starting_credits) is True
        assert economic_engine.can_afford(settings.starting_credits + 1) is False


class TestSpending:
    """Tests for spending credits"""
    
    def test_spend_success(self, economic_engine):
        """Test successful spending"""
        initial = economic_engine.credits
        result = economic_engine.spend(100, "Test purchase")
        
        assert result["success"] is True
        assert result["spent"] == 100
        assert result["remaining"] == initial - 100
        assert economic_engine.round_investment == 100
    
    def test_spend_insufficient_credits(self, economic_engine):
        """Test spending with insufficient credits"""
        result = economic_engine.spend(10000, "Too expensive")
        
        assert result["success"] is False
        assert result["error"] == "insufficient_credits"
        assert result["required"] == 10000
    
    def test_spend_tracks_heat(self, economic_engine):
        """Test spending tracks heat cost"""
        result = economic_engine.spend(100, "Risky purchase", heat_cost=10)
        
        assert result["success"] is True
        assert len(economic_engine.transactions) == 1
        assert economic_engine.transactions[0].heat_cost == 10
    
    def test_multiple_spends_accumulate(self, economic_engine):
        """Test multiple spends accumulate in round investment"""
        economic_engine.spend(50, "Item 1")
        economic_engine.spend(75, "Item 2")
        economic_engine.spend(25, "Item 3")
        
        assert economic_engine.round_investment == 150


class TestEarning:
    """Tests for earning credits"""
    
    def test_earn_success(self, economic_engine):
        """Test earning credits"""
        initial = economic_engine.credits
        result = economic_engine.earn(200, "Successful operation")
        
        assert result["success"] is True
        assert result["earned"] == 200
        assert result["total"] == initial + 200
    
    def test_earn_creates_transaction(self, economic_engine):
        """Test earning creates transaction record"""
        economic_engine.earn(100, "Test earnings")
        
        assert len(economic_engine.transactions) == 1
        assert economic_engine.transactions[0].type == "earnings"
        assert economic_engine.transactions[0].amount == 100


class TestCryptoExchange:
    """Tests for cryptocurrency exchange"""
    
    def test_btc_exchange(self, economic_engine):
        """Test Bitcoin exchange - traceable, no fee, adds heat"""
        result = economic_engine.exchange_to_crypto(100, CryptoType.BTC)
        
        assert result["success"] is True
        assert result["credits_spent"] == 100
        assert result["crypto_received"] == 100.0  # No fee
        assert result["fee"] == 0
        assert result["heat_added"] == 15
        assert economic_engine.crypto_type == CryptoType.BTC
    
    def test_xmr_exchange(self, economic_engine):
        """Test Monero exchange - private, 10% fee, no heat"""
        result = economic_engine.exchange_to_crypto(100, CryptoType.XMR)
        
        assert result["success"] is True
        assert result["credits_spent"] == 100
        assert result["crypto_received"] == 90.0  # 10% fee
        assert result["fee"] == 10
        assert result["heat_added"] == 0
        assert economic_engine.crypto_type == CryptoType.XMR
    
    def test_exchange_insufficient_credits(self, economic_engine):
        """Test exchange with insufficient credits"""
        result = economic_engine.exchange_to_crypto(10000, CryptoType.BTC)
        
        assert result["success"] is False
        assert result["error"] == "insufficient_credits"
    
    def test_exchange_updates_balances(self, economic_engine):
        """Test exchange updates crypto balance"""
        initial_credits = economic_engine.credits
        economic_engine.exchange_to_crypto(100, CryptoType.XMR)
        
        assert economic_engine.credits == initial_credits - 100
        assert economic_engine.crypto_balance == 90.0


class TestPenalties:
    """Tests for penalty mechanics"""
    
    def test_apply_penalty_default(self, rich_player_engine):
        """Test applying default penalty (50%)"""
        rich_player_engine.credits = 1000
        result = rich_player_engine.apply_penalty()
        
        assert result["penalty"] == 500
        assert result["remaining"] == 500
    
    def test_apply_penalty_custom(self, rich_player_engine):
        """Test applying custom penalty percentage"""
        rich_player_engine.credits = 1000
        result = rich_player_engine.apply_penalty(percentage=0.3)
        
        assert result["penalty"] == 300
        assert result["remaining"] == 700
    
    def test_apply_penalty_minimum(self, economic_engine):
        """Test minimum penalty amount"""
        economic_engine.credits = 50
        result = economic_engine.apply_penalty(minimum=100)
        
        # Penalty is 100 (minimum) but capped at available
        assert result["penalty"] == 100
        assert result["remaining"] == 0
    
    def test_penalty_bankruptcy_detection(self, economic_engine):
        """Test bankruptcy detection after penalty"""
        economic_engine.credits = 100
        result = economic_engine.apply_penalty()
        
        assert result["remaining"] == 0
        assert result["bankrupt"] is True


class TestHaircut:
    """Tests for grey market haircut mechanic"""
    
    def test_haircut_default(self, economic_engine):
        """Test applying haircut to item sale"""
        initial = economic_engine.credits
        result = economic_engine.apply_haircut(100, 0.30)
        
        assert result["original_value"] == 100
        assert result["haircut"] == 30
        assert result["final_value"] == 70
        assert economic_engine.credits == initial + 70
    
    def test_haircut_high_percentage(self, economic_engine):
        """Test high haircut percentage"""
        result = economic_engine.apply_haircut(100, 0.50)
        
        assert result["final_value"] == 50
        assert result["haircut_percentage"] == 50


class TestROICalculation:
    """Tests for ROI calculation"""
    
    def test_roi_zero_investment(self, economic_engine):
        """Test ROI with zero investment"""
        result = economic_engine.calculate_roi()
        
        assert result["roi"] == 0
        assert result["investment"] == 0
    
    def test_roi_positive(self, economic_engine):
        """Test positive ROI"""
        economic_engine.spend(100, "Investment")
        economic_engine.earn(200, "Return")
        
        result = economic_engine.calculate_roi()
        
        assert result["investment"] == 100
        assert result["earnings"] == 200
        assert result["profit"] == 100
        assert result["roi_percentage"] == 100.0  # 100% ROI
    
    def test_roi_negative(self, economic_engine):
        """Test negative ROI"""
        economic_engine.spend(200, "Investment")
        economic_engine.earn(100, "Small return")
        
        result = economic_engine.calculate_roi()
        
        assert result["profit"] == -100
        assert result["roi_percentage"] == -50.0


class TestSunkCostDecision:
    """Tests for sunk cost trap mechanic"""
    
    def test_sunk_cost_decision_structure(self, economic_engine):
        """Test sunk cost decision returns proper structure"""
        economic_engine.spend(200, "Investment")
        result = economic_engine.sunk_cost_decision(85, 500)
        
        assert "current_investment" in result
        assert "options" in result
        assert "abort" in result["options"]
        assert "push" in result["options"]
    
    def test_sunk_cost_abort_option(self, economic_engine):
        """Test abort option in sunk cost decision"""
        economic_engine.spend(200, "Investment")
        result = economic_engine.sunk_cost_decision(85, 500)
        
        abort = result["options"]["abort"]
        assert abort["loss"] == 200
        assert abort["certainty"] == "100%"
    
    def test_sunk_cost_push_option(self, economic_engine):
        """Test push option in sunk cost decision"""
        economic_engine.spend(200, "Investment")
        result = economic_engine.sunk_cost_decision(85, 500)
        
        push = result["options"]["push"]
        assert push["potential_payout"] == 500
        assert push["potential_profit"] == 300


class TestBankruptcy:
    """Tests for bankruptcy detection"""
    
    def test_not_bankrupt_with_credits(self, economic_engine):
        """Test not bankrupt when having credits"""
        assert economic_engine.is_bankrupt() is False
    
    def test_not_bankrupt_with_crypto(self):
        """Test not bankrupt when having crypto only"""
        engine = EconomicEngine(credits=0, crypto_balance=100.0)
        assert engine.is_bankrupt() is False
    
    def test_bankrupt_with_nothing(self):
        """Test bankrupt when no credits or crypto"""
        engine = EconomicEngine(credits=0, crypto_balance=0.0)
        assert engine.is_bankrupt() is True


class TestResetAndSummary:
    """Tests for reset and summary functions"""
    
    def test_reset_round(self, economic_engine):
        """Test resetting round tracking"""
        economic_engine.spend(100, "Test")
        economic_engine.earn(50, "Test")
        
        economic_engine.reset_round()
        
        assert economic_engine.round_investment == 0
        assert economic_engine.transactions == []
    
    def test_get_summary(self, economic_engine):
        """Test getting economic summary"""
        summary = economic_engine.get_summary()
        
        assert "credits" in summary
        assert "crypto_balance" in summary
        assert "round_investment" in summary
        assert "bankrupt" in summary
