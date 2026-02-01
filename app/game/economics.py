"""
Economic Engine - Credits, ROI, and High Stakes Mechanics
"""
from typing import Dict, Any, Optional
from pydantic import BaseModel
from app.config import settings, CryptoType


class Transaction(BaseModel):
    """Record of a financial transaction"""
    type: str  # "purchase", "exchange", "earnings", "penalty", "fee"
    amount: int
    description: str
    heat_cost: int = 0


class EconomicEngine:
    """
    Handles all economic calculations:
    - Credit management
    - Crypto exchange (BTC vs XMR)
    - ROI calculations
    - Sunk cost trap mechanics
    - Bankruptcy detection
    """
    
    def __init__(self, credits: int = 0, crypto_balance: float = 0.0):
        self.credits = credits
        self.crypto_balance = crypto_balance
        self.crypto_type: Optional[CryptoType] = None
        self.round_investment = 0
        self.transactions: list[Transaction] = []
    
    def can_afford(self, amount: int) -> bool:
        """Check if player can afford a purchase"""
        return self.credits >= amount
    
    def spend(self, amount: int, description: str, heat_cost: int = 0) -> Dict[str, Any]:
        """Spend credits on a purchase"""
        if not self.can_afford(amount):
            return {
                "success": False,
                "error": "insufficient_credits",
                "required": amount,
                "available": self.credits
            }
        
        self.credits -= amount
        self.round_investment += amount
        
        self.transactions.append(Transaction(
            type="purchase",
            amount=-amount,
            description=description,
            heat_cost=heat_cost
        ))
        
        return {
            "success": True,
            "spent": amount,
            "remaining": self.credits,
            "round_investment": self.round_investment
        }
    
    def earn(self, amount: int, description: str) -> Dict[str, Any]:
        """Earn credits from a successful operation"""
        self.credits += amount
        
        self.transactions.append(Transaction(
            type="earnings",
            amount=amount,
            description=description
        ))
        
        return {
            "success": True,
            "earned": amount,
            "total": self.credits
        }
    
    def exchange_to_crypto(self, amount: int, crypto_type: CryptoType) -> Dict[str, Any]:
        """
        Exchange credits for cryptocurrency
        
        BTC: Traceable, no fee, +15 Heat
        XMR (Monero): Private, 10% fee, 0 Heat
        """
        if not self.can_afford(amount):
            return {"success": False, "error": "insufficient_credits"}
        
        if crypto_type == CryptoType.BTC:
            crypto_amount = float(amount)
            fee = 0
            heat_added = 15
            description = "Bitcoin exchange - traceable"
        else:  # XMR
            fee = int(amount * 0.10)
            crypto_amount = float(amount - fee)
            heat_added = 0
            description = "Monero exchange - private"
        
        self.credits -= amount
        self.crypto_balance += crypto_amount
        self.crypto_type = crypto_type
        
        self.transactions.append(Transaction(
            type="exchange",
            amount=-amount,
            description=description,
            heat_cost=heat_added
        ))
        
        return {
            "success": True,
            "credits_spent": amount,
            "fee": fee,
            "crypto_received": crypto_amount,
            "crypto_type": crypto_type.value,
            "heat_added": heat_added,
            "remaining_credits": self.credits,
            "crypto_balance": self.crypto_balance
        }
    
    def apply_penalty(self, percentage: float = 0.5, minimum: int = 100) -> Dict[str, Any]:
        """Apply penalty (e.g., when busted)"""
        penalty = max(minimum, int(self.credits * percentage))
        self.credits = max(0, self.credits - penalty)
        
        self.transactions.append(Transaction(
            type="penalty",
            amount=-penalty,
            description="Busted - asset seizure"
        ))
        
        return {
            "penalty": penalty,
            "remaining": self.credits,
            "bankrupt": self.is_bankrupt()
        }
    
    def apply_haircut(self, item_value: int, haircut_percentage: float) -> Dict[str, Any]:
        """
        Apply grey market haircut to item sale
        E.g., $100 gift card sells for $70 (30% haircut)
        """
        loss = int(item_value * haircut_percentage)
        final_value = item_value - loss
        
        self.earn(final_value, f"Grey market sale ({int(haircut_percentage*100)}% haircut)")
        
        return {
            "original_value": item_value,
            "haircut": loss,
            "final_value": final_value,
            "haircut_percentage": int(haircut_percentage * 100),
            "lesson": "The inefficiency of crime - you never get face value"
        }
    
    def calculate_roi(self) -> Dict[str, Any]:
        """Calculate Return on Investment for current round"""
        if self.round_investment == 0:
            return {"roi": 0, "investment": 0, "earnings": 0}
        
        # Sum earnings from this round
        round_earnings = sum(
            t.amount for t in self.transactions 
            if t.type == "earnings"
        )
        
        roi = ((round_earnings - self.round_investment) / self.round_investment) * 100
        
        return {
            "investment": self.round_investment,
            "earnings": round_earnings,
            "profit": round_earnings - self.round_investment,
            "roi_percentage": round(roi, 1)
        }
    
    def sunk_cost_decision(self, heat_level: int, potential_payout: int) -> Dict[str, Any]:
        """
        Present the sunk cost trap decision
        
        At high heat (85%+), player must decide:
        - Abort: Lose investment, keep remaining credits
        - Push: Risk everything for potential payout
        """
        abort_loss = self.round_investment
        push_win = potential_payout - self.round_investment
        
        # Calculate bust probability at this heat level
        bust_probability = min(0.95, (heat_level - 50) / 50) if heat_level > 50 else 0.05
        
        # Expected value calculation
        push_ev = (push_win * (1 - bust_probability)) - (self.credits * bust_probability)
        
        return {
            "current_investment": self.round_investment,
            "current_credits": self.credits,
            "heat_level": heat_level,
            "options": {
                "abort": {
                    "action": "abort",
                    "loss": abort_loss,
                    "remaining_credits": self.credits,
                    "certainty": "100%"
                },
                "push": {
                    "action": "push",
                    "potential_payout": potential_payout,
                    "potential_profit": push_win,
                    "bust_probability": f"{int(bust_probability * 100)}%",
                    "expected_value": round(push_ev, 0),
                    "if_bust_lose": self.credits + abort_loss
                }
            },
            "lesson": "The sunk cost fallacy - past investments shouldn't affect future decisions"
        }
    
    def is_bankrupt(self) -> bool:
        """Check if player is bankrupt"""
        return self.credits <= 0 and self.crypto_balance <= 0
    
    def reset_round(self):
        """Reset round-specific tracking"""
        self.round_investment = 0
        self.transactions = []
    
    def get_summary(self) -> Dict[str, Any]:
        """Get economic summary"""
        return {
            "credits": self.credits,
            "crypto_balance": self.crypto_balance,
            "crypto_type": self.crypto_type.value if self.crypto_type else None,
            "round_investment": self.round_investment,
            "transaction_count": len(self.transactions),
            "bankrupt": self.is_bankrupt()
        }
