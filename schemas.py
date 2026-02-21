from pydantic import BaseModel
from typing import Optional, Dict, Any, List

class TryOnRequest(BaseModel):
    customer_id: int
    product_id: int
    user_photo_url: str
    body_stats: Optional[Dict[str, Any]] = None

class TryOnResponse(BaseModel):
    id: int
    result_photo_url: Optional[str]

    class Config:
        from_attributes = True

class NearestTailorResponse(BaseModel):
    id: int
    full_name: str
    phone_number: str
    address_text: Optional[str]
    distance_km: float
    working_hours: Optional[str]
    bio: Optional[str]
    
    class Config:
        from_attributes = True
