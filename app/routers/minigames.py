"""
Mini-games Router - Interactive game mechanics
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import random

router = APIRouter()


# ============== PHISHING BUILDER ==============

class PhishingEmail(BaseModel):
    """Phishing email configuration"""
    sender_address: str  # e.g., "support@bank.com" or "alert@secure-bank-update.com"
    subject_line: str    # e.g., "URGENT: ACCOUNT HACKED" or "Monthly Statement"
    payload_type: str    # "exe_attachment", "link", "macro_doc"


@router.post("/phishing/build")
async def build_phishing_email(email: PhishingEmail):
    """Build and test a phishing email against spam filters"""
    spam_score = 0
    analysis = []
    
    # Sender analysis (SPF/DKIM)
    if "@bank.com" in email.sender_address or "@paypal.com" in email.sender_address:
        spam_score += 40
        analysis.append({
            "check": "spf_dkim",
            "result": "fail",
            "reason": "Domain spoofing detected - SPF/DKIM fail",
            "score_added": 40
        })
    elif "secure" in email.sender_address or "update" in email.sender_address:
        spam_score += 15
        analysis.append({
            "check": "domain_reputation",
            "result": "suspicious",
            "reason": "Newly registered suspicious domain",
            "score_added": 15
        })
    else:
        analysis.append({
            "check": "spf_dkim",
            "result": "pass",
            "reason": "Domain authenticated",
            "score_added": 0
        })
    
    # Subject line analysis
    urgent_words = ["urgent", "hacked", "suspended", "verify", "immediately", "action required"]
    subject_lower = email.subject_line.lower()
    urgent_count = sum(1 for word in urgent_words if word in subject_lower)
    
    if urgent_count > 0:
        score_add = urgent_count * 15
        spam_score += score_add
        analysis.append({
            "check": "subject_urgency",
            "result": "high_spam_score",
            "reason": f"Found {urgent_count} urgency trigger words",
            "score_added": score_add
        })
    
    # Payload analysis
    if email.payload_type == "exe_attachment":
        spam_score += 100
        analysis.append({
            "check": "payload",
            "result": "blocked",
            "reason": "Executable attachment blocked by malware scanner",
            "score_added": 100
        })
    elif email.payload_type == "macro_doc":
        spam_score += 30
        analysis.append({
            "check": "payload",
            "result": "warning",
            "reason": "Macro-enabled document flagged",
            "score_added": 30
        })
    else:
        spam_score += 5
        analysis.append({
            "check": "payload",
            "result": "pass",
            "reason": "Link payload - low detection",
            "score_added": 5
        })
    
    # Determine outcome
    if spam_score >= 50:
        result = "quarantined"
        success_rate = 0
        heat_added = 30
    elif spam_score >= 25:
        result = "junk_folder"
        success_rate = 0.2
        heat_added = 15
    else:
        result = "inbox"
        success_rate = 0.7
        heat_added = 5
    
    return {
        "spam_score": spam_score,
        "result": result,
        "success_rate": success_rate,
        "heat_added": heat_added,
        "analysis": analysis,
        "lesson": "Filters look for urgency, domain reputation, and dangerous attachments"
    }


# ============== LEAKY BUCKET VISUALIZATION ==============

class LeakyBucketState(BaseModel):
    """Leaky bucket state for velocity tracking"""
    current_level: float = 0
    capacity: float = 10
    fill_rate: float = 1.0  # Requests per second
    drain_rate: float = 1.0  # Drain per second


@router.post("/velocity/tick")
async def leaky_bucket_tick(state: LeakyBucketState, requests_this_tick: int = 1):
    """Process one tick of the leaky bucket algorithm"""
    # Fill from requests
    new_level = state.current_level + requests_this_tick
    
    # Drain over time (1 second tick)
    new_level = max(0, new_level - state.drain_rate)
    
    # Check overflow
    overflow = new_level > state.capacity
    if overflow:
        new_level = state.capacity
    
    return {
        "previous_level": state.current_level,
        "requests_added": requests_this_tick,
        "drained": state.drain_rate,
        "current_level": new_level,
        "capacity": state.capacity,
        "overflow": overflow,
        "percentage_full": (new_level / state.capacity) * 100,
        "message": "ip_banned" if overflow else "continue"
    }


# ============== BEHAVIORAL BIOMETRICS ==============

class MouseMovement(BaseModel):
    """Mouse movement data point"""
    x: float
    y: float
    timestamp: float


class KeystrokeData(BaseModel):
    """Keystroke timing data"""
    key: str
    press_time: float
    release_time: float


class BiometricsData(BaseModel):
    """Behavioral biometrics submission"""
    mouse_movements: List[MouseMovement]
    keystrokes: List[KeystrokeData]


@router.post("/biometrics/analyze")
async def analyze_biometrics(data: BiometricsData):
    """Analyze behavioral biometrics for bot detection"""
    bot_score = 0
    analysis = []
    
    # Analyze mouse movements
    if len(data.mouse_movements) >= 2:
        # Check for straight lines (bot behavior)
        straight_line_count = 0
        for i in range(len(data.mouse_movements) - 1):
            p1 = data.mouse_movements[i]
            p2 = data.mouse_movements[i + 1]
            
            # Calculate if movement is perfectly straight
            dx = abs(p2.x - p1.x)
            dy = abs(p2.y - p1.y)
            
            if dx == 0 or dy == 0:  # Perfectly horizontal or vertical
                straight_line_count += 1
        
        straight_ratio = straight_line_count / (len(data.mouse_movements) - 1)
        if straight_ratio > 0.8:
            bot_score += 40
            analysis.append({
                "check": "mouse_paths",
                "result": "suspicious",
                "reason": f"{int(straight_ratio*100)}% straight line movements detected",
                "human_expected": "Curved, natural movements"
            })
        else:
            analysis.append({
                "check": "mouse_paths",
                "result": "human",
                "reason": "Natural curved movements detected"
            })
    
    # Analyze keystroke dynamics
    if len(data.keystrokes) >= 2:
        # Check for consistent timing (bot behavior)
        intervals = []
        for i in range(len(data.keystrokes) - 1):
            k1 = data.keystrokes[i]
            k2 = data.keystrokes[i + 1]
            interval = k2.press_time - k1.release_time
            intervals.append(interval)
        
        if intervals:
            avg_interval = sum(intervals) / len(intervals)
            variance = sum((i - avg_interval) ** 2 for i in intervals) / len(intervals)
            
            if variance < 0.001:  # Very consistent = bot
                bot_score += 40
                analysis.append({
                    "check": "keystroke_dynamics",
                    "result": "suspicious",
                    "reason": "Inhuman typing consistency detected",
                    "variance": variance,
                    "human_expected": "Variable typing speed"
                })
            else:
                analysis.append({
                    "check": "keystroke_dynamics",
                    "result": "human",
                    "reason": "Natural typing variance detected"
                })
        
        # Check for 0ms latency (instant typing)
        instant_typing = any(
            k.release_time - k.press_time < 0.01 
            for k in data.keystrokes
        )
        if instant_typing:
            bot_score += 30
            analysis.append({
                "check": "key_hold_time",
                "result": "suspicious",
                "reason": "Instant key press/release detected (0ms latency)"
            })
    
    # Determine result
    if bot_score >= 50:
        result = "bot_detected"
        heat_added = 50
    elif bot_score >= 25:
        result = "suspicious"
        heat_added = 20
    else:
        result = "human_verified"
        heat_added = 0
    
    return {
        "bot_score": bot_score,
        "result": result,
        "heat_added": heat_added,
        "analysis": analysis,
        "lesson": "Continuous authentication analyzes HOW you interact, not just WHAT you enter"
    }


# ============== SOCIAL ENGINEERING DIALOGUE ==============

class DialogueChoice(BaseModel):
    """Dialogue choice in social engineering"""
    node_id: str
    choice_id: str


# Dialogue tree for refund fraud
REFUND_DIALOGUE_TREE = {
    "start": {
        "text_en": "Support Agent: Hello! How can I help you today?",
        "text_he": "נציג שירות: שלום! איך אוכל לעזור לך היום?",
        "choices": [
            {"id": "polite", "text_en": "Hi, I have an issue with my order", "text_he": "היי, יש לי בעיה עם ההזמנה שלי", "next": "polite_path"},
            {"id": "angry", "text_en": "WHERE IS MY ORDER?!", "text_he": "איפה ההזמנה שלי?!", "next": "angry_path"},
        ]
    },
    "polite_path": {
        "text_en": "Agent: I'm sorry to hear that. Can you describe the issue?",
        "text_he": "נציג: מצטער לשמוע. תוכל לתאר את הבעיה?",
        "trust_bonus": 10,
        "choices": [
            {"id": "empty_box", "text_en": "The box arrived empty", "text_he": "הקופסה הגיעה ריקה", "next": "claim_review"},
            {"id": "not_arrived", "text_en": "Package never arrived", "text_he": "החבילה לא הגיעה", "next": "tracking_check"},
        ]
    },
    "angry_path": {
        "text_en": "Agent: I understand you're frustrated. Let me look into this.",
        "text_he": "נציג: אני מבין שאתה מתוסכל. תן לי לבדוק.",
        "trust_bonus": -15,
        "choices": [
            {"id": "demand", "text_en": "I demand a refund NOW!", "text_he": "אני דורש החזר עכשיו!", "next": "supervisor"},
            {"id": "calm", "text_en": "Sorry, I'm just worried. Can you help?", "text_he": "סליחה, אני פשוט מודאג. תוכל לעזור?", "next": "polite_path"},
        ]
    },
    "claim_review": {
        "text_en": "Agent: I see this is your 3rd return this month. Let me check with my supervisor.",
        "text_he": "נציג: אני רואה שזו ההחזרה השלישית שלך החודש. תן לי לבדוק עם המנהל.",
        "account_flag_check": True,
        "choices": [
            {"id": "wait", "text_en": "Sure, I'll wait", "text_he": "בטח, אחכה", "next": "outcome_wait"},
            {"id": "cancel", "text_en": "Actually, never mind", "text_he": "למעשה, תשכח מזה", "next": "outcome_cancel"},
        ]
    },
    "tracking_check": {
        "text_en": "Agent: Our tracking shows it was delivered. Can you check with neighbors?",
        "text_he": "נציג: המעקב שלנו מראה שזה נמסר. תוכל לבדוק עם השכנים?",
        "choices": [
            {"id": "insist", "text_en": "I checked everywhere, it's not here", "text_he": "בדקתי בכל מקום, זה לא פה", "next": "claim_review"},
            {"id": "found", "text_en": "Oh wait, let me check... found it!", "text_he": "רגע, תן לי לבדוק... מצאתי!", "next": "outcome_abort"},
        ]
    },
    "supervisor": {
        "text_en": "Supervisor: I see you've made several claims recently. This pattern has been flagged.",
        "text_he": "מנהל: אני רואה שהגשת כמה תביעות לאחרונה. הדפוס הזה סומן.",
        "policy_abuse_check": True,
        "outcome": "denied"
    },
    "outcome_wait": {
        "outcome": "random",  # 50/50 approved/denied based on account history
        "text_en": "Processing your claim...",
        "text_he": "מעבד את התביעה שלך..."
    },
    "outcome_cancel": {
        "outcome": "aborted",
        "text_en": "Claim cancelled.",
        "text_he": "התביעה בוטלה."
    },
    "outcome_abort": {
        "outcome": "aborted",
        "text_en": "Glad you found it! Is there anything else?",
        "text_he": "שמח שמצאת! יש משהו נוסף?"
    }
}


@router.get("/dialogue/refund/tree")
async def get_dialogue_tree():
    """Get the refund fraud dialogue tree"""
    return REFUND_DIALOGUE_TREE


@router.post("/dialogue/refund/choose")
async def make_dialogue_choice(choice: DialogueChoice, account_returns: int = 0):
    """Process a dialogue choice"""
    if choice.node_id not in REFUND_DIALOGUE_TREE:
        raise HTTPException(status_code=404, detail="Dialogue node not found")
    
    node = REFUND_DIALOGUE_TREE[choice.node_id]
    
    # Find the chosen option
    chosen = None
    for c in node.get("choices", []):
        if c["id"] == choice.choice_id:
            chosen = c
            break
    
    if not chosen:
        raise HTTPException(status_code=400, detail="Invalid choice")
    
    next_node_id = chosen.get("next")
    next_node = REFUND_DIALOGUE_TREE.get(next_node_id, {})
    
    # Check for outcome
    if "outcome" in next_node:
        if next_node["outcome"] == "random":
            # Account history affects outcome
            success_chance = max(0.1, 0.7 - (account_returns * 0.2))
            outcome = "approved" if random.random() < success_chance else "denied"
        else:
            outcome = next_node["outcome"]
        
        return {
            "outcome": outcome,
            "next_node": next_node,
            "lesson": "Companies track lifetime value and return history"
        }
    
    return {
        "next_node_id": next_node_id,
        "next_node": next_node,
        "trust_change": node.get("trust_bonus", 0)
    }


# ============== CRYPTO TUMBLER PUZZLE ==============

class TumblerRoute(BaseModel):
    """Crypto tumbler routing"""
    path: List[str]  # List of mixer node IDs


@router.post("/tumbler/route")
async def process_tumbler_route(route: TumblerRoute, amount: float):
    """Process crypto through tumbler nodes"""
    # Each node charges 1-3% fee
    remaining = amount
    fees_paid = 0
    taint_reduction = 0
    
    nodes_info = []
    for i, node_id in enumerate(route.path):
        fee_rate = 0.01 + (random.random() * 0.02)  # 1-3%
        fee = remaining * fee_rate
        fees_paid += fee
        remaining -= fee
        
        # Each hop reduces taint
        taint_reduction += 15
        
        nodes_info.append({
            "node": node_id,
            "hop": i + 1,
            "fee_rate": f"{fee_rate*100:.1f}%",
            "fee_amount": round(fee, 2),
            "remaining": round(remaining, 2),
            "taint_after": max(0, 100 - taint_reduction)
        })
    
    return {
        "success": True,
        "original_amount": amount,
        "final_amount": round(remaining, 2),
        "total_fees": round(fees_paid, 2),
        "fee_percentage": round((fees_paid / amount) * 100, 1),
        "final_taint_score": max(0, 100 - taint_reduction),
        "hops": len(route.path),
        "nodes": nodes_info,
        "lesson": "Anonymity costs money - each hop takes a cut"
    }
