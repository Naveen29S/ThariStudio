import json
import uuid
from pathlib import Path
from typing import List, Optional, Dict, Any

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import Base, engine, get_db, SessionLocal
from models import User, AvatarProfile, Measurement, Order, StageGate
from seed import seed_database, hash_password
from tech_pack import generate_tech_pack
from quality_checker import evaluate_stage_gate_photo
from avatar_analyzer import analyze_body_photo

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="தறி Studio API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


# ---------- Pydantic Schemas ----------
class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str
    city: str = "Coimbatore"


class AvatarUpdate(BaseModel):
    body_type: str
    skin_tone: str
    hair_style: str
    avatar_config: Dict[str, Any]


class MeasurementIn(BaseModel):
    profile_name: str = "My Primary Fit"
    unit: str = "inches"
    neck: float = 14.0
    shoulder: float = 14.5
    chest: float = 36.0
    underbust: float = 30.0
    waist: float = 29.0
    hip: float = 39.0
    armhole: float = 16.0
    sleeve_length: float = 11.0
    top_length: float = 15.0
    bottom_length: float = 39.0
    fit_preference: str = "Regular (+1.5 in ease)"
    notes: str = ""


class OrderCreate(BaseModel):
    customer_id: int
    title: str
    garment_type: str
    design_prompt: str = ""
    avatar_preview: Dict[str, Any] = {}
    fabric_type: str
    fabric_color_hex: str = "#800020"
    required_trims: List[str] = []
    measurement_id: int
    material_budget: float
    stitching_fee: float
    deadline_date: str = "2026-12-30"
    apply_coupon: Optional[str] = None


class AcceptOrderIn(BaseModel):
    tailor_id: int


# ---------- Helpers ----------
def _is_repeat_pair(db: Session, customer_id: int, tailor_id: int) -> bool:
    prior = (
        db.query(Order)
        .filter(
            Order.customer_id == customer_id,
            Order.tailor_id == tailor_id,
            Order.status == "COMPLETED",
        )
        .first()
    )
    return prior is not None


def _measurement_to_dict(m: Measurement) -> Dict[str, Any]:
    return {
        "id": m.id,
        "user_id": m.user_id,
        "profile_name": m.profile_name,
        "unit": m.unit,
        "neck": m.neck,
        "shoulder": m.shoulder,
        "chest": m.chest,
        "underbust": m.underbust,
        "waist": m.waist,
        "hip": m.hip,
        "armhole": m.armhole,
        "sleeve_length": m.sleeve_length,
        "top_length": m.top_length,
        "bottom_length": m.bottom_length,
        "fit_preference": m.fit_preference,
        "notes": m.notes,
    }


def _serialize_order(db: Session, o: Order, viewer_tailor_id: Optional[int] = None) -> Dict[str, Any]:
    customer = db.query(User).filter(User.id == o.customer_id).first()
    tailor = db.query(User).filter(User.id == o.tailor_id).first() if o.tailor_id else None
    measurement = db.query(Measurement).filter(Measurement.id == o.measurement_id).first()
    avatar = db.query(AvatarProfile).filter(AvatarProfile.user_id == o.customer_id).first()
    gates = (
        db.query(StageGate)
        .filter(StageGate.order_id == o.id)
        .order_by(StageGate.id.asc())
        .all()
    )

    # Preview repeat commission for a tailor browsing OPEN orders
    preview_repeat = o.is_repeat_pair
    preview_comm_pct = o.platform_commission_pct
    if o.status == "OPEN" and viewer_tailor_id is not None:
        if _is_repeat_pair(db, o.customer_id, viewer_tailor_id):
            preview_repeat = True
            preview_comm_pct = 0.0

    commission_amt = round(o.stitching_fee * (preview_comm_pct / 100.0), 2)
    tailor_net_payout = round(o.material_budget + o.stitching_fee - commission_amt, 2)

    return {
        "id": o.id,
        "customer_id": o.customer_id,
        "customer_name": customer.name if customer else "Customer",
        "customer_city": customer.city if customer else "",
        "tailor_id": o.tailor_id,
        "tailor_name": tailor.name if tailor else None,
        "tailor_rating": tailor.rating if tailor else None,
        "title": o.title,
        "garment_type": o.garment_type,
        "design_prompt": o.design_prompt,
        "avatar_preview": json.loads(o.avatar_preview_json or "{}"),
        "customer_avatar": {
            "body_type": avatar.body_type,
            "skin_tone": avatar.skin_tone,
            "hair_style": avatar.hair_style,
            "avatar_config": json.loads(avatar.avatar_config_json or "{}"),
        } if avatar else None,
        "fabric_type": o.fabric_type,
        "fabric_color_hex": o.fabric_color_hex,
        "required_trims": json.loads(o.required_trims_json or "[]"),
        "measurement_id": o.measurement_id,
        "measurement": _measurement_to_dict(measurement) if measurement else None,
        "material_budget": o.material_budget,
        "stitching_fee": o.stitching_fee,
        "total_price": round(o.material_budget + o.stitching_fee, 2),
        "platform_commission_pct": preview_comm_pct,
        "commission_amount": commission_amt,
        "tailor_net_payout": tailor_net_payout,
        "is_repeat_pair": preview_repeat,
        "deadline_date": o.deadline_date,
        "status": o.status,
        "tech_pack": json.loads(o.tech_pack_json or "{}"),
        "created_at": o.created_at.isoformat() if o.created_at else None,
        "stage_gates": [
            {
                "id": g.id,
                "gate_stage": g.gate_stage,
                "photo_url": g.photo_url,
                "ai_match_score": g.ai_match_score,
                "ai_verdict": g.ai_verdict,
                "ai_feedback_notes": g.ai_feedback_notes,
                "verified_at": g.verified_at.isoformat() if g.verified_at else None,
            }
            for g in gates
        ],
    }


