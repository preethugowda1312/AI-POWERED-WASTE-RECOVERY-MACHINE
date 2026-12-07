from __future__ import annotations

import io
import os
import sqlite3
import time
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal, Optional

import numpy as np
import onnxruntime as ort
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "public" / "models" / "wastewise-yolo.onnx"
IANY_MODEL_PATH = BASE_DIR / "public" / "models" / "iany-waste-v1.onnx"
DB_PATH = Path(__file__).resolve().parent / "waste_recovery.db"

WASTEWISE_LABELS = [
    "battery",
    "biological",
    "cardboard",
    "glass",
    "metal",
    "paper",
    "plastic",
    "trash",
]

IANY_LABELS = [
    "can",
    "glass",
    "organic",
    "other",
    "paper",
    "plastic_bottle",
    "plastic_other",
]

CLASS_REGISTRY = {
    "biological": {
        "objectName": "Organic / Biological Waste",
        "category": "ORGANIC_WET",
        "categoryLabel": "Organic / Wet Waste",
        "bin": "WET_BIN",
        "binLabel": "WET WASTE BIN",
        "recyclable": False,
        "hazardous": False,
        "explanation": "Identified as biodegradable organic matter containing natural moisture and compostable nutrients.",
        "disposalInstruction": "Deposit into the Green WET WASTE BIN. Keep free of plastic bags or synthetic wrappers.",
        "recyclingTip": "Suitable for aerobic composting or biogas generation.",
    },
    "organic": None,  # alias handled in resolver
    "plastic_bottle": {
        "objectName": "Recyclable Plastic Bottle (PET / HDPE)",
        "category": "RECYCLABLE_DRY",
        "categoryLabel": "Recyclable / Dry Waste",
        "bin": "DRY_BIN",
        "binLabel": "DRY WASTE BIN",
        "recyclable": True,
        "hazardous": False,
        "explanation": "Identified as a rigid single-polymer plastic container accepted by mechanical recyclers.",
        "disposalInstruction": "Empty liquid, lightly rinse, and place in the Blue DRY WASTE BIN (Recyclable).",
        "recyclingTip": "Clean PET/HDPE bottles retain high reprocessing value.",
    },
    "plastic": {
        "objectName": "Recyclable Rigid Plastic",
        "category": "RECYCLABLE_DRY",
        "categoryLabel": "Recyclable / Dry Waste",
        "bin": "DRY_BIN",
        "binLabel": "DRY WASTE BIN",
        "recyclable": True,
        "hazardous": False,
        "explanation": "Identified as dry molded plastic material suitable for dry-stream recovery when uncontaminated.",
        "disposalInstruction": "Ensure item is dry and food-free, then place in the Blue DRY WASTE BIN (Recyclable).",
        "recyclingTip": "Grease-stained or multilayer film plastics should be treated as non-recyclable dry waste.",
    },
    "paper": {
        "objectName": "Paper Waste",
        "category": "RECYCLABLE_DRY",
        "categoryLabel": "Recyclable / Dry Waste",
        "bin": "DRY_BIN",
        "binLabel": "DRY WASTE BIN",
        "recyclable": True,
        "hazardous": False,
        "explanation": "Identified as dry cellulose fiber suitable for paper mill repulping.",
        "disposalInstruction": "Keep clean and dry, flatten, and place in the Blue DRY WASTE BIN (Recyclable).",
        "recyclingTip": "Avoid mixing wet or oil-soaked paper with clean paper fibers.",
    },
    "cardboard": {
        "objectName": "Corrugated Cardboard",
        "category": "RECYCLABLE_DRY",
        "categoryLabel": "Recyclable / Dry Waste",
        "bin": "DRY_BIN",
        "binLabel": "DRY WASTE BIN",
        "recyclable": True,
        "hazardous": False,
        "explanation": "Identified as dry corrugated or boxboard fiber with high recyclability.",
        "disposalInstruction": "Flatten box, remove packing foam, and place in the Blue DRY WASTE BIN (Recyclable).",
        "recyclingTip": "Flatten cartons to reduce collection volume.",
    },
    "metal": {
        "objectName": "Metal / Aluminum Can",
        "category": "RECYCLABLE_DRY",
        "categoryLabel": "Recyclable / Dry Waste",
        "bin": "DRY_BIN",
        "binLabel": "DRY WASTE BIN",
        "recyclable": True,
        "hazardous": False,
        "explanation": "Identified as recyclable ferrous or aluminum metal scrap.",
        "disposalInstruction": "Empty and rinse briefly, then place in the Blue DRY WASTE BIN (Recyclable).",
        "recyclingTip": "Aluminum can be infinitely recycled using ~5% of virgin smelting energy.",
    },
    "can": None,
    "glass": {
        "objectName": "Glass Bottle / Jar",
        "category": "RECYCLABLE_DRY",
        "categoryLabel": "Recyclable / Dry Waste",
        "bin": "DRY_BIN",
        "binLabel": "DRY WASTE BIN",
        "recyclable": True,
        "hazardous": False,
        "explanation": "Identified as recyclable container glass suitable for cullet remelting.",
        "disposalInstruction": "Rinse contents and place carefully in the Blue DRY WASTE BIN (Recyclable).",
        "recyclingTip": "Keep broken ceramics and light bulbs out of container glass.",
    },
    "plastic_other": {
        "objectName": "Non-Recyclable Film / Multilayer Plastic",
        "category": "NON_RECYCLABLE_DRY",
        "categoryLabel": "Non-Recyclable / Dry Waste",
        "bin": "DRY_BIN",
        "binLabel": "DRY WASTE BIN",
        "recyclable": False,
        "hazardous": False,
        "explanation": "Identified as flexible film or multilayer laminated plastic that cannot be mechanically recycled.",
        "disposalInstruction": "Place in the Blue DRY WASTE BIN (Non-Recyclable / Residual Dry).",
        "recyclingTip": "Separating multilayer wrappers protects clean plastic recycling streams.",
    },
    "trash": {
        "objectName": "Non-Recyclable Mixed Dry Waste",
        "category": "NON_RECYCLABLE_DRY",
        "categoryLabel": "Non-Recyclable / Dry Waste",
        "bin": "DRY_BIN",
        "binLabel": "DRY WASTE BIN",
        "recyclable": False,
        "hazardous": False,
        "explanation": "Identified as soiled, composite, or residual dry waste lacking a recycling pathway.",
        "disposalInstruction": "Place in the Blue DRY WASTE BIN (Non-Recyclable / Residual Dry).",
        "recyclingTip": "Keep residual dry waste isolated from wet compostables and clean recyclables.",
    },
    "other": None,
    "battery": {
        "objectName": "Battery / Hazardous Dry Item",
        "category": "NON_RECYCLABLE_DRY",
        "categoryLabel": "Non-Recyclable / Dry Waste",
        "bin": "DRY_BIN",
        "binLabel": "DRY WASTE BIN",
        "recyclable": False,
        "hazardous": True,
        "explanation": "Identified as a battery containing heavy metals and reactive electrolytes.",
        "disposalInstruction": "Divert from standard bins—assign to Hazardous / Dry E-Waste drop-off.",
        "recyclingTip": "Tape battery terminals before delivering to an e-waste collection point.",
    },
}


