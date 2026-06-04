import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routers import auth, chat, prakriti

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")

settings = get_settings()

app = FastAPI(title="AyuRAG Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(prakriti.router)


@app.get("/health")
async def health():
    return {"status": "ok", "gemini": bool(settings.GOOGLE_API_KEY)}


@app.get("/")
async def root():
    return {"service": "ayurag-backend", "docs": "/docs"}
