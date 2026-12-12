import hashlib
import json
from sqlalchemy.orm import Session
from models import User, AvatarProfile, Measurement, Order, StageGate
from tech_pack import generate_tech_pack


def hash_password(pw: str) -> str:
    return hashlib.sha256(pw.encode("utf-8")).hexdigest()


def seed_database(db: Session) -> None:
    if db.query(User).count() > 0:
        return

    # 1. Seed Demo Customer & 2 Verified Tailors
    ananya = User(
        name="Ananya Krishnan",
        email="ananya@stitchcraft.ai",
        password_hash=hash_password("demo123"),
        role="customer",
        city="Coimbatore",
        rating=4.95,
        completed_orders=3,
        loyalty_credits=350,
    )
    karthik = User(
        name="Master Karthik",
        email="karthik@stitchcraft.ai",
        password_hash=hash_password("demo123"),
        role="tailor",
        city="RS Puram, Coimbatore",
        rating=4.94,
        completed_orders=148,
        loyalty_credits=0,
    )
    meena = User(
        name="Meena Boutique",
        email="meena@stitchcraft.ai",
        password_hash=hash_password("demo123"),
        role="tailor",
        city="Gandhipuram, Coimbatore",
        rating=4.88,
        completed_orders=96,
        loyalty_credits=0,
    )
    db.add_all([ananya, karthik, meena])
    db.commit()
    db.refresh(ananya)
    db.refresh(karthik)
    db.refresh(meena)

    # 2. Seed Ananya's Permanent Avatar & Body Profile
    avatar = AvatarProfile(
        user_id=ananya.id,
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
        reference_photos_json=json.dumps([]),
    )
    db.add(avatar)

    # 3. Seed Manual Measurement Passport Profiles
    m_primary = Measurement(
        user_id=ananya.id,
        profile_name="Festive Ethnic Fit",
        unit="inches",
        neck=14.2,
        shoulder=14.5,
        chest=36.0,
        underbust=30.5,
        waist=29.0,
        hip=39.5,
        armhole=16.0,
        sleeve_length=10.5,
        top_length=15.0,
        bottom_length=40.0,
        fit_preference="Regular (+1.5 in ease)",
        notes="Prefer deep U-back with dori tie and padded front bodice.",
    )
    m_work = Measurement(
        user_id=ananya.id,
        profile_name="Workwear Kurti Fit",
        unit="inches",
        neck=14.0,
        shoulder=14.5,
        chest=36.5,
        underbust=31.0,
        waist=29.5,
        hip=40.0,
        armhole=16.5,
        sleeve_length=16.0,
        top_length=42.0,
        bottom_length=38.0,
        fit_preference="Relaxed (+2.5 in ease)",
        notes="Side slits starting at 21 inches; breathable cotton lining.",
    )
    db.add_all([m_primary, m_work])
    db.commit()
    db.refresh(m_primary)
    db.refresh(m_work)

    # 4. Seed 1 Completed Repeat Order (proves Ananya <-> Master Karthik are a repeat pair!)
    m_primary_dict = {
        "neck": m_primary.neck,
        "shoulder": m_primary.shoulder,
        "chest": m_primary.chest,
        "underbust": m_primary.underbust,
        "waist": m_primary.waist,
        "hip": m_primary.hip,
        "armhole": m_primary.armhole,
        "sleeve_length": m_primary.sleeve_length,
        "top_length": m_primary.top_length,
        "bottom_length": m_primary.bottom_length,
        "fit_preference": m_primary.fit_preference,
        "notes": m_primary.notes,
    }
    m_work_dict = {
        "neck": m_work.neck,
        "shoulder": m_work.shoulder,
        "chest": m_work.chest,
        "underbust": m_work.underbust,
        "waist": m_work.waist,
        "hip": m_work.hip,
        "armhole": m_work.armhole,
        "sleeve_length": m_work.sleeve_length,
        "top_length": m_work.top_length,
        "bottom_length": m_work.bottom_length,
        "fit_preference": m_work.fit_preference,
        "notes": m_work.notes,
    }

    past_trims = ["Pure Cotton Lining", "Concealed Side Zip", "Gold Zari Piping", "Handcrafted Tassels"]
    past_tp = generate_tech_pack(
        "Temple Maroon Bridal Blouse",
        "Blouse",
        "Pure Kanchipuram Silk",
        "#7B112C",
        past_trims,
        m_primary_dict,
        "Princess-cut bridal blouse with elbow sleeves and temple gold border.",
    )
    past_order = Order(
        customer_id=ananya.id,
        tailor_id=karthik.id,
        title="Temple Maroon Bridal Blouse",
        garment_type="Blouse",
        design_prompt="Princess-cut bridal blouse with elbow sleeves and temple gold border.",
        avatar_preview_json=json.dumps({
            "garment": "Blouse",
            "color": "#7B112C",
            "neckline": "Sweetheart",
            "sleeve": "Elbow",
        }),
        fabric_type="Pure Kanchipuram Silk",
        fabric_color_hex="#7B112C",
        required_trims_json=json.dumps(past_trims),
        measurement_id=m_primary.id,
        material_budget=1800.0,
        stitching_fee=1450.0,
        platform_commission_pct=12.0,
        is_repeat_pair=False,
        deadline_date="2026-11-28",
        status="COMPLETED",
        tech_pack_json=json.dumps(past_tp),
    )
    db.add(past_order)
    db.commit()
    db.refresh(past_order)

    # 5. Seed 3 Realistic Open Customer Design Requests
    r1_trims = ["Mulmul Lining", "Concealed Side Zip", "Gold Piping", "Padded Cups", "Dori Tassels"]
    r1 = Order(
        customer_id=ananya.id,
        tailor_id=None,
        title="Emerald Banarasi Zari Blouse",
        garment_type="Blouse",
        design_prompt="Boat-neck front with deep keyhole back, elbow-length sleeves, fine gold zari piping along cuffs.",
        avatar_preview_json=json.dumps({
            "garment": "Blouse",
            "color": "#0F5E4D",
            "neckline": "Boat Neck",
            "sleeve": "Elbow",
        }),
        fabric_type="Banarasi Silk Brocade",
        fabric_color_hex="#0F5E4D",
        required_trims_json=json.dumps(r1_trims),
        measurement_id=m_primary.id,
        material_budget=1650.0,
        stitching_fee=1350.0,
        platform_commission_pct=12.0,
        is_repeat_pair=False,
        deadline_date="2026-12-24",
        status="OPEN",
        tech_pack_json=json.dumps(
            generate_tech_pack(
                "Emerald Banarasi Zari Blouse",
                "Blouse",
                "Banarasi Silk Brocade",
                "#0F5E4D",
                r1_trims,
                m_primary_dict,
                "Boat-neck front with deep keyhole back, elbow-length sleeves.",
            )
        ),
    )

    r2_trims = ["Breathable Cotton Lining", "Mother-of-Pearl Buttons", "Side Pocket Tape"]
    r2 = Order(
        customer_id=ananya.id,
        tailor_id=None,
        title="Indigo Mulmul Block-Print Kurti Set",
        garment_type="Kurti",
        design_prompt="Mandarin collar straight A-line kurti with 3/4th cuffed sleeves and hidden side pockets.",
        avatar_preview_json=json.dumps({
            "garment": "Kurti",
            "color": "#1E3A6D",
            "neckline": "Mandarin Collar",
            "sleeve": "3/4 Sleeve",
        }),
        fabric_type="Handblock Mulmul Cotton",
        fabric_color_hex="#1E3A6D",
        required_trims_json=json.dumps(r2_trims),
        measurement_id=m_work.id,
        material_budget=1200.0,
        stitching_fee=950.0,
        platform_commission_pct=12.0,
        is_repeat_pair=False,
        deadline_date="2026-12-27",
        status="OPEN",
        tech_pack_json=json.dumps(
            generate_tech_pack(
                "Indigo Mulmul Block-Print Kurti Set",
                "Kurti",
                "Handblock Mulmul Cotton",
                "#1E3A6D",
                r2_trims,
                m_work_dict,
                "Mandarin collar straight A-line kurti with hidden pockets.",
            )
        ),
    )

    r3_trims = ["Satin Inner Lining", "Can-Can Net Layer", "Concealed Back Zip", "Sequined Lace Trim"]
    r3 = Order(
        customer_id=ananya.id,
        tailor_id=None,
        title="Crimson Georgette Flared Gown",
        garment_type="Gown",
        design_prompt="Fitted sweetheart bodice flowing into an 18-panel flared georgette skirt with scalloped hem.",
        avatar_preview_json=json.dumps({
            "garment": "Gown",
            "color": "#9E1B32",
            "neckline": "Sweetheart",
            "sleeve": "Sleeveless",
        }),
        fabric_type="Pure Viscose Georgette",
        fabric_color_hex="#9E1B32",
        required_trims_json=json.dumps(r3_trims),
        measurement_id=m_primary.id,
        material_budget=2600.0,
        stitching_fee=2100.0,
        platform_commission_pct=12.0,
        is_repeat_pair=False,
        deadline_date="2026-12-30",
        status="OPEN",
        tech_pack_json=json.dumps(
            generate_tech_pack(
                "Crimson Georgette Flared Gown",
                "Gown",
                "Pure Viscose Georgette",
                "#9E1B32",
                r3_trims,
                m_primary_dict,
                "Fitted sweetheart bodice flowing into flared skirt.",
            )
        ),
    )

    db.add_all([r1, r2, r3])
    db.commit()
