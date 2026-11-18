"""FastAPI application entry point."""
from fastapi import FastAPI
from app.routes import users, items, health

app = FastAPI(title="Example API", version="1.0.0")

app.include_router(users.router, prefix="/api/v1")
app.include_router(items.router, prefix="/api/v1")
app.include_router(health.router)
