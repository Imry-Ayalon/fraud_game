# Red Team: Financial Defense

An educational fraud simulation game for cybersecurity pedagogy, designed for gifted students aged 10-12.

## Overview

Students act as "White Hat" penetration testers for the Global Cyber Defense Alliance, learning about fraud defense by simulating the attacker's perspective in a safe, controlled environment.

## Features

### Four-Phase Fraud Lifecycle

1. **Reconnaissance**: Access the Dark Web via Tor, set up PGP encryption, exchange currency (BTC/XMR), and browse the marketplace
2. **Testing**: Navigate velocity limits, test cards, and evade behavioral biometrics
3. **Evasion**: Configure device fingerprints, select proxy infrastructure, import session cookies
4. **Laundering**: Complete checkout, attempt refund fraud, sell on grey market, use crypto tumbler

### Core Mechanics

- **Risk/Heat Meter**: Real-time fraud detection scoring with variable weights
- **High Stakes Economics**: Sunk cost decisions, raid probability, bankruptcy risk
- **Progression System**: Script Kiddie → Intermediate → APT
- **Blue Team Debrief**: Write defense rules after getting caught

### Bilingual Support

- Full English and Hebrew (RTL) support
- Language toggle persisted in localStorage
- All game text, tooltips, and instructions translated

## Tech Stack

- **Frontend**: HTMX + Tailwind CSS + Vanilla JavaScript
- **Backend**: Python 3.11 + FastAPI
- **Config**: Pydantic Settings
- **State**: Browser localStorage (no server-side user data)

## Local Development

### Prerequisites

- Python 3.11+
- pip

### Setup

```bash
# Clone repository
git clone <repo-url>
cd fraud_game

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn app.main:app --reload
```

Open http://localhost:8000 in your browser.

### With Docker

```bash
docker-compose up --build
```

## Deployment

See [deploy/DEPLOY.md](deploy/DEPLOY.md) for EC2 deployment instructions.

### Quick Deploy Summary

- **Instance**: EC2 t3.small (2 vCPU, 2 GiB)
- **Region**: eu-central-1
- **OS**: Amazon Linux 2023
- **Web Server**: Nginx + Gunicorn + Uvicorn
- **SSL**: Let's Encrypt

## Project Structure

```
fraud_game/
├── app/
│   ├── main.py              # FastAPI application
│   ├── config.py            # Pydantic settings
│   ├── game/                # Game engine modules
│   │   ├── engine.py        # State machine
│   │   ├── heat_meter.py    # Risk calculation
│   │   ├── economics.py     # Credits, ROI
│   │   └── progression.py   # Level system
│   ├── routers/             # API endpoints
│   ├── i18n/                # Translations
│   │   ├── en.json
│   │   └── he.json
│   └── templates/           # Jinja2 templates
├── static/
│   ├── css/                 # Terminal theme, RTL
│   └── js/                  # Mini-game modules
├── deploy/                  # Deployment configs
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
└── requirements.txt
```

## Educational Purpose

This game teaches:

- **Systems Thinking**: Balance multiple variables simultaneously
- **Risk Assessment**: Probabilistic reasoning with the Heat Meter
- **Digital Footprint**: How online actions leave traces
- **Defense Mindset**: Blue Team debrief flips perspective

## Privacy & Safety

- **No user data stored** on server
- **No PII collected**
- All game state in browser localStorage
- Designed as educational simulation, not criminal instruction

## License

Educational use only.

## Credits

Designed for the Global Cyber Defense Alliance Training Program.