# ---------- Routes ----------
@app.get("/api/health")
def health():
    return {"status": "ok", "service": "தறி Studio"}


@app.post("/api/demo/reset")
def reset_demo_data(db: Session = Depends(get_db)):
    db.query(StageGate).delete()
    db.query(Order).delete()
    db.query(Measurement).delete()
    db.query(AvatarProfile).delete()
    db.query(User).delete()
    db.commit()
    seed_database(db)
    return {"reset": True}


@app.get("/api/users")
def list_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "city": u.city,
            "rating": u.rating,
            "completed_orders": u.completed_orders,
            "loyalty_credits": u.loyalty_credits,
        }
        for u in users
    ]


@app.post("/api/auth/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or user.password_hash != hash_password(payload.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "city": user.city,
        "rating": user.rating,
        "completed_orders": user.completed_orders,
        "loyalty_credits": user.loyalty_credits,
    }


@app.post("/api/auth/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if payload.role not in ("customer", "tailor"):
        raise HTTPException(status_code=400, detail="Role must be customer or tailor")
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=payload.role,
        city=payload.city,
        rating=5.0,
        completed_orders=0,
        loyalty_credits=200 if payload.role == "customer" else 0,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    if payload.role == "customer":
        avatar = AvatarProfile(
            user_id=user.id,
            body_type="Hourglass",
            skin_tone="#C68642",
            hair_style="Classic Braid",
            avatar_config_json=json.dumps({
                "shoulder_width": 48,
                "waist_curve": 34,
                "hip_width": 52,
                "height_scale": 1.0,
                "posture": "Balanced",
                "undertone": "Warm Golden",
                "shoulder_hip_ratio": 0.96,
            }),
            reference_photos_json="[]",
        )
        m = Measurement(user_id=user.id, profile_name="My Primary Fit")
        db.add_all([avatar, m])
        db.commit()

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "city": user.city,
        "rating": user.rating,
        "completed_orders": user.completed_orders,
        "loyalty_credits": user.loyalty_credits,
    }


