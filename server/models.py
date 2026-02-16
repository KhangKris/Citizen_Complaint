from typing import Optional, List, Annotated
from datetime import datetime
from pydantic import BaseModel, Field, BeforeValidator, ConfigDict
from bson import ObjectId

# Helper to handle MongoDB ObjectId
PyObjectId = Annotated[str, BeforeValidator(str)]

class UserBase(BaseModel):
    username: str
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    role: str = "citizen"
    is_active: bool = True

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    hashed_password: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

class UserResponse(UserBase):
    id: PyObjectId = Field(alias="_id")
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

class GeoJsonPoint(BaseModel):
    type: str = "Point"
    coordinates: List[float] # [longitude, latitude]

class ReportBase(BaseModel):
    title: str
    description: str
    user_category: Optional[str] = None
    semantic_location: Optional[str] = None
    image_url: Optional[str] = None

class ReportCreate(ReportBase):
    location: Optional[GeoJsonPoint] = None

class ReportUpdate(BaseModel):
    status: Optional[str] = None
    assigned_department: Optional[str] = None
    priority: Optional[str] = None

class ReportInDB(ReportBase):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    created_by: PyObjectId
    location: Optional[GeoJsonPoint] = None
    ai_category: Optional[str] = None
    ai_confidence: Optional[float] = None
    priority: str = "low"
    status: str = "pending"
    is_duplicate: bool = False
    duplicate_of: Optional[PyObjectId] = None
    assigned_department: Optional[str] = "General Services"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

class ReportResponse(ReportInDB):
    pass

class ReportStatusLog(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    report_id: PyObjectId
    old_status: Optional[str] = None
    new_status: str
    changed_by: PyObjectId
    note: Optional[str] = None
    changed_at: datetime = Field(default_factory=datetime.utcnow)
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)

class Department(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    name: str
    description: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    model_config = ConfigDict(populate_by_name=True, arbitrary_types_allowed=True)
