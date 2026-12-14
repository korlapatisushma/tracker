from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import secrets
import sqlite3
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

try:
    from backend.ml_coach import generate_ml_recommendation
except ImportError:
    from ml_coach import generate_ml_recommendation

DB_PATH = (
    Path("/tmp/levelup.db")
    if os.environ.get("VERCEL")
    else Path(__file__).resolve().parent / "levelup.db"
)

app = FastAPI(title="LevelUp 2027 API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_conn() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS user_state (
                user_id TEXT PRIMARY KEY,
                state_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                username TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def _hash_password(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000
    ).hex()


@app.on_event("startup")
def on_startup() -> None:
    init_db()


class StatePayload(BaseModel):
    state: dict[str, Any]


class AuthPayload(BaseModel):
    username: str
    password: str


@app.post("/api/auth/register")
def register_user(payload: AuthPayload) -> dict[str, Any]:
    init_db()
    username = payload.username.strip().lower()
    if len(username) < 3 or len(payload.password) < 4:
        raise HTTPException(
            status_code=400,
            detail="Username must be >= 3 chars and password >= 4 chars.",
        )
    salt = secrets.token_hex(16)
    pw_hash = _hash_password(payload.password, salt)
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        existing = conn.execute(
            "SELECT username FROM users WHERE username = ?", (username,)
        ).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="Username already exists.")
        conn.execute(
            "INSERT INTO users (username, password_hash, salt, created_at) VALUES (?, ?, ?, ?)",
            (username, pw_hash, salt, now),
        )
        conn.commit()
    return {"ok": True, "username": username}


@app.post("/api/auth/login")
def login_user(payload: AuthPayload) -> dict[str, Any]:
    init_db()
    username = payload.username.strip().lower()
    with get_conn() as conn:
        row = conn.execute(
            "SELECT password_hash, salt FROM users WHERE username = ?", (username,)
        ).fetchone()
    if not row:
        raise HTTPException(status_code=401, detail="Invalid username or password.")
    if _hash_password(payload.password, row["salt"]) != row["password_hash"]:
        raise HTTPException(status_code=401, detail="Invalid username or password.")
    return {"ok": True, "username": username}


@app.get("/")
def root() -> dict[str, str]:
    return {
        "service": "LevelUp 2027 API",
        "status": "ok",
        "docs": "/docs",
        "health": "/api/health",
        "frontend": "http://localhost:5173/",
    }


@app.get("/api/health")
def health() -> dict[str, str]:
    init_db()
    return {"status": "ok", "database": "sqlite", "db_file": str(DB_PATH.name)}


@app.get("/api/state")
def get_state(user_id: str = "default") -> dict[str, Any]:
    init_db()
    with get_conn() as conn:
        row = conn.execute(
            "SELECT state_json, updated_at FROM user_state WHERE user_id = ?",
            (user_id,),
        ).fetchone()
    if not row:
        return {"found": False, "state": None, "updated_at": None}
    return {
        "found": True,
        "state": json.loads(row["state_json"]),
        "updated_at": row["updated_at"],
    }


@app.put("/api/state")
def save_state(payload: StatePayload, user_id: str = "default") -> dict[str, Any]:
    init_db()
    now = datetime.now(timezone.utc).isoformat()
    serialized = json.dumps(payload.state)
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO user_state (user_id, state_json, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                state_json = excluded.state_json,
                updated_at = excluded.updated_at
            """,
            (user_id, serialized, now),
        )
        conn.commit()
    return {"saved": True, "updated_at": now}


@app.post("/api/ml-recommend")
def ml_recommend(payload: StatePayload) -> dict[str, Any]:
    return generate_ml_recommendation(payload.state)