# ---------- Avatar Studio ----------
@app.get("/api/avatar/{user_id}")
def get_avatar(user_id: int, db: Session = Depends(get_db)):
    profile = db.query(AvatarProfile).filter(AvatarProfile.user_id == user_id).first()
    if not profile:
        profile = AvatarProfile(
            user_id=user_id,
            body_type="Hourglass",
            skin_tone="#C68642",
            hair_style="Classic Braid",
            avatar_config_json=json.dumps({
                "shoulder_width": 48,
                "waist_curve": 34,
                "hip_width": 52,
                "height_scale": 1.0,
                "posture": "Balanced",
                "undertone": "Warm Golden",
                "shoulder_hip_ratio": 0.96,
            }),
            reference_photos_json="[]",
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return {
        "user_id": profile.user_id,
        "body_type": profile.body_type,
        "skin_tone": profile.skin_tone,
        "hair_style": profile.hair_style,
        "avatar_config": json.loads(profile.avatar_config_json or "{}"),
        "reference_photos": json.loads(profile.reference_photos_json or "[]"),
        "updated_at": profile.updated_at.isoformat() if profile.updated_at else None,
    }


@app.put("/api/avatar/{user_id}")
def update_avatar(user_id: int, payload: AvatarUpdate, db: Session = Depends(get_db)):
    profile = db.query(AvatarProfile).filter(AvatarProfile.user_id == user_id).first()
    if not profile:
        profile = AvatarProfile(user_id=user_id)
        db.add(profile)
    profile.body_type = payload.body_type
    profile.skin_tone = payload.skin_tone
    profile.hair_style = payload.hair_style
    profile.avatar_config_json = json.dumps(payload.avatar_config)
    db.commit()
    db.refresh(profile)
    return get_avatar(user_id, db)


@app.post("/api/avatar/{user_id}/analyze-photo")
async def analyze_avatar_photo(
    user_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    ext = Path(file.filename or "body.jpg").suffix or ".jpg"
    fname = f"avatar_{user_id}_{uuid.uuid4().hex[:8]}{ext}"
    dest = UPLOAD_DIR / fname
    content = await file.read()
    dest.write_bytes(content)

    analysis = analyze_body_photo(str(dest))

    profile = db.query(AvatarProfile).filter(AvatarProfile.user_id == user_id).first()
    if not profile:
        profile = AvatarProfile(user_id=user_id)
        db.add(profile)

    photos = json.loads(profile.reference_photos_json or "[]")
    photo_url = f"/uploads/{fname}"
    photos.append(photo_url)

    preset_dims = {
        "Hourglass": {"shoulder_width": 48, "waist_curve": 32, "hip_width": 52},
        "Pear": {"shoulder_width": 42, "waist_curve": 35, "hip_width": 58},
        "Athletic": {"shoulder_width": 56, "waist_curve": 40, "hip_width": 46},
        "Rectangle": {"shoulder_width": 48, "waist_curve": 44, "hip_width": 48},
        "Apple": {"shoulder_width": 52, "waist_curve": 50, "hip_width": 48},
    }
    dims = preset_dims.get(analysis["body_type"], preset_dims["Hourglass"])
    existing_cfg = json.loads(profile.avatar_config_json or "{}")
    existing_cfg.update({
        **dims,
        "height_scale": existing_cfg.get("height_scale", 1.0),
        "posture": existing_cfg.get("posture", "Balanced"),
        "undertone": analysis["undertone"],
        "shoulder_hip_ratio": analysis["shoulder_hip_ratio"],
        "waist_hip_ratio": analysis["waist_hip_ratio"],
    })

    profile.body_type = analysis["body_type"]
    profile.skin_tone = analysis["skin_tone"]
    profile.avatar_config_json = json.dumps(existing_cfg)
    profile.reference_photos_json = json.dumps(photos[-6:])
    db.commit()

    return {
        "analysis": analysis,
        "photo_url": photo_url,
        "profile": get_avatar(user_id, db),
    }


# ---------- Manual Measurement Passport ----------
@app.get("/api/measurements/{user_id}")
def get_measurements(user_id: int, db: Session = Depends(get_db)):
    items = db.query(Measurement).filter(Measurement.user_id == user_id).all()
    return [_measurement_to_dict(m) for m in items]


@app.post("/api/measurements/{user_id}")
def create_measurement(user_id: int, payload: MeasurementIn, db: Session = Depends(get_db)):
    m = Measurement(user_id=user_id, **payload.model_dump())
    db.add(m)
    db.commit()
    db.refresh(m)
    return _measurement_to_dict(m)


@app.put("/api/measurements/item/{measurement_id}")
def update_measurement(measurement_id: int, payload: MeasurementIn, db: Session = Depends(get_db)):
    m = db.query(Measurement).filter(Measurement.id == measurement_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Measurement profile not found")
    for k, v in payload.model_dump().items():
        setattr(m, k, v)
    db.commit()
    db.refresh(m)
    return _measurement_to_dict(m)


@app.delete("/api/measurements/item/{measurement_id}")
def delete_measurement(measurement_id: int, db: Session = Depends(get_db)):
    m = db.query(Measurement).filter(Measurement.id == measurement_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Measurement profile not found")
    db.delete(m)
    db.commit()
    return {"deleted": True}


# ---------- Orders Marketplace & Anti-Leakage Commission ----------
@app.get("/api/orders")
def list_orders(
    viewer_tailor_id: Optional[int] = Query(default=None),
    customer_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(Order).order_by(Order.id.desc())
    if customer_id is not None:
        q = q.filter(Order.customer_id == customer_id)
    orders = q.all()
    return [_serialize_order(db, o, viewer_tailor_id=viewer_tailor_id) for o in orders]


@app.post("/api/orders")
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    customer = db.query(User).filter(User.id == payload.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    measurement = db.query(Measurement).filter(Measurement.id == payload.measurement_id).first()
    if not measurement:
        raise HTTPException(status_code=404, detail="Measurement profile not found")

    # Apply REPEAT150 loyalty coupon if valid
    stitching_fee = float(payload.stitching_fee)
    if payload.apply_coupon == "REPEAT150" and customer.loyalty_credits >= 150:
        customer.loyalty_credits -= 150
        stitching_fee = max(300.0, stitching_fee - 150.0)

    tp = generate_tech_pack(
        order_title=payload.title,
        garment_type=payload.garment_type,
        fabric_type=payload.fabric_type,
        fabric_color_hex=payload.fabric_color_hex,
        trims=payload.required_trims,
        measurement=_measurement_to_dict(measurement),
        design_prompt=payload.design_prompt,
    )

    order = Order(
        customer_id=payload.customer_id,
        tailor_id=None,
        title=payload.title,
        garment_type=payload.garment_type,
        design_prompt=payload.design_prompt,
        avatar_preview_json=json.dumps(payload.avatar_preview),
        fabric_type=payload.fabric_type,
        fabric_color_hex=payload.fabric_color_hex,
        required_trims_json=json.dumps(payload.required_trims),
        measurement_id=payload.measurement_id,
        material_budget=payload.material_budget,
        stitching_fee=stitching_fee,
        platform_commission_pct=12.0,
        is_repeat_pair=False,
        deadline_date=payload.deadline_date,
        status="OPEN",
        tech_pack_json=json.dumps(tp),
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return _serialize_order(db, order)


@app.post("/api/orders/{order_id}/accept")
def accept_order(order_id: int, payload: AcceptOrderIn, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status != "OPEN":
        raise HTTPException(status_code=400, detail="Order is already accepted or completed")

    tailor = db.query(User).filter(User.id == payload.tailor_id, User.role == "tailor").first()
    if not tailor:
        raise HTTPException(status_code=404, detail="Verified tailor not found")

    repeat = _is_repeat_pair(db, order.customer_id, tailor.id)
    order.tailor_id = tailor.id
    order.is_repeat_pair = repeat
    order.platform_commission_pct = 0.0 if repeat else 12.0
    order.status = "ACCEPTED"

    # Ensure tech pack is populated
    measurement = db.query(Measurement).filter(Measurement.id == order.measurement_id).first()
    if measurement:
        tp = generate_tech_pack(
            order_title=order.title,
            garment_type=order.garment_type,
            fabric_type=order.fabric_type,
            fabric_color_hex=order.fabric_color_hex,
            trims=json.loads(order.required_trims_json or "[]"),
            measurement=_measurement_to_dict(measurement),
            design_prompt=order.design_prompt,
        )
        order.tech_pack_json = json.dumps(tp)

    db.commit()
    db.refresh(order)
    return _serialize_order(db, order, viewer_tailor_id=tailor.id)


@app.get("/api/orders/{order_id}/tech-pack")
def get_tech_pack(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return json.loads(order.tech_pack_json or "{}")


# ---------- Stage-Gate AI Visual Quality Checker ----------
@app.get("/api/orders/{order_id}/stage-gates")
def get_stage_gates(order_id: int, db: Session = Depends(get_db)):
    gates = (
        db.query(StageGate)
        .filter(StageGate.order_id == order_id)
        .order_by(StageGate.id.asc())
        .all()
    )
    return [
        {
            "id": g.id,
            "order_id": g.order_id,
            "gate_stage": g.gate_stage,
            "photo_url": g.photo_url,
            "ai_match_score": g.ai_match_score,
            "ai_verdict": g.ai_verdict,
            "ai_feedback_notes": g.ai_feedback_notes,
            "verified_at": g.verified_at.isoformat() if g.verified_at else None,
        }
        for g in gates
    ]


@app.post("/api/orders/{order_id}/stage-gates")
async def upload_stage_gate(
    order_id: int,
    gate_stage: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if gate_stage not in ("RAW_FABRIC", "PRE_CUT_CHALK", "FINAL_STITCHED"):
        raise HTTPException(status_code=400, detail="Invalid gate_stage")

    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    ext = Path(file.filename or "gate.jpg").suffix or ".jpg"
    fname = f"order_{order_id}_{gate_stage}_{uuid.uuid4().hex[:6]}{ext}"
    dest = UPLOAD_DIR / fname
    content = await file.read()
    dest.write_bytes(content)

    evaluation = evaluate_stage_gate_photo(
        image_path=str(dest),
        gate_stage=gate_stage,
        target_hex=order.fabric_color_hex,
        fabric_type=order.fabric_type,
        garment_type=order.garment_type,
    )

    photo_url = f"/uploads/{fname}"

    # Upsert gate record for this stage
    existing = (
        db.query(StageGate)
        .filter(StageGate.order_id == order_id, StageGate.gate_stage == gate_stage)
        .first()
    )
    if existing:
        existing.photo_url = photo_url
        existing.ai_match_score = evaluation["ai_match_score"]
        existing.ai_verdict = evaluation["ai_verdict"]
        existing.ai_feedback_notes = evaluation["ai_feedback_notes"]
        gate_obj = existing
    else:
        gate_obj = StageGate(
            order_id=order_id,
            gate_stage=gate_stage,
            photo_url=photo_url,
            ai_match_score=evaluation["ai_match_score"],
            ai_verdict=evaluation["ai_verdict"],
            ai_feedback_notes=evaluation["ai_feedback_notes"],
        )
        db.add(gate_obj)

    # Advance order status if gate passed (or allow progression with recorded audit)
    stage_to_status = {
        "RAW_FABRIC": "FABRIC_VERIFIED",
        "PRE_CUT_CHALK": "CUTTING_VERIFIED",
        "FINAL_STITCHED": "COMPLETED",
    }
    if evaluation["ai_verdict"] == "PASSED":
        prev_status = order.status
        order.status = stage_to_status[gate_stage]
        if gate_stage == "FINAL_STITCHED" and prev_status != "COMPLETED":
            customer = db.query(User).filter(User.id == order.customer_id).first()
            if customer:
                customer.completed_orders += 1
                customer.loyalty_credits += 150
            if order.tailor_id:
                tailor = db.query(User).filter(User.id == order.tailor_id).first()
                if tailor:
                    tailor.completed_orders += 1

    db.commit()
    db.refresh(gate_obj)

    return {
        "gate": {
            "id": gate_obj.id,
            "order_id": gate_obj.order_id,
            "gate_stage": gate_obj.gate_stage,
            "photo_url": gate_obj.photo_url,
            "ai_match_score": gate_obj.ai_match_score,
            "ai_verdict": gate_obj.ai_verdict,
            "ai_feedback_notes": gate_obj.ai_feedback_notes,
            "metrics": evaluation.get("metrics", {}),
        },
        "order": _serialize_order(db, order, viewer_tailor_id=order.tailor_id),
    }


# ---------- Anti-Leakage Loyalty Vault ----------
@app.get("/api/loyalty/{user_id}")
def get_loyalty_vault(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.role == "customer":
        orders = db.query(Order).filter(Order.customer_id == user_id).all()
    else:
        orders = db.query(Order).filter(Order.tailor_id == user_id).all()

    repeat_orders = [o for o in orders if o.is_repeat_pair]
    commission_saved = sum(round(o.stitching_fee * 0.12, 2) for o in repeat_orders)

    # Identify tailors the customer has already completed an order with
    completed_tailor_ids = {
        o.tailor_id for o in orders if o.status == "COMPLETED" and o.tailor_id
    }
    matched_tailors = []
    for tid in completed_tailor_ids:
        t = db.query(User).filter(User.id == tid).first()
        if t:
            matched_tailors.append({
                "id": t.id,
                "name": t.name,
                "city": t.city,
                "rating": t.rating,
                "commission_rate": "0% Repeat Moat",
            })

    return {
        "user_id": user.id,
        "role": user.role,
        "loyalty_credits": user.loyalty_credits,
        "completed_orders": user.completed_orders,
        "repeat_orders_count": len(repeat_orders),
        "commission_saved_inr": round(commission_saved, 2),
        "active_coupon": "REPEAT150" if user.loyalty_credits >= 150 else None,
        "matched_repeat_tailors": matched_tailor_ids_list(matched_tailors),
    }


def matched_tailor_ids_list(items: list) -> list:
    return items
