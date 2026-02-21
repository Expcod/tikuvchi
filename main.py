from fastapi import FastAPI, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
import math

from database import engine, Base, get_db
import models, schemas
from ai_service import try_on_clothes

# Create all tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Tikuvchi VTON API")

# Earth radius in kilometers for Haversine distances
R = 6371.0

@app.post("/try-on", response_model=schemas.TryOnResponse)
def create_virtual_try_on(request: schemas.TryOnRequest, db: Session = Depends(get_db)):
    """
    Endpoint for virtual try on.
    Process: Identify customer, load product, call AI model, save result in DB history.
    """
    # 1. Fetch the customer making the request
    customer = db.query(models.User).filter(
        models.User.id == request.customer_id, 
        models.User.user_role == 'customer'
    ).first()
    
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # 2. Extract the product from DB
    product = db.query(models.Product).filter(models.Product.id == request.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # 3. Request inference from Hugging Face AI space
    result_image_url = try_on_clothes(
        human_image_url=request.user_photo_url,
        garm_image_url=product.image_url
    )

    if not result_image_url:
        raise HTTPException(status_code=500, detail="AI generation failed. Please try again later.")

    # 4. Save to TryOnHistory
    try_on_entry = models.TryOnHistory(
        customer_id=customer.id,
        product_id=product.id,
        user_photo_url=request.user_photo_url,
        result_photo_url=result_image_url,
        body_stats=request.body_stats
    )
    db.add(try_on_entry)
    db.commit()
    db.refresh(try_on_entry)

    return try_on_entry


@app.get("/tailors/nearest", response_model=List[schemas.NearestTailorResponse])
def get_nearest_tailors(
    lat: float = Query(..., description="Customer latitude (e.g. 41.2995)"),
    lng: float = Query(..., description="Customer longitude (e.g. 69.2401)"),
    radius_km: float = Query(10.0, description="Search radius in kilometers"),
    db: Session = Depends(get_db)
):
    """
    Return all tailors within `radius_km` of the given `lat`/`lng` coordinates.
    Sorted by the closest distance first.
    """
    # Fetch tailors who have set their location
    tailors = db.query(models.User).filter(
        models.User.user_role == 'tailor',
        models.User.location_lat.isnot(None),
        models.User.location_lng.isnot(None)
    ).all()

    nearest_tailors = []
    
    for tailor in tailors:
        # Haversine distance calculation in Python
        d_lat = math.radians(float(tailor.location_lat) - lat)
        d_lng = math.radians(float(tailor.location_lng) - lng)
        a = (math.sin(d_lat / 2) ** 2 +
             math.cos(math.radians(lat)) * math.cos(math.radians(float(tailor.location_lat))) *
             math.sin(d_lng / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        distance = R * c

        if distance <= radius_km:
            nearest_tailors.append({
                "id": tailor.id,
                "full_name": tailor.full_name,
                "phone_number": tailor.phone_number,
                "address_text": tailor.address_text,
                "distance_km": round(distance, 2),
                "working_hours": tailor.working_hours,
                "bio": tailor.bio
            })
            
    # Sort results to be closest to the user first
    nearest_tailors.sort(key=lambda x: x["distance_km"])
    
    return nearest_tailors

@app.get("/")
def read_root():
    return {"message": "Welcome to Tikuvchi Try-On API"}
