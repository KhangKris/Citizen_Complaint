from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

from .database import users_collection, reports_collection, status_logs_collection
from .models import (
    UserCreate, UserResponse, UserInDB, 
    ReportCreate, ReportResponse, ReportInDB, ReportUpdate,
    PyObjectId
)
from .ai_engine import ai_engine
from .auth import verify_password, get_password_hash, create_access_token, decode_access_token

app = FastAPI(title="Smart City Citizen Report API (MongoDB)")

# Add CORS middleware 
# In production, you might want to restrict allow_origins to your specific domain/IP
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Render might expect the app to run on port 10000 by default
# Run with: uvicorn server.main:app --host 0.0.0.0 --port 10000

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# Token Model
from pydantic import BaseModel
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

# Dependency to get current user
async def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    
    username: str = payload.get("sub")
    user_data = await users_collection.find_one({"username": username})
    if not user_data:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    
    return UserInDB(**user_data)

async def admin_required(current_user: UserInDB = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return current_user

async def citizen_required(current_user: UserInDB = Depends(get_current_user)):
    if current_user.role != "citizen":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Citizen access required")
    return current_user

# Auth Endpoints
@app.post("/auth/register", response_model=UserResponse)
async def register(user_in: UserCreate):
    existing = await users_collection.find_one({"username": user_in.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    # Security: Always force citizen role on registration
    new_user = UserInDB(
        username=user_in.username,
        hashed_password=get_password_hash(user_in.password),
        role="citizen",
        full_name=user_in.full_name,
        email=user_in.email,
        phone=user_in.phone
    )
    
    result = await users_collection.insert_one(new_user.model_dump(by_alias=True, exclude={"id"}))
    new_user_data = await users_collection.find_one({"_id": result.inserted_id})
    return UserResponse(**new_user_data)

@app.post("/auth/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user_data = await users_collection.find_one({"username": form_data.username})
    if not user_data:
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    
    user = UserInDB(**user_data)
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    
    access_token = create_access_token(data={"sub": user.username, "role": user.role})
    return {"access_token": access_token, "token_type": "bearer", "role": user.role}

# Report Endpoints
@app.post("/reports", response_model=ReportResponse)
async def create_report(
    report_in: ReportCreate, 
    current_user: UserInDB = Depends(citizen_required)
):
    # 1. AI Logic: Classification
    ai_result = ai_engine.classify_report(report_in.description)
    
    # 2. AI Logic: Emergency & Priority
    priority = ai_engine.assign_priority(report_in.description, ai_result["category"])
    
    # 3. Duplicate Detection
    cursor = reports_collection.find().sort("created_at", -1).limit(100)
    existing_reports = await cursor.to_list(length=100)
    existing_descriptions = [r["description"] for r in existing_reports]
    is_duplicate, score = ai_engine.check_duplicate(report_in.description, existing_descriptions)
    
    status_str = "potential_duplicate" if is_duplicate else "pending"
    
    # 4. Save to DB
    new_report = ReportInDB(
        title=report_in.title,
        description=report_in.description,
        location=report_in.location,
        semantic_location=report_in.semantic_location,
        image_url=report_in.image_url,
        user_category=report_in.user_category,
        ai_category=ai_result["category"],
        ai_confidence=ai_result["confidence"],
        priority=priority,
        status=status_str,
        created_by=current_user.id,
        is_duplicate=is_duplicate
    )
    
    result = await reports_collection.insert_one(new_report.model_dump(by_alias=True, exclude={"id"}))
    saved_report = await reports_collection.find_one({"_id": result.inserted_id})
    return ReportResponse(**saved_report)

@app.get("/reports", response_model=List[ReportResponse])
async def get_reports(
    category: Optional[str] = None,
    priority: Optional[str] = None,
    current_user: UserInDB = Depends(get_current_user)
):
    query = {}
    
    # RBAC: Citizen sees only their reports
    if current_user.role == "citizen":
        query["created_by"] = str(current_user.id)
    
    if category:
        query["ai_category"] = category
    if priority:
        query["priority"] = priority
        
    cursor = reports_collection.find(query).sort("created_at", -1)
    reports = await cursor.to_list(length=1000)
    return [ReportResponse(**r) for r in reports]

@app.get("/reports/{report_id}", response_model=ReportResponse)
async def get_report(
    report_id: str, 
    current_user: UserInDB = Depends(get_current_user)
):
    if not ObjectId.is_valid(report_id):
        raise HTTPException(status_code=400, detail="Invalid report ID")
        
    report_data = await reports_collection.find_one({"_id": ObjectId(report_id)})
    if not report_data:
        raise HTTPException(status_code=404, detail="Report not found")
    
    report = ReportInDB(**report_data)
    
    # RBAC check
    if current_user.role == "citizen" and str(report.created_by) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized to view this report")
        
    return ReportResponse(**report_data)

@app.patch("/reports/{report_id}", response_model=ReportResponse)
async def update_report(
    report_id: str, 
    update_data: ReportUpdate,
    current_user: UserInDB = Depends(admin_required)
):
    if not ObjectId.is_valid(report_id):
        raise HTTPException(status_code=400, detail="Invalid report ID")
        
    report_data = await reports_collection.find_one({"_id": ObjectId(report_id)})
    if not report_data:
        raise HTTPException(status_code=404, detail="Report not found")
    
    update_dict = update_data.model_dump(exclude_unset=True)
    update_dict["updated_at"] = datetime.utcnow()
    
    await reports_collection.update_one(
        {"_id": ObjectId(report_id)},
        {"$set": update_dict}
    )
    
    updated_report = await reports_collection.find_one({"_id": ObjectId(report_id)})
    return ReportResponse(**updated_report)

@app.get("/stats")
async def get_stats(
    current_user: UserInDB = Depends(get_current_user)
):
    pipeline = [
        {"$group": {"_id": "$ai_category", "count": {"$sum": 1}}}
    ]
    cursor = reports_collection.aggregate(pipeline)
    stats = await cursor.to_list(length=100)
    return {item["_id"]: item["count"] for item in stats}