def resolve_meta(label: str) -> dict:
    aliases = {"organic": "biological", "can": "metal", "other": "trash"}
    key = aliases.get(label, label)
    return CLASS_REGISTRY.get(key) or CLASS_REGISTRY["trash"]  # type: ignore[return-value]


class RawPredictionSchema(BaseModel):
    label: str
    normalizedLabel: str
    confidence: float
    mappedCategory: Literal["ORGANIC_WET", "RECYCLABLE_DRY", "NON_RECYCLABLE_DRY", "UNCERTAIN"]


class ClassificationResponse(BaseModel):
    id: str
    timestamp: str
    objectName: str
    rawLabel: str
    category: Literal["ORGANIC_WET", "RECYCLABLE_DRY", "NON_RECYCLABLE_DRY", "UNCERTAIN"]
    categoryLabel: str
    bin: Literal["WET_BIN", "DRY_BIN", "UNCERTAIN"]
    binLabel: str
    recyclable: bool
    hazardous: bool = False
    confidence: float
    confidenceTier: Literal["HIGH", "MODERATE", "LOW"]
    explanation: str
    disposalInstruction: str
    recyclingTip: str
    topPredictions: list[RawPredictionSchema]
    engineUsed: str
    engineDisplayName: str
    inferenceTimeMs: float
    source: str
    isDemoMode: bool = False


