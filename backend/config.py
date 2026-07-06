import os
from dotenv import load_dotenv

load_dotenv()

AUTH_USERNAME = os.getenv("AUTH_USERNAME")
AUTH_PASSWORD = os.getenv("AUTH_PASSWORD")
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_EXPIRE_DAYS = int(os.getenv("JWT_EXPIRE_DAYS", "7"))

QINIU_ACCESS_KEY = os.getenv("QINIU_ACCESS_KEY")
QINIU_SECRET_KEY = os.getenv("QINIU_SECRET_KEY")
QINIU_BUCKET = os.getenv("QINIU_BUCKET")
QINIU_DOMAIN = os.getenv("QINIU_DOMAIN")

if not AUTH_USERNAME or not AUTH_PASSWORD:
    raise RuntimeError("AUTH_USERNAME and AUTH_PASSWORD must be set in .env")
if not JWT_SECRET:
    raise RuntimeError("JWT_SECRET must be set in .env")

DB_PATH = os.path.join(os.path.dirname(__file__), "tickets.db")
