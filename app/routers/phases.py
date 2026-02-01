"""
Phases Router - Handles the 4 game phases
"""
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from typing import Optional, List
from pathlib import Path

from app.config import (
    settings, GamePhase, PlayerLevel, CryptoType, 
    ProxyType, MARKETPLACE_ITEMS
)

router = APIRouter()

BASE_DIR = Path(__file__).resolve().parent.parent.parent
templates = Jinja2Templates(directory=BASE_DIR / "app" / "templates")


# ============== PHASE 1: RECONNAISSANCE ==============

class TorConnectionRequest(BaseModel):
    """Request to establish Tor connection"""
    patience_cost: int = 10  # Patience points used for connection


class CryptoExchangeRequest(BaseModel):
    """Request to exchange credits for crypto"""
    crypto_type: CryptoType
    amount: int


class PurchaseRequest(BaseModel):
    """Request to purchase marketplace item"""
    item_id: str
    quantity: int = 1


@router.post("/recon/tor-connect")
async def tor_connect(request: TorConnectionRequest):
    """Simulate Tor connection establishment"""
    import random
    
    # Simulate connection stages
    stages = [
        {"node": "guard", "status": "connecting", "latency": random.randint(200, 500)},
        {"node": "middle", "status": "routing", "latency": random.randint(300, 700)},
        {"node": "exit", "status": "established", "latency": random.randint(400, 900)},
    ]
    
    total_latency = sum(s["latency"] for s in stages)
    
    return {
        "success": True,
        "stages": stages,
        "total_latency_ms": total_latency,
        "patience_cost": request.patience_cost,
        "message": "tor_connected"
    }


@router.post("/recon/generate-pgp")
async def generate_pgp():
    """Generate PGP key pair (simulated)"""
    import secrets
    
    # Generate fake but realistic-looking key fingerprints
    public_key = secrets.token_hex(20).upper()
    private_key = secrets.token_hex(32).upper()
    
    return {
        "success": True,
        "public_key_fingerprint": f"PGP: {public_key[:4]} {public_key[4:8]} {public_key[8:12]}...",
        "private_key_hint": f"KEEP SECRET: ...{private_key[-8:]}",
        "warning": "lose_key_lose_wallet",
        "message": "pgp_generated"
    }


@router.post("/recon/crypto-exchange")
async def crypto_exchange(request: CryptoExchangeRequest):
    """Exchange credits for cryptocurrency"""
    if request.amount <= 0:
        raise HTTPException(status_code=400, detail="Invalid amount")
    
    # Calculate based on crypto type
    if request.crypto_type == CryptoType.BTC:
        # Bitcoin: traceable, no fee, adds heat
        crypto_amount = request.amount
        fee = 0
        heat_added = 15
    else:  # XMR
        # Monero: private, 10% fee, no heat
        fee = int(request.amount * 0.10)
        crypto_amount = request.amount - fee
        heat_added = 0
    
    return {
        "success": True,
        "crypto_type": request.crypto_type,
        "credits_spent": request.amount,
        "crypto_received": crypto_amount,
        "fee": fee,
        "heat_added": heat_added,
        "message": f"exchanged_to_{request.crypto_type.value}"
    }


@router.get("/recon/marketplace")
async def get_marketplace(level: str = "script_kiddie"):
    """Get available marketplace items for player level"""
    level_order = [PlayerLevel.SCRIPT_KIDDIE, PlayerLevel.INTERMEDIATE, PlayerLevel.APT]
    player_level_idx = level_order.index(PlayerLevel(level))
    
    available_items = {}
    for item_id, item in MARKETPLACE_ITEMS.items():
        item_level_idx = level_order.index(PlayerLevel(item["level_required"]))
        if item_level_idx <= player_level_idx:
            available_items[item_id] = item
    
    return {"items": available_items, "player_level": level}


@router.post("/recon/purchase")
async def purchase_item(request: PurchaseRequest):
    """Purchase item from marketplace"""
    if request.item_id not in MARKETPLACE_ITEMS:
        raise HTTPException(status_code=404, detail="Item not found")
    
    item = MARKETPLACE_ITEMS[request.item_id]
    total_cost = item["cost"] * request.quantity
    heat_added = item["heat_percentage"]
    
    return {
        "success": True,
        "item": item,
        "quantity": request.quantity,
        "total_cost": total_cost,
        "heat_added": heat_added,
        "message": f"purchased_{request.item_id}"
    }


# ============== PHASE 2: TESTING ==============

class VelocityTestRequest(BaseModel):
    """Request for velocity check simulation"""
    attempts_per_second: float
    total_attempts: int


class CardTestRequest(BaseModel):
    """Request for card testing"""
    card_id: str
    test_amount: float = 1.0


@router.post("/testing/velocity-check")
async def velocity_check(request: VelocityTestRequest):
    """Simulate velocity limit check (Leaky Bucket)"""
    # Leaky bucket parameters
    bucket_capacity = 10  # Max requests before overflow
    drain_rate = 1.0  # Requests drained per second
    
    fill_rate = request.attempts_per_second
    time_to_complete = request.total_attempts / fill_rate if fill_rate > 0 else float('inf')
    
    # Calculate if bucket overflows
    peak_level = min(request.total_attempts, (fill_rate - drain_rate) * time_to_complete)
    
    if peak_level > bucket_capacity:
        return {
            "success": False,
            "overflow": True,
            "bucket_level": bucket_capacity,
            "heat_added": 100,  # Instant ban
            "message": "velocity_exceeded_ip_banned",
            "recommendation": "low_and_slow"
        }
    
    return {
        "success": True,
        "overflow": False,
        "bucket_level": peak_level,
        "time_elapsed": time_to_complete,
        "heat_added": int(peak_level * 5),
        "message": "velocity_passed"
    }


