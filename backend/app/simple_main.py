from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
from datetime import datetime
from typing import List, Dict, Any
import uvicorn
from .ml_engine import MLEngine
from .schemas import EventCreate

app = FastAPI(title="Insider Threat Detection API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ML Engine instance
ml_engine = MLEngine()

# In-memory storage for demo
users_db = {}
events_db = []
alerts_db = []

# In-memory settings storage
settings_db = {
    "riskThresholds": {
        "low": 0.3,
        "medium": 0.5,
        "high": 0.7
    },
    "dataManagement": {
        "retentionDays": 90,
        "anonymizeOldData": True
    },
    "systemPerformance": {
        "agentHeartbeatTimeout": 60,
        "mlRetrainInterval": 24
    },
    "notifications": {
        "emailAlerts": True,
        "dashboardNotifications": True
    }
}

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except:
                pass

manager = ConnectionManager()

def calculate_simple_risk_score(event) -> float:
    """Calculate a realistic risk score based on event characteristics"""
    import random
    
    # Base risk from risk indicators (these come from the improved simulator)
    indicators = event.risk_indicators
    
    # Weight the indicators realistically
    weighted_score = (
        indicators.get('login_frequency', 0) * 0.15 +
        indicators.get('file_access_count', 0) * 0.20 +
        indicators.get('usb_usage', 0) * 0.25 +  # USB usage is high risk
        indicators.get('network_activity', 0) * 0.15 +
        indicators.get('after_hours_activity', 0) * 0.15 +
        indicators.get('failed_logins', 0) * 0.10
    )
    
    # Event type risk multipliers
    event_risk_multipliers = {
        'login': 1.0,           # Normal activity
        'file_access': 1.1,     # Slightly elevated
        'network_access': 1.0,  # Normal
        'email_send': 1.0,      # Normal
        'usb_insert': 2.0,      # High risk
        'bulk_download': 2.5,   # Very high risk
        'after_hours_access': 1.8  # Elevated risk
    }
    
    multiplier = event_risk_multipliers.get(event.event_type, 1.0)
    final_score = weighted_score * multiplier
    
    # Add small random variation to avoid identical scores
    final_score += random.uniform(-0.05, 0.05)
    
    # Apply more aggressive risk amplification for high-risk events
    if event.event_type in ['usb_insert', 'bulk_download', 'after_hours_access']:
        # These events should have higher base risk
        final_score = min(1.0, final_score * 1.5)
    
    # Ensure score is within valid range but don't artificially cap it
    final_score = max(0.0, min(1.0, final_score))
    
    return final_score

@app.get("/")
async def root():
    return {"message": "Insider Threat Detection API", "status": "running"}

@app.post("/api/events")
async def receive_event(event: EventCreate):
    """Receive events from endpoint agents"""
    try:
        # Simple realistic risk scoring for demo
        risk_score = calculate_simple_risk_score(event)
        
        # Store in memory
        user_id = event.user_id
        if user_id not in users_db:
            users_db[user_id] = {
                "id": len(users_db) + 1,
                "user_id": user_id,
                "username": user_id,
                "risk_score": risk_score,
                "department": "Demo Department",
                "last_activity": datetime.utcnow().isoformat()
            }
        else:
            # Update risk score with exponential moving average
            old_score = users_db[user_id]["risk_score"]
            users_db[user_id]["risk_score"] = 0.7 * old_score + 0.3 * risk_score  # Smooth updates
            users_db[user_id]["last_activity"] = datetime.utcnow().isoformat()
        
        # Store event
        events_db.append({
            "id": len(events_db) + 1,
            "user_id": user_id,
            "event_type": event.event_type,
            "timestamp": event.timestamp.isoformat(),
            "details": event.details,
            "risk_indicators": event.risk_indicators
        })
        
        # Create alerts based on risk level
        if risk_score > 0.8:
            alerts_db.append({
                "id": len(alerts_db) + 1,
                "user_id": user_id,
                "alert_type": "CRITICAL_RISK_BEHAVIOR",
                "severity": "CRITICAL",
                "description": f"Critical risk behavior detected: {event.event_type}",
                "risk_score": risk_score,
                "status": "OPEN",
                "created_at": datetime.utcnow().isoformat()
            })
        elif risk_score > 0.6:
            alerts_db.append({
                "id": len(alerts_db) + 1,
                "user_id": user_id,
                "alert_type": "HIGH_RISK_BEHAVIOR",
                "severity": "HIGH",
                "description": f"High risk behavior detected: {event.event_type}",
                "risk_score": risk_score,
                "status": "OPEN",
                "created_at": datetime.utcnow().isoformat()
            })
        elif risk_score > 0.4:
            # Only create medium alerts for certain event types
            if event.event_type in ['usb_insert', 'bulk_download', 'after_hours_access']:
                alerts_db.append({
                    "id": len(alerts_db) + 1,
                    "user_id": user_id,
                    "alert_type": "MEDIUM_RISK_BEHAVIOR",
                    "severity": "MEDIUM",
                    "description": f"Suspicious behavior detected: {event.event_type}",
                    "risk_score": risk_score,
                    "status": "OPEN",
                    "created_at": datetime.utcnow().isoformat()
                })
        
        # Broadcast to dashboard
        await manager.broadcast({
            "type": "new_event",
            "user_id": user_id,
            "risk_score": risk_score,
            "event_type": event.event_type,
            "timestamp": event.timestamp.isoformat(),
            "explanations": {"simple_scoring": "Realistic risk calculation based on event indicators"}
        })
        
        return {"status": "success", "risk_score": risk_score}
    
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/api/users")
async def get_users():
    """Get all users with their risk scores"""
    return list(users_db.values())

@app.get("/api/users/{user_id}")
async def get_user_detail(user_id: str):
    """Get detailed user information"""
    if user_id not in users_db:
        return {"error": "User not found"}
    
    user = users_db[user_id]
    user_events = [e for e in events_db if e["user_id"] == user_id]
    risk_trend = ml_engine.get_risk_trend(user_id)
    explanations = ml_engine.get_explanations(user_id)
    
    return {
        "user": user,
        "recent_events": user_events[-10:],  # Last 10 events
        "risk_trend": risk_trend,
        "explanations": explanations
    }

@app.get("/api/alerts")
async def get_alerts():
    """Get all alerts"""
    return alerts_db

@app.get("/api/dashboard/stats")
async def get_dashboard_stats():
    """Get dashboard statistics"""
    total_users = len(users_db)
    
    # Categorize users by risk level
    low_risk_users = len([u for u in users_db.values() if u["risk_score"] < 0.3])
    medium_risk_users = len([u for u in users_db.values() if 0.3 <= u["risk_score"] < 0.7])
    high_risk_users = len([u for u in users_db.values() if u["risk_score"] >= 0.7])
    
    open_alerts = len([a for a in alerts_db if a["status"] == "OPEN"])
    
    return {
        "total_users": total_users,
        "high_risk_users": high_risk_users,
        "medium_risk_users": medium_risk_users,
        "low_risk_users": low_risk_users,
        "open_alerts": open_alerts,
        "system_status": "OPERATIONAL",
        "risk_distribution": {
            "low": low_risk_users,
            "medium": medium_risk_users, 
            "high": high_risk_users
        }
    }

@app.post("/api/auth/login")
async def login(credentials: dict):
    """Simple demo login"""
    username = credentials.get("username")
    password = credentials.get("password")
    
    if username == "admin" and password == "admin123":
        return {"access_token": "demo_token", "token_type": "bearer"}
    
    return {"error": "Invalid credentials"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# Settings endpoints for simple version
@app.get("/api/settings")
async def get_settings():
    """Get system settings (simple in-memory version)"""
    return settings_db

@app.post("/api/settings")
async def update_settings(settings_data: dict):
    """Update system settings (simple in-memory version)"""
    try:
        # Update the in-memory settings
        for category, values in settings_data.items():
            if category in settings_db:
                settings_db[category].update(values)
            else:
                settings_db[category] = values
        
        print(f"Settings updated successfully: {settings_db}")
        return {"status": "success", "message": "Settings updated successfully"}
    except Exception as e:
        print(f"Error updating settings: {e}")
        return {"status": "error", "message": str(e)}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

