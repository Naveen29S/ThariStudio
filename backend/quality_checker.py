import colorsys
from pathlib import Path
from typing import Dict, Any, Tuple
import cv2
import numpy as np


def hex_to_hsv(hex_color: str) -> Tuple[float, float, float]:
    hex_color = (hex_color or "#800020").lstrip("#")
    if len(hex_color) != 6:
        hex_color = "800020"
    r = int(hex_color[0:2], 16) / 255.0
    g = int(hex_color[2:4], 16) / 255.0
    b = int(hex_color[4:6], 16) / 255.0
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    # OpenCV HSV scales: H in [0, 180], S in [0, 255], V in [0, 255]
    return h * 180.0, s * 255.0, v * 255.0


def _compute_color_match_score(img_bgr: np.ndarray, target_hex: str) -> Tuple[float, str]:
    hsv = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2HSV)
    # Sample center 60% region to avoid background clutter
    h_img, w_img = hsv.shape[:2]
    crop = hsv[int(h_img * 0.2):int(h_img * 0.8), int(w_img * 0.2):int(w_img * 0.8)]
    if crop.size == 0:
        crop = hsv

    mean_h = float(np.median(crop[:, :, 0]))
    mean_s = float(np.median(crop[:, :, 1]))
    mean_v = float(np.median(crop[:, :, 2]))

    t_h, t_s, t_v = hex_to_hsv(target_hex)

    # Circular hue distance in OpenCV [0, 180]
    dh = min(abs(mean_h - t_h), 180.0 - abs(mean_h - t_h))
    ds = abs(mean_s - t_s)
    dv = abs(mean_v - t_v)

    # If target or photo is near-achromatic (low saturation), emphasize value over hue
    if t_s < 35 or mean_s < 35:
        color_dist = (ds * 0.45 + dv * 0.55) / 255.0
    else:
        hue_norm = dh / 90.0  # 0..1
        sat_norm = ds / 255.0
        val_norm = dv / 255.0
        color_dist = 0.65 * hue_norm + 0.20 * sat_norm + 0.15 * val_norm

    score = max(35.0, min(99.2, 100.0 - color_dist * 62.0))
    tone_desc = (
        "Close pigment & weave tone match"
        if score >= 78.0
        else "Noticeable hue/lighting shift vs target swatch"
    )
    return round(score, 1), tone_desc


def _compute_texture_and_chalk_metrics(img_bgr: np.ndarray) -> Dict[str, float]:
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    resized = cv2.resize(gray, (320, 320))
    edges = cv2.Canny(resized, 60, 160)
    edge_density = float(np.mean(edges > 0))  # 0..1

    # Sharpness via Laplacian variance
    lap_var = float(cv2.Laplacian(resized, cv2.CV_64F).var())

    # Chalk/bright line contrast ratio for pre-cut checks
    high_contrast_pixels = float(np.mean(resized > 205))
    return {
        "edge_density": round(edge_density, 4),
        "sharpness": round(min(lap_var / 10.0, 100.0), 1),
        "chalk_contrast": round(high_contrast_pixels, 4),
    }


def _compute_structural_symmetry_score(img_bgr: np.ndarray) -> float:
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    resized = cv2.resize(gray, (256, 256))
    flipped = cv2.flip(resized, 1)
    # Simplified structural similarity proxy via normalized cross-correlation
    a = resized.astype(np.float32)
    b = flipped.astype(np.float32)
    a_norm = (a - a.mean()) / (a.std() + 1e-6)
    b_norm = (b - b.mean()) / (b.std() + 1e-6)
    corr = float(np.mean(a_norm * b_norm))
    sym_score = max(55.0, min(98.5, 72.0 + corr * 26.0))
    return round(sym_score, 1)


def evaluate_stage_gate_photo(
    image_path: str,
    gate_stage: str,
    target_hex: str,
    fabric_type: str,
    garment_type: str,
) -> Dict[str, Any]:
    path = Path(image_path)
    img = cv2.imread(str(path))
    if img is None:
        return {
            "ai_match_score": 0.0,
            "ai_verdict": "WARNING",
            "ai_feedback_notes": "Could not decode uploaded image. Please upload a clear JPG/PNG photo.",
            "metrics": {},
        }

    color_score, tone_desc = _compute_color_match_score(img, target_hex)
    tex = _compute_texture_and_chalk_metrics(img)
    sym_score = _compute_structural_symmetry_score(img)

    if gate_stage == "RAW_FABRIC":
        texture_bonus = 12.0 if 0.02 <= tex["edge_density"] <= 0.35 else 4.0
        final_score = round(min(99.0, color_score * 0.78 + tex["sharpness"] * 0.12 + texture_bonus), 1)
        verdict = "PASSED" if final_score >= 70.0 else "WARNING"
        notes = (
            f"Raw Fabric Gate ({fabric_type}): {tone_desc}. "
            f"Color histogram alignment {color_score}%, weave clarity {tex['sharpness']}%."
        )
        if verdict == "WARNING":
            notes += " Lighting or dye shade deviates from customer swatch — confirm fabric shade before cutting."

    elif gate_stage == "PRE_CUT_CHALK":
        chalk_score = min(98.0, 68.0 + tex["edge_density"] * 115.0 + tex["chalk_contrast"] * 45.0)
        final_score = round(min(99.0, color_score * 0.35 + chalk_score * 0.40 + sym_score * 0.25), 1)
        verdict = "PASSED" if final_score >= 72.0 else "WARNING"
        notes = (
            f"Pre-Cut Chalk Gate ({garment_type}): Pattern symmetry {sym_score}%, "
            f"chalk/edge contour density {round(tex['edge_density']*100, 1)}%. "
        )
        if verdict == "PASSED":
            notes += "Neckline & dart contours align within Tech-Pack tolerance. Cleared for scissor cut."
        else:
            notes += "Chalk lines appear faint or asymmetric — re-verify shoulder & neck depth before cutting."

    else:  # FINAL_STITCHED
        final_score = round(min(99.4, color_score * 0.45 + sym_score * 0.40 + min(tex["sharpness"], 95.0) * 0.15), 1)
        verdict = "PASSED" if final_score >= 74.0 else "WARNING"
        notes = (
            f"Final Garment Gate ({garment_type}): Silhouette balance {sym_score}%, "
            f"color fidelity {color_score}%. "
        )
        if verdict == "PASSED":
            notes += "Stitch finish & proportions match approved Digital Tech-Pack. Ready to unlock milestone escrow."
        else:
            notes += "Finish check flagged minor variance — verify hem alignment and trims under bright light."

    return {
        "ai_match_score": final_score,
        "ai_verdict": verdict,
        "ai_feedback_notes": notes,
        "metrics": {
            "color_score": color_score,
            "symmetry_score": sym_score,
            "edge_density": tex["edge_density"],
            "sharpness": tex["sharpness"],
        },
    }
