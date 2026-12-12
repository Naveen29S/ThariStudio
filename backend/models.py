from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)  # 'customer' or 'tailor'
    city = Column(String, default="Coimbatore")
    rating = Column(Float, default=4.9)
    completed_orders = Column(Integer, default=0)
    loyalty_credits = Column(Integer, default=200)

    avatar_profile = relationship("AvatarProfile", back_populates="user", uselist=False)
    measurements = relationship("Measurement", back_populates="user")


class AvatarProfile(Base):
    __tablename__ = "avatar_profiles"

    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
    body_type = Column(String, default="Hourglass")
    skin_tone = Column(String, default="#C68642")
    hair_style = Column(String, default="Classic Braid")
    avatar_config_json = Column(Text, default="{}")
    reference_photos_json = Column(Text, default="[]")
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="avatar_profile")


class Measurement(Base):
    __tablename__ = "measurements"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    profile_name = Column(String, default="My Primary Fit")
    unit = Column(String, default="inches")
    neck = Column(Float, default=14.0)
    shoulder = Column(Float, default=14.5)
    chest = Column(Float, default=36.0)
    underbust = Column(Float, default=30.0)
    waist = Column(Float, default=29.0)
    hip = Column(Float, default=39.0)
    armhole = Column(Float, default=16.0)
    sleeve_length = Column(Float, default=11.0)
    top_length = Column(Float, default=15.0)
    bottom_length = Column(Float, default=39.0)
    fit_preference = Column(String, default="Regular (+1.5 in ease)")
    notes = Column(Text, default="")

    user = relationship("User", back_populates="measurements")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    tailor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    title = Column(String, nullable=False)
    garment_type = Column(String, nullable=False)
    design_prompt = Column(Text, default="")
    avatar_preview_json = Column(Text, default="{}")
    fabric_type = Column(String, nullable=False)
    fabric_color_hex = Column(String, default="#800020")
    required_trims_json = Column(Text, default="[]")
    measurement_id = Column(Integer, ForeignKey("measurements.id"), nullable=True)
    material_budget = Column(Float, nullable=False)
    stitching_fee = Column(Float, nullable=False)
    platform_commission_pct = Column(Float, default=12.0)
    is_repeat_pair = Column(Boolean, default=False)
    deadline_date = Column(String, default="2026-12-28")
    status = Column(String, default="OPEN")  # OPEN, ACCEPTED, FABRIC_VERIFIED, CUTTING_VERIFIED, COMPLETED
    tech_pack_json = Column(Text, default="{}")
    created_at = Column(DateTime, default=datetime.utcnow)

    stage_gates = relationship("StageGate", back_populates="order")


class StageGate(Base):
    __tablename__ = "stage_gates"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    gate_stage = Column(String, nullable=False)  # RAW_FABRIC, PRE_CUT_CHALK, FINAL_STITCHED
    photo_url = Column(String, nullable=False)
    ai_match_score = Column(Float, default=0.0)
    ai_verdict = Column(String, default="PASSED")
    ai_feedback_notes = Column(Text, default="")
    verified_at = Column(DateTime, default=datetime.utcnow)

    order = relationship("Order", back_populates="stage_gates")
