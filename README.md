# Waste Recovery Machine

**Tagline:** *Turn Mixed Waste Into Separated Resources.*

An AI-powered engineering prototype web application that uses your device camera (via `MediaDevices.getUserMedia()`) or uploaded images to classify waste into three distinct environmental recovery streams:

1. **ORGANIC / WET WASTE** → **WET WASTE BIN** (Green) — vegetable peels, fruit waste, leftover food, leaves, tea waste.
2. **RECYCLABLE / DRY WASTE** → **DRY WASTE BIN** (Blue · Recyclable) — plastic bottles (PET/HDPE), cardboard, paper, metal cans, glass bottles.
3. **NON-RECYCLABLE / DRY WASTE** → **DRY WASTE BIN** (Blue · Non-Recyclable) — multilayer wrappers, flexible plastic films, contaminated packaging, mixed trash, hazardous batteries.

Dry waste is **never** assumed recyclable solely because it is dry—the classification engine explicitly separates clean recyclables from non-recyclable dry materials.

---

## AI Models & Classification Pipeline

All default AI inference runs **100% locally in the browser** via `onnxruntime-web` (WASM) with zero external API keys required:

| Engine | Source / License | Classes | Role |
| :--- | :--- | :--- | :--- |
| **WasteWise YOLOv8n-cls** | [`SriramRokkam/wastewise-garbage-cls`](https://huggingface.co/SriramRokkam/wastewise-garbage-cls) (Apache-2.0) | `battery`, `biological`, `cardboard`, `glass`, `metal`, `paper`, `plastic`, `trash` | Core 8-class ONNX classifier |
| **iAny MobileNetV2 Waste-v1** | [`sengtha/iany-waste-v1`](https://huggingface.co/sengtha/iany-waste-v1) (CC-BY-4.0) | `can`, `glass`, `organic`, `other`, `paper`, `plastic_bottle`, `plastic_other` | Separates `plastic_bottle` vs `plastic_other` (film/wrappers) |
| **Hybrid Waste Ensemble (Default)** | Combines WasteWise + iAny | 9 canonical waste classes | Fuses both ONNX models to distinguish recyclable vs non-recyclable dry plastics |
| **Custom Teachable Machine** | `@tensorflow/tfjs` | User-defined labels | Load any exported Google Teachable Machine `model.json` + `metadata.json` URL |
| **Demo / Test Sample Mode** | Built-in test fixture | 5 curated scenarios | Clearly labelled simulation mode for verification without a camera |

### Application Confidence Thresholds
- **≥ 80%:** High-confidence classification
- **60% – 79%:** Moderate-confidence classification
- **< 60%:** Uncertain (`"Unable to confidently identify this waste. Please try again."`)

---

## Project Structure

```text
├── public/
│   ├── models/
│   │   ├── wastewise-yolo.onnx      # Pretrained YOLOv8n-cls 8-class waste model
│   │   └── iany-waste-v1.onnx       # Pretrained MobileNetV2 7-class waste model
│   └── ort/                         # ONNX Runtime Web WASM binaries
├── backend/                         # Optional Python FastAPI + SQLite REST API
│   ├── main.py
│   └── requirements.txt
├── src/
│   ├── ai/
│   │   ├── classifierPipeline.ts    # 8-stage pipeline, confidence gate & demo samples
│   │   ├── onnxEngine.ts            # ONNX Runtime Web sessions & hybrid ensemble
│   │   ├── preprocessing.ts         # Center-crop & 224x224 tensor normalization
│   │   └── teachableMachineEngine.ts# TensorFlow.js Teachable Machine URL adapter
│   ├── components/                  # Navbar, Hero, LiveDetection, ResultCard, SmartBins, Analytics, History, About
│   ├── config/wasteMapping.ts       # Extensible waste class -> category -> bin mapping registry
│   ├── hooks/useCamera.ts           # MediaDevices webcam stream, device switching & error handling
│   ├── services/storageService.ts   # IndexedDB + LocalStorage + optional backend sync
│   ├── types/waste.ts               # TypeScript domain types
│   └── utils/                       # Analytics computations & RFC-4180 CSV exporter
├── .env.example
├── package.json
└── vite.config.ts
```

---

## Local Development Setup

### 1. Frontend (Standalone — Recommended for Quick Demo)

**Prerequisites:** Node.js 20+ (v22 LTS recommended)

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in Chrome, Edge, or Firefox.

### 2. Optional Python FastAPI Backend (REST API + SQLite)

If you want server-side ONNX inference (`/api/classify`) and persistent SQLite storage (`/api/history`) (Python 3.10–3.13 recommended for prebuilt `onnxruntime` wheels):

```bash
python -m pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

Then set `VITE_API_BASE_URL=http://localhost:8000` in `.env` and restart `npm run dev`.
FastAPI interactive Swagger documentation is available at `http://localhost:8000/docs`.

---

## Custom Teachable Machine Setup

1. Train an Image Project at [teachablemachine.withgoogle.com](https://teachablemachine.withgoogle.com/) using waste classes (e.g., `biological`, `plastic_bottle`, `plastic_other`, `paper`, `cardboard`, `metal`, `glass`, `trash`).
2. Click **Export Model → TensorFlow.js → Upload my model** to obtain your shareable URL (e.g., `https://teachablemachine.withgoogle.com/models/XXXX/`).
3. In the dashboard's **AI Model** dropdown, select **Custom Teachable Machine (TF.js URL)**, paste your URL, and click **Load & Validate**.

---

## Production Build & Deployment (Vercel / Netlify)

### Build locally
```bash
npm run build
npm run preview
```

### Deploy to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/).
3. Framework preset: **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. Ensure `public/models/*.onnx` and `public/ort/*` are committed so on-device inference works out of the box with zero external CORS errors.

### HTTPS Requirement for Camera Access
Browsers restrict `navigator.mediaDevices.getUserMedia()` to **secure contexts** only:
- `http://localhost` / `http://127.0.0.1` works during local development.
- Any remote or LAN deployment **must be served over HTTPS** (Vercel, Netlify, and Cloudflare Pages provide HTTPS automatically).
