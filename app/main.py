"""
Red Team: Financial Defense - Main FastAPI Application
An educational fraud simulation game for cybersecurity pedagogy
"""
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse
from pathlib import Path
import json

from app.config import settings
from app.routers import game, phases, minigames

# Base directory
BASE_DIR = Path(__file__).resolve().parent.parent

# Initialize FastAPI app
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="An educational White Hat simulation for learning fraud defense",
)

# Mount static files
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

# Set up Jinja2 templates
templates = Jinja2Templates(directory=BASE_DIR / "app" / "templates")


def load_translations(lang: str) -> dict:
    """Load translation file for given language"""
    i18n_path = BASE_DIR / "app" / "i18n" / f"{lang}.json"
    if i18n_path.exists():
        with open(i18n_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}


# Add translations to template context
@app.middleware("http")
async def add_translations(request: Request, call_next):
    """Add language translations to request state"""
    # Get language from query param, cookie, or default
    lang = request.query_params.get("lang", settings.default_language)
    request.state.lang = lang
    request.state.translations = load_translations(lang)
    request.state.is_rtl = lang == "he"
    response = await call_next(request)
    return response


# Include routers
app.include_router(game.router, prefix="/api/game", tags=["game"])
app.include_router(phases.router, prefix="/api/phases", tags=["phases"])
app.include_router(minigames.router, prefix="/api/minigames", tags=["minigames"])


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """Render the main game page"""
    lang = getattr(request.state, "lang", settings.default_language)
    translations = getattr(request.state, "translations", {})
    is_rtl = getattr(request.state, "is_rtl", False)
    
    return templates.TemplateResponse(
        "game.html",
        {
            "request": request,
            "t": translations,
            "lang": lang,
            "is_rtl": is_rtl,
            "settings": settings,
        }
    )


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "app": settings.app_name}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
    )
