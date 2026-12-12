# தறி Studio (Thari Studio)

> **Two-Sided Hyperlocal Custom Tailoring, Permanent Avatar Atelier, Digital Karigar Tech-Pack & OpenCV Stage-Gate Quality Escrow Platform**

---

## Key Features

1. **Two-Role Workspace & Instant Persona Switcher**
   - **Customer Atelier:** Permanent Body-Type & Avatar Studio, 100% Manual Fit Passport, Custom Stitch Request Creator, Live Order Stepper & Anti-Leakage Loyalty Vault.
   - **Verified Tailor (Karigar):** Live Customer Design Feed with garment/fabric search & inline Fit Passport inspection, Material & Trim Procurement Manifest, Fixed Payout Ledger, Printable 1-Page Karigar Tech-Pack, and 3-Gate OpenCV Quality Verification Console.
2. **Permanent Mini-Avatar & OpenCV Body-Type Analyzer**
   - Upload a reference photo once (or run the built-in sample silhouette test) to extract silhouette proportions (`Hourglass`, `Pear`, `Athletic`, `Rectangle`, `Apple`), shoulder-to-hip ratio, and skin undertone.
3. **100% Manual Digital Fit Passport**
   - Guided visual tape-measure diagram for Neck, Shoulder, Chest/Bust, Underbust, Waist, Hip, Armhole, Sleeve Length, Top/Bottom Length, Ease preferences, and Karigar notes.
4. **Tailor-Procured Materials & 0% Repeat Moat**
   - Tailors procure specified fabrics and trims under transparent `Material Allowance + Fixed Stitching Fee` pricing. First-time orders carry a `12%` platform fee; repeat customer–tailor pairs unlock **0% commission** and `REPEAT150` loyalty credits.
5. **1-Page Digital Karigar Tech-Pack**
   - Auto-generated parametric 2D SVG flat-lay cutting diagram (Front, Back, Sleeve Cap), `44"` vs `60"` fabric meter calculator, trims checklist, and **English / தமிழ் / हिन्दी** toggle with print-to-PDF layout.
6. **3-Gate OpenCV Visual Quality Escrow**
   - Mandatory photo verification at **Gate 1 (Raw Fabric)**, **Gate 2 (Pre-Cut Chalk Marking)**, and **Gate 3 (Final Stitched Garment)** using OpenCV HSV color alignment, edge/chalk contour density, and structural symmetry scoring.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Custom SVG Avatar & Flat-Lay Pattern Renderer
- **Backend:** Python 3.12, FastAPI, Uvicorn, SQLAlchemy, SQLite, OpenCV (`opencv-python-headless`), NumPy, Pillow

---

## Quick Start

### 1. Backend (`/backend`)
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\uvicorn main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev
```

Open **http://127.0.0.1:5173/** in your browser.
