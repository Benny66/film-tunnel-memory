import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends, Query, Request
from typing import Optional
from database import get_db
from auth import verify_token
from models.schemas import (
    TicketCreate, TicketUpdate, TicketResponse,
    TicketListResponse, StatsResponse, UploadTokenResponse,
)
from config import QINIU_ACCESS_KEY, QINIU_SECRET_KEY, QINIU_BUCKET, QINIU_DOMAIN

router = APIRouter()


def _row_to_ticket(row) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "type": row["type"],
        "date": row["date"],
        "story": row["story"],
        "imageUrl": row["image_url"],
        "audioUrl": row["audio_url"],
        "createdAt": row["created_at"],
        "updatedAt": row["updated_at"],
    }


@router.get("/tickets", response_model=TicketListResponse)
async def list_tickets(request: Request, type: Optional[str] = Query(None), _=Depends(verify_token)):
    db = get_db()
    try:
        if type:
            rows = db.execute(
                "SELECT * FROM tickets WHERE type = ? ORDER BY date ASC", (type,)
            ).fetchall()
        else:
            rows = db.execute("SELECT * FROM tickets ORDER BY date ASC").fetchall()
        return TicketListResponse(tickets=[_row_to_ticket(r) for r in rows])
    finally:
        db.close()


@router.post("/tickets", response_model=TicketResponse, status_code=201)
async def create_ticket(ticket: TicketCreate, request: Request, _=Depends(verify_token)):
    now = datetime.now(timezone.utc).isoformat()
    ticket_id = str(uuid.uuid4())
    db = get_db()
    try:
        db.execute(
            """INSERT INTO tickets (id, name, type, date, story, image_url, audio_url, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (ticket_id, ticket.name, ticket.type.value, ticket.date,
             ticket.story, ticket.image_url, ticket.audio_url, now, now),
        )
        db.commit()
        row = db.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        return _row_to_ticket(row)
    finally:
        db.close()


@router.get("/tickets/stats", response_model=StatsResponse)
async def get_stats(request: Request, _=Depends(verify_token)):
    db = get_db()
    try:
        total = db.execute("SELECT COUNT(*) as cnt FROM tickets").fetchone()["cnt"]
        rows = db.execute(
            "SELECT type, COUNT(*) as cnt FROM tickets GROUP BY type"
        ).fetchall()
        by_type = {row["type"]: row["cnt"] for row in rows}
        for t in ["transit", "cinema", "performance", "travel"]:
            by_type.setdefault(t, 0)
        return StatsResponse(total=total, by_type=by_type)
    finally:
        db.close()


@router.get("/tickets/{ticket_id}", response_model=TicketResponse)
async def get_ticket(ticket_id: str, request: Request, _=Depends(verify_token)):
    db = get_db()
    try:
        row = db.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="票根不存在")
        return _row_to_ticket(row)
    finally:
        db.close()


@router.put("/tickets/{ticket_id}", response_model=TicketResponse)
async def update_ticket(ticket_id: str, update: TicketUpdate, request: Request, _=Depends(verify_token)):
    db = get_db()
    try:
        row = db.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="票根不存在")

        fields = {}
        if update.name is not None:
            fields["name"] = update.name
        if update.type is not None:
            fields["type"] = update.type.value
        if update.date is not None:
            fields["date"] = update.date
        if update.story is not None:
            fields["story"] = update.story
        if update.image_url is not None:
            fields["image_url"] = update.image_url
        if update.audio_url is not None:
            fields["audio_url"] = update.audio_url

        if not fields:
            return _row_to_ticket(row)

        fields["updated_at"] = datetime.now(timezone.utc).isoformat()
        set_clause = ", ".join(f"{k} = ?" for k in fields)
        values = list(fields.values()) + [ticket_id]
        db.execute(f"UPDATE tickets SET {set_clause} WHERE id = ?", values)
        db.commit()

        updated = db.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        return _row_to_ticket(updated)
    finally:
        db.close()


@router.delete("/tickets/{ticket_id}")
async def delete_ticket(ticket_id: str, request: Request, _=Depends(verify_token)):
    db = get_db()
    try:
        row = db.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="票根不存在")
        db.execute("DELETE FROM tickets WHERE id = ?", (ticket_id,))
        db.commit()
        return {"success": True, "id": ticket_id}
    finally:
        db.close()


@router.get("/upload/token", response_model=UploadTokenResponse)
async def get_upload_token(request: Request, ext: str = Query("jpg"), _=Depends(verify_token)):
    from qiniu import Auth
    q = Auth(QINIU_ACCESS_KEY, QINIU_SECRET_KEY)
    now = datetime.now(timezone.utc)
    key = f"tickets/{now.strftime('%Y/%m')}/{uuid.uuid4()}.{ext}"
    token = q.upload_token(QINIU_BUCKET, key, 3600)
    return UploadTokenResponse(token=token, domain=QINIU_DOMAIN, key=key)
