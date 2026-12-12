import json
from typing import Dict, Any, List


GARMENT_BASE_METERS = {
    "Blouse": 1.0,
    "Kurti": 2.3,
    "Lehenga": 4.2,
    "Shirt": 2.1,
    "Suit": 3.4,
    "Gown": 4.5,
}

EASE_MAP = {
    "Snug (+0.5 in ease)": 0.5,
    "Regular (+1.5 in ease)": 1.5,
    "Relaxed (+2.5 in ease)": 2.5,
}

LABELS_I18N = {
    "en": {
        "title": "Digital Karigar Tech-Pack & Cutting Pattern",
        "front_panel": "Front Bodice / Panel",
        "back_panel": "Back Panel",
        "sleeve_panel": "Sleeve Cap & Drop",
        "neck_depth": "Neckline Depth",
        "chest_cut": "Chest Cut (w/ Ease)",
        "waist_cut": "Waist Cut (w/ Darts)",
        "shoulder_span": "Shoulder Span",
        "seam_allowance": "Seam Allowance",
        "fabric_44": "44\" Width Requirement",
        "fabric_60": "60\" Width Requirement",
        "trims_title": "Mandatory Trims & Notions Checklist",
        "cutting_notes": "Master Cutting Instructions",
        "dart_note": "Mark 1.0\" bust/waist darts cleanly before cutting.",
    },
    "ta": {
        "title": "டிஜிட்டல் கரிகார் டெக்-பேக் & வெட்டு வரைபடம்",
        "front_panel": "முன்பக்க அளவு (Front Panel)",
        "back_panel": "பின்பக்க அளவு (Back Panel)",
        "sleeve_panel": "கை அளவு (Sleeve)",
        "neck_depth": "கழுத்து ஆழம் (Neck Depth)",
        "chest_cut": "மார்பு சுற்றளவு (+ தளர்வு)",
        "waist_cut": "இடுப்பு சுற்றளவு (+ டார்ட்)",
        "shoulder_span": "தோள்பட்டை அகலம்",
        "seam_allowance": "தையல் இடைவெளி (Seam)",
        "fabric_44": "44\" அகல துணி அளவு",
        "fabric_60": "60\" அகல துணி அளவு",
        "trims_title": "தேவையான உதிரிபாகங்கள் பட்டியல்",
        "cutting_notes": "மாஸ்டர் வெட்டு குறிப்புகள்",
        "dart_note": "வெட்டுவதற்கு முன் 1.0\" டார்ட் அளவுகளை சாக்பீஸால் குறிக்கவும்.",
    },
    "hi": {
        "title": "डिजिटल कारीगर टेक-पैक और कटिंग पैटर्न",
        "front_panel": "फ्रंट पैनल (आगे का भाग)",
        "back_panel": "बैक पैनल (पीछे का भाग)",
        "sleeve_panel": "स्लीव पैटर्न (आस्तीन)",
        "neck_depth": "गले की गहराई (Neck Depth)",
        "chest_cut": "चेस्ट कट (ईज़ सहित)",
        "waist_cut": "कमर कट (डार्ट सहित)",
        "shoulder_span": "कंधे की चौड़ाई",
        "seam_allowance": "सीम अलाउंस (सिलाई मार्जिन)",
        "fabric_44": "44\" पना कपड़ा आवश्यकता",
        "fabric_60": "60\" पना कपड़ा आवश्यकता",
        "trims_title": "आवश्यक ट्रिम्स और सामग्री सूची",
        "cutting_notes": "मास्टर कटिंग निर्देश",
        "dart_note": "काटने से पहले 1.0\" डार्ट निशान चॉक से स्पष्ट लगाएं।",
    },
}


def compute_fabric_meters(garment_type: str, measurement: Dict[str, Any]) -> Dict[str, float]:
    base = GARMENT_BASE_METERS.get(garment_type, 2.5)
    chest = float(measurement.get("chest") or 36.0)
    top_len = float(measurement.get("top_length") or 15.0)
    bottom_len = float(measurement.get("bottom_length") or 39.0)
    sleeve_len = float(measurement.get("sleeve_length") or 11.0)

    size_factor = max(0.9, (chest - 32.0) * 0.035 + 1.0)
    length_extra = 0.0
    if garment_type in ("Kurti", "Gown", "Suit"):
        length_extra = max(0.0, (top_len - 36.0) * 0.03)
    if garment_type in ("Lehenga", "Suit"):
        length_extra += max(0.0, (bottom_len - 38.0) * 0.04)
    sleeve_extra = max(0.0, (sleeve_len - 10.0) * 0.025)

    meters_44 = round((base * size_factor) + length_extra + sleeve_extra, 2)
    meters_60 = round(meters_44 * 0.78, 2)
    return {"width_44_meters": meters_44, "width_60_meters": meters_60}


def generate_tech_pack(
    order_title: str,
    garment_type: str,
    fabric_type: str,
    fabric_color_hex: str,
    trims: List[str],
    measurement: Dict[str, Any],
    design_prompt: str = "",
) -> Dict[str, Any]:
    ease = EASE_MAP.get(measurement.get("fit_preference", ""), 1.5)
    chest = float(measurement.get("chest") or 36.0)
    waist = float(measurement.get("waist") or 29.0)
    hip = float(measurement.get("hip") or 39.0)
    shoulder = float(measurement.get("shoulder") or 14.5)
    armhole = float(measurement.get("armhole") or 16.0)
    sleeve_len = float(measurement.get("sleeve_length") or 11.0)
    top_len = float(measurement.get("top_length") or 15.0)
    neck = float(measurement.get("neck") or 14.0)

    # Quarter-pattern cutting dimensions (inches)
    front_chest_q = round((chest + ease) / 4.0 + 0.75, 2)
    front_waist_q = round((waist + ease) / 4.0 + 1.25, 2)  # +1" dart + 0.75" seam
    front_hip_q = round((hip + ease) / 4.0 + 0.75, 2)
    neck_width = round(neck / 5.2, 2)
    front_neck_depth = round(6.2 if garment_type in ("Blouse", "Lehenga") else 6.8, 2)
    back_neck_depth = round(8.5 if garment_type == "Blouse" else 4.0, 2)
    sleeve_cap_height = round(armhole / 4.2, 2)

    yardage = compute_fabric_meters(garment_type, measurement)

    return {
        "order_title": order_title,
        "garment_type": garment_type,
        "fabric_type": fabric_type,
        "fabric_color_hex": fabric_color_hex,
        "design_prompt": design_prompt,
        "ease_inches": ease,
        "seam_allowance_inches": 0.75,
        "yardage": yardage,
        "trims_checklist": trims,
        "pattern_specs": {
            "shoulder_span_in": shoulder,
            "half_shoulder_in": round(shoulder / 2.0, 2),
            "neck_width_in": neck_width,
            "front_neck_depth_in": front_neck_depth,
            "back_neck_depth_in": back_neck_depth,
            "front_chest_quarter_in": front_chest_q,
            "front_waist_quarter_in": front_waist_q,
            "front_hip_quarter_in": front_hip_q,
            "armhole_curve_in": round(armhole / 2.0, 2),
            "top_length_in": top_len,
            "sleeve_length_in": sleeve_len,
            "sleeve_cap_height_in": sleeve_cap_height,
            "dart_intake_in": 1.0,
        },
        "i18n_labels": LABELS_I18N,
        "notes": measurement.get("notes", ""),
    }