class DetectionRecordCreate(BaseModel):
    id: Optional[str] = None
    objectName: str = Field(..., min_length=1, max_length=120)
    rawLabel: str = Field(..., min_length=1, max_length=80)
    category: Literal["ORGANIC_WET", "RECYCLABLE_DRY", "NON_RECYCLABLE_DRY"]
    categoryLabel: str
    bin: Literal["WET_BIN", "DRY_BIN"]
    binLabel: str
    confidence: float = Field(..., ge=0, le=100)
    confidenceTier: Literal["HIGH", "MODERATE", "LOW"]
    timestamp: Optional[str] = None
    source: str = "camera_capture"
    engineUsed: str = "hybrid"
    isDemoMode: bool = False
    disposalInstruction: str = ""


class DetectionRecordOut(DetectionRecordCreate):
    serialNumber: int


@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS detections (
                serial_number INTEGER PRIMARY KEY AUTOINCREMENT,
                id TEXT UNIQUE NOT NULL,
                object_name TEXT NOT NULL,
                raw_label TEXT NOT NULL,
                category TEXT NOT NULL,
                category_label TEXT NOT NULL,
                bin TEXT NOT NULL,
                bin_label TEXT NOT NULL,
                confidence REAL NOT NULL,
                confidence_tier TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                source TEXT NOT NULL,
                engine_used TEXT NOT NULL,
                is_demo_mode INTEGER NOT NULL DEFAULT 0,
                disposal_instruction TEXT NOT NULL DEFAULT ''
            )
            """
        )


init_db()

_sessions: dict[str, ort.InferenceSession] = {}


def get_session(engine: str) -> ort.InferenceSession:
    if engine not in _sessions:
        path = IANY_MODEL_PATH if engine == "iany" else MODEL_PATH
        if not path.exists():
            raise HTTPException(status_code=503, detail=f"ONNX model not found at {path}")
        _sessions[engine] = ort.InferenceSession(str(path), providers=["CPUExecutionProvider"])
    return _sessions[engine]


app = FastAPI(
    title="Waste Recovery Machine API",
    description="AI-powered waste classification and segregation backend",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "waste-recovery-machine",
        "models": {
            "wastewise": MODEL_PATH.exists(),
            "iany": IANY_MODEL_PATH.exists(),
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/classify", response_model=ClassificationResponse)
async def classify_image(
    file: UploadFile = File(...),
    engine: Literal["wastewise", "iany"] = Query("wastewise"),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    raw_bytes = await file.read()
    if len(raw_bytes) > 12 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image size exceeds 12 MB limit.")

    try:
        image = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {exc}") from exc

    # Center-crop to square before resizing to 224x224
    w, h = image.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    image = image.crop((left, top, left + side, top + side)).resize((224, 224), Image.Resampling.BILINEAR)

    t0 = time.perf_counter()
    session = get_session(engine)
    input_name = session.get_inputs()[0].name

    if engine == "iany":
        arr = (np.asarray(image, dtype=np.float32) / 127.5) - 1.0
        tensor = arr[np.newaxis, ...]  # [1, 224, 224, 3]
        labels = IANY_LABELS
        engine_name = "iAny MobileNetV2 (FastAPI ONNX)"
    else:
        arr = np.asarray(image, dtype=np.float32) / 255.0
        tensor = arr.transpose(2, 0, 1)[np.newaxis, ...]  # [1, 3, 224, 224]
        labels = WASTEWISE_LABELS
        engine_name = "WasteWise YOLOv8n-cls (FastAPI ONNX)"

    probs = session.run(None, {input_name: tensor})[0][0]
    elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

    ranked_indices = np.argsort(probs)[::-1]
    top_idx = int(ranked_indices[0])
    top_label = labels[top_idx]
    confidence_pct = round(float(probs[top_idx]) * 100.0, 1)

    top_predictions = []
    for idx in ranked_indices[:3]:
        lbl = labels[int(idx)]
        meta = resolve_meta(lbl)
        top_predictions.append(
            RawPredictionSchema(
                label=lbl,
                normalizedLabel=meta["objectName"],
                confidence=float(probs[int(idx)]),
                mappedCategory=meta["category"],
            )
        )

    if confidence_pct >= 80.0:
        tier: Literal["HIGH", "MODERATE", "LOW"] = "HIGH"
    elif confidence_pct >= 60.0:
        tier = "MODERATE"
    else:
        tier = "LOW"

    if tier == "LOW":
        return ClassificationResponse(
            id=str(uuid.uuid4()),
            timestamp=datetime.now(timezone.utc).isoformat(),
            objectName="Unidentified Item",
            rawLabel=top_label,
            category="UNCERTAIN",
            categoryLabel="Uncertain Classification",
            bin="UNCERTAIN",
            binLabel="RE-SCAN REQUIRED",
            recyclable=False,
            hazardous=False,
            confidence=confidence_pct,
            confidenceTier="LOW",
            explanation="Model confidence is below the 60% reliability threshold.",
            disposalInstruction="Unable to confidently identify this waste. Please try again with clearer lighting or a single item centered in frame.",
            recyclingTip="Hold one item steady against a plain background and capture again.",
            topPredictions=top_predictions,
            engineUsed="backend_api",
            engineDisplayName=engine_name,
            inferenceTimeMs=elapsed_ms,
            source="image_upload",
            isDemoMode=False,
        )

    meta = resolve_meta(top_label)
    return ClassificationResponse(
        id=str(uuid.uuid4()),
        timestamp=datetime.now(timezone.utc).isoformat(),
        objectName=meta["objectName"],
        rawLabel=top_label,
        category=meta["category"],
        categoryLabel=meta["categoryLabel"],
        bin=meta["bin"],
        binLabel=meta["binLabel"],
        recyclable=meta["recyclable"],
        hazardous=meta["hazardous"],
        confidence=confidence_pct,
        confidenceTier=tier,
        explanation=meta["explanation"],
        disposalInstruction=meta["disposalInstruction"],
        recyclingTip=meta["recyclingTip"],
        topPredictions=top_predictions,
        engineUsed="backend_api",
        engineDisplayName=engine_name,
        inferenceTimeMs=elapsed_ms,
        source="image_upload",
        isDemoMode=False,
    )


@app.get("/api/history", response_model=list[DetectionRecordOut])
def list_history(limit: int = Query(200, ge=1, le=1000)):
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM detections ORDER BY serial_number DESC LIMIT ?", (limit,)
        ).fetchall()
    return [
        DetectionRecordOut(
            serialNumber=r["serial_number"],
            id=r["id"],
            objectName=r["object_name"],
            rawLabel=r["raw_label"],
            category=r["category"],
            categoryLabel=r["category_label"],
            bin=r["bin"],
            binLabel=r["bin_label"],
            confidence=r["confidence"],
            confidenceTier=r["confidence_tier"],
            timestamp=r["timestamp"],
            source=r["source"],
            engineUsed=r["engine_used"],
            isDemoMode=bool(r["is_demo_mode"]),
            disposalInstruction=r["disposal_instruction"],
        )
        for r in rows
    ]


@app.post("/api/history", response_model=DetectionRecordOut, status_code=201)
def add_history(record: DetectionRecordCreate):
    rec_id = record.id or str(uuid.uuid4())
    ts = record.timestamp or datetime.now(timezone.utc).isoformat()
    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO detections (
                id, object_name, raw_label, category, category_label,
                bin, bin_label, confidence, confidence_tier, timestamp,
                source, engine_used, is_demo_mode, disposal_instruction
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                rec_id,
                record.objectName,
                record.rawLabel,
                record.category,
                record.categoryLabel,
                record.bin,
                record.binLabel,
                record.confidence,
                record.confidenceTier,
                ts,
                record.source,
                record.engineUsed,
                int(record.isDemoMode),
                record.disposalInstruction,
            ),
        )
        serial = cur.lastrowid or 1
    return DetectionRecordOut(serialNumber=serial, id=rec_id, timestamp=ts, **record.model_dump(exclude={"id", "timestamp"}))


@app.delete("/api/history")
def clear_history():
    with get_db() as conn:
        conn.execute("DELETE FROM detections")
        conn.execute("DELETE FROM sqlite_sequence WHERE name='detections'")
    return {"cleared": True}
