from sqlalchemy import Column, Integer, String, Text, DECIMAL, Boolean, ForeignKey, TIMESTAMP, CheckConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    phone_number = Column(String(20), unique=True, nullable=False)
    user_role = Column(String(20), CheckConstraint("user_role IN ('tailor', 'customer')"))
    location_lat = Column(DECIMAL(9, 6))
    location_lng = Column(DECIMAL(9, 6))
    address_text = Column(Text)
    bio = Column(Text)
    working_hours = Column(String(50))
    created_at = Column(TIMESTAMP, server_default=func.now())

    products = relationship("Product", back_populates="tailor", cascade="all, delete")
    try_ons = relationship("TryOnHistory", back_populates="customer", cascade="all, delete")
    portfolio_images = relationship("PortfolioImage", back_populates="tailor", cascade="all, delete")

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    tailor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    title = Column(String(255), nullable=False)
    category = Column(String(50))
    price = Column(DECIMAL(12, 2))
    is_ready_made = Column(Boolean, default=False)
    is_repair_service = Column(Boolean, default=False)
    image_url = Column(Text, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    tailor = relationship("User", back_populates="products")
    try_ons = relationship("TryOnHistory", back_populates="product", cascade="all, delete")


class TryOnHistory(Base):
    __tablename__ = "try_on_history"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    user_photo_url = Column(Text)
    result_photo_url = Column(Text)
    body_stats = Column(JSONB)
    created_at = Column(TIMESTAMP, server_default=func.now())

    customer = relationship("User", back_populates="try_ons")
    product = relationship("Product", back_populates="try_ons")


class PortfolioImage(Base):
    __tablename__ = "portfolio_images"

    id = Column(Integer, primary_key=True, index=True)
    tailor_id = Column(Integer, ForeignKey("users.id"))
    image_url = Column(Text)
    description = Column(Text)

    tailor = relationship("User", back_populates="portfolio_images")
