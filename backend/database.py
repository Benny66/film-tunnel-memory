import sqlite3
from config import DB_PATH

def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    return conn

def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS tickets (
            id          TEXT PRIMARY KEY,
            name        TEXT NOT NULL,
            type        TEXT NOT NULL CHECK(type IN ('transit','cinema','performance','travel')),
            date        TEXT NOT NULL,
            story       TEXT,
            image_url   TEXT NOT NULL,
            audio_url   TEXT,
            created_at  TEXT NOT NULL,
            updated_at  TEXT NOT NULL
        )
    """)
    conn.execute("CREATE INDEX IF NOT EXISTS idx_tickets_date ON tickets(date)")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_tickets_type ON tickets(type)")
    conn.commit()
    conn.close()