@router.post("/testing/card-test")
async def card_test(request: CardTestRequest):
    """Simulate card testing ($1 donation test)"""
    import random
    
    # Random outcome
    roll = random.random()
    
    if roll < 0.3:
        # Card is valid
        return {
            "success": True,
            "result": "approved",
            "heat_added": 5,
            "message": "card_valid"
        }
    elif roll < 0.7:
        # Soft decline
        return {
            "success": False,
            "result": "soft_decline",
            "heat_added": 20,
            "message": "soft_decline_warning",
            "consecutive_declines": 1
        }
    else:
        # Hard decline
        return {
            "success": False,
            "result": "hard_decline",
            "heat_added": 50,
            "message": "hard_decline_account_locked"
        }


# ============== PHASE 3: EVASION ==============

class FingerprintConfig(BaseModel):
    """Device fingerprint configuration"""
    ip_country: str
    billing_country: str
    user_agent: str
    timezone: str
    canvas_spoofed: bool = False


class ProxySelectRequest(BaseModel):
    """Proxy selection request"""
    proxy_type: ProxyType


@router.post("/evasion/check-fingerprint")
async def check_fingerprint(config: FingerprintConfig):
    """Check device fingerprint for mismatches"""
    heat_added = 0
    mismatches = []
    
    # IP vs Billing country mismatch
    if config.ip_country != config.billing_country:
        heat_added += 50
        mismatches.append({
            "type": "geo_mismatch",
            "expected": config.billing_country,
            "actual": config.ip_country,
            "heat": 50
        })
    
    # User Agent inconsistencies
    if "iPhone" in config.user_agent and "mouse" in config.user_agent.lower():
        heat_added += 30
        mismatches.append({
            "type": "ua_inconsistency",
            "detail": "iPhone UA with mouse behavior",
            "heat": 30
        })
    
    # Timezone mismatch (simplified)
    # In real implementation, would check IP geolocation vs timezone
    if not config.canvas_spoofed:
        heat_added += 10
        mismatches.append({
            "type": "canvas_fingerprint",
            "detail": "Canvas hash matches known attacker",
            "heat": 10
        })
    
    return {
        "passed": len(mismatches) == 0,
        "heat_added": heat_added,
        "mismatches": mismatches,
        "message": "fingerprint_clean" if not mismatches else "fingerprint_suspicious"
    }


@router.post("/evasion/select-proxy")
async def select_proxy(request: ProxySelectRequest):
    """Select and configure proxy type"""
    if request.proxy_type == ProxyType.DATACENTER:
        return {
            "proxy_type": "datacenter",
            "cost": 10,
            "base_heat": 40,
            "stability": 0.95,
            "detection_risk": "high",
            "message": "datacenter_proxy_configured"
        }
    else:
        return {
            "proxy_type": "residential",
            "cost": 200,
            "base_heat": 0,
            "stability": 0.7,  # Can die mid-operation
            "detection_risk": "low",
            "message": "residential_proxy_configured"
        }


class CookieImportRequest(BaseModel):
    """Cookie import request"""
    ttl_seconds: int = 300  # 5 minutes default


@router.post("/evasion/import-cookies")
async def import_cookies(request: CookieImportRequest):
    """Import session cookies with TTL"""
    return {
        "success": True,
        "session_hijack": True,
        "ttl_remaining": request.ttl_seconds,
        "bypasses_2fa": True,
        "heat_added": 0,  # Session hijacking is stealthy
        "message": "cookies_imported"
    }


# ============== PHASE 4: LAUNDERING ==============

class CheckoutRequest(BaseModel):
    """Gift card checkout request"""
    amount: int
    current_heat: int
    velocity_score: int = 0
    geo_score: int = 0
    device_score: int = 0
    behavior_score: int = 0


@router.post("/laundering/checkout")
async def final_checkout(request: CheckoutRequest):
    """Final boss - aggregated risk check at checkout"""
    import random
    
    # Calculate final risk score (weighted sum)
    # High security target for gift cards
    risk_score = (
        0.1 * request.velocity_score +
        0.2 * request.geo_score +
        0.3 * request.device_score +
        0.3 * request.behavior_score +
        0.1 * request.current_heat
    )
    
    # Normalize to 0-100
    risk_score = min(100, int(risk_score))
    
    if risk_score < 30:
        return {
            "result": "approved",
            "amount": request.amount,
            "risk_score": risk_score,
            "message": "transaction_approved"
        }
    elif risk_score < 70:
        # Manual review trap
        return {
            "result": "manual_review",
            "amount": request.amount,
            "risk_score": risk_score,
            "wait_risk": 0.4,  # 40% chance of detection if waiting
            "message": "order_pending_review"
        }
    else:
        return {
            "result": "declined",
            "amount": request.amount,
            "risk_score": risk_score,
            "account_locked": True,
            "message": "transaction_declined_account_locked"
        }


class GreyMarketSaleRequest(BaseModel):
    """Grey market sale request"""
    item_value: int
    item_type: str  # "gift_card" or "game_key"


@router.post("/laundering/grey-market")
async def grey_market_sale(request: GreyMarketSaleRequest):
    """Sell items on grey market with haircut"""
    # Haircut percentages
    haircut_rates = {
        "gift_card": 0.30,  # 30% loss
        "game_key": 0.40,   # 40% loss
    }
    
    haircut = haircut_rates.get(request.item_type, 0.35)
    final_value = int(request.item_value * (1 - haircut))
    
    return {
        "success": True,
        "original_value": request.item_value,
        "haircut_percentage": int(haircut * 100),
        "final_value": final_value,
        "loss": request.item_value - final_value,
        "message": "sold_on_grey_market",
        "lesson": "crime_inefficiency"
    }
