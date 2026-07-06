from fastapi import APIRouter, HTTPException
from config import AUTH_USERNAME, AUTH_PASSWORD
from auth import create_token
from models.schemas import LoginRequest, LoginResponse

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(req: LoginRequest):
    if req.username != AUTH_USERNAME or req.password != AUTH_PASSWORD:
        raise HTTPException(status_code=401, detail="用户名或密码错误")
    return LoginResponse(token=create_token())
