from pydantic import BaseModel
from datetime import datetime
from typing import Dict, Any, Optional

class EventCreate(BaseModel):
    user_id: str
    event_type: str
    timestamp: datetime
    details: Dict[str, Any]
    risk_indicators: Dict[str, float]

class UserResponse(BaseModel):
    id: int
    user_id: str
    username: str
    risk_score: float
    department: str
    last_activity: Optional[datetime]
    
    class Config:
        from_attributes = True

class AlertResponse(BaseModel):
    id: int
    user_id: str
    alert_type: str
    severity: str
    description: str
    risk_score: float
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True
