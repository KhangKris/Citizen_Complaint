import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from server.auth import get_password_hash
from server.database import MONGODB_URL, DATABASE_NAME

async def seed_mongo():
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client.smart_city_db
    
    # Collections
    users_col = db.get_collection("users")
    reports_col = db.get_collection("reports")
    
    # 1. Clear existing data
    await users_col.delete_many({})
    await reports_col.delete_many({})
    
    # 2. Create Indexes
    await users_col.create_index("username", unique=True)
    await reports_col.create_index([("location", "2dsphere")])
    await reports_col.create_index("status")
    await reports_col.create_index("created_by")
    
    print("Indexes created.")
    
    # 3. Create Test Users
    admin_user = {
        "username": "admin",
        "hashed_password": get_password_hash("admin123"),
        "full_name": "System Administrator",
        "role": "admin",
        "is_active": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    citizen_user = {
        "username": "citizen",
        "hashed_password": get_password_hash("citizen123"),
        "full_name": "John Citizen",
        "role": "citizen",
        "is_active": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    admin_result = await users_col.insert_one(admin_user)
    citizen_result = await users_col.insert_one(citizen_user)
    
    print(f"Users created: admin (_id: {admin_result.inserted_id}), citizen (_id: {citizen_result.inserted_id})")
    
    # 4. Create Sample Reports
    sample_reports = [
        {
            "title": "Broken Streetlight",
            "description": "The streetlight at the corner of Main St is flickering and dim.",
            "location": {"type": "Point", "coordinates": [106.660172, 10.762622]},
            "semantic_location": "Corner of Main St and 5th Ave",
            "user_category": "Lighting",
            "ai_category": "Lighting",
            "ai_confidence": 0.95,
            "priority": "medium",
            "status": "pending",
            "created_by": str(citizen_result.inserted_id),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "title": "Pothole on Oak Road",
            "description": "Large pothole causing traffic delays on Oak Road near the park.",
            "location": {"type": "Point", "coordinates": [106.701721, 10.775622]},
            "semantic_location": "Oak Road, near Central Park",
            "user_category": "Infrastructure",
            "ai_category": "Infrastructure",
            "ai_confidence": 0.88,
            "priority": "medium",
            "status": "in_progress",
            "created_by": str(citizen_result.inserted_id),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        },
        {
            "title": "Emergency: Fire near Market",
            "description": "Small electrical fire spotted near the west gate of the central market.",
            "location": {"type": "Point", "coordinates": [106.694721, 10.771622]},
            "semantic_location": "Central Market West Gate",
            "user_category": "Public Safety",
            "ai_category": "Public Safety",
            "ai_confidence": 0.99,
            "priority": "high",
            "status": "pending",
            "created_by": str(citizen_result.inserted_id),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
    ]
    
    await reports_col.insert_many(sample_reports)
    print("Sample reports created.")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_mongo())
