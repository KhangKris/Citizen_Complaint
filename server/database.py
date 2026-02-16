import os
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import ConfigDict

# MongoDB Connection Details
# Fetching from environment variables for production
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "smart_city_db")

if not MONGODB_URL:
    print("Warning: MONGODB_URL not found in environment variables. Defaulting to localhost.")

client = AsyncIOMotorClient(MONGODB_URL)
db = client[DATABASE_NAME]

# Collections
users_collection = db.get_collection("users")
reports_collection = db.get_collection("reports")
status_logs_collection = db.get_collection("report_status_logs")
departments_collection = db.get_collection("departments")

async def get_db():
    return db
