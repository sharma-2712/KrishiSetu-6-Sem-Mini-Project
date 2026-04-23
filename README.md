# Krishi Setu

Krishi Setu is a full-stack agriculture assistant that combines a React frontend, an Express/MongoDB API, and a FastAPI plant-disease service. The app supports authenticated crop workflows such as disease detection, irrigation advice, moisture data collection, multilingual content, and AI-assisted recommendations.

## What This Project Includes

- A Vite + React frontend with protected user flows for login, signup, soil health, fertilizer guidance, disease detection, and feature pages.
- An Express API for authentication, irrigation advice, moisture data, translation content, and device ingestion.
- A FastAPI + PyTorch service for plant disease classification and AI-based treatment recommendations.
- Stored model artifacts and training references for plant disease detection.

## Architecture

1. Frontend talks to backend1 at `http://localhost:3000/api`.
2. backend1 talks to backend2 at `http://127.0.0.1:5000` by default.
3. backend2 loads the TorchScript plant disease model and can optionally call OpenAI for richer recommendations.

## Tech Stack

- Frontend: React 19, Vite, React Router, Zustand, Tailwind CSS, i18next, GSAP, Leaflet, Three.js
- backend1: Node.js, Express 5, MongoDB, Mongoose, Multer, Socket.IO, Passport, JSON Web Tokens, LangChain, OpenAI
- backend2: FastAPI, Uvicorn, PyTorch, NumPy, Pillow, OpenCV, LangChain, OpenAI

## Project Structure

```text
Krishi Setu/
├── backend1/           # Express + MongoDB API
├── backend2/           # FastAPI plant disease service
├── frontend/           # React/Vite client
├── plant_disease_model_*.pth
└── README.md
```

## Main Features

- User authentication with cookie-based JWT sessions.
- Plant disease image upload and prediction history.
- AI-generated treatment and prevention recommendations.
- Irrigation advice based on location, crop type, soil type, and weather data.
- Moisture and device data ingestion for dashboard use.
- Multilingual UI support with cached translations served from the backend.
- Protected routes for authenticated users.

## Frontend Pages

- Home
- About Us
- Contact Us
- Soil Health
- Fertilizer Guide
- Disease Detection
- Features
- Login
- Sign Up
- Irrigation Advisor is present in the codebase but currently not routed in the main app.

## Backend APIs

### backend1 - Express API

Base URL: `http://localhost:3000/api`

#### Auth

- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/check`

#### Disease Processing

- `POST /processing`
- `GET /processing/history/:userId`
- `GET /processing/detection/:detectionId`
- `GET /processing/stats/:userId`
- `GET /processing/health`

#### Irrigation

- `POST /irrigation`
- `GET /irrigation/history`
- `GET /irrigation/details/:irrigationId`
- `GET /irrigation/stats`
- `GET /irrigation/health`

#### Translation

- `GET /translate/:lang`

#### Moisture and Device Data

- `GET /moisture`
- `GET /device/test`
- `POST /device/data`

### backend2 - FastAPI Service

Base URL: `http://127.0.0.1:5000`

- `GET /`
- `POST /predict`
- `POST /get-recommendations`
- `GET /health`

## Environment Variables

### backend1

Required or used by the code:

- `PORT` - Express server port
- `MONGODB_URI` - MongoDB connection string
- `SECRET` - JWT signing secret
- `OPENAI_API_KEY` - irrigation advice generation
- `AZURE_TRANSLATOR_KEY` - translation service key
- `AZURE_TRANSLATOR_REGION` - translation service region
- `BACKEND2_URL` - optional override for the FastAPI service URL
- `BACKEND2_RECOMMENDATION_TIMEOUT_MS` - optional timeout for recommendation calls
- `NODE_ENV` - controls cookie security and error detail behavior

### backend2

Required or used by the code:

- `OPENAI_API_KEY` - enables AI-generated recommendations
- `MODEL_PATH` - optional model path override
- `MODEL_INPUT_SIZE` - optional image size override, default `256`

## Setup

### 1. Start backend2 first

The disease-processing backend expects the FastAPI service to be available before image uploads are processed.

```bash
cd backend2
python -m pip install -r requirements.txt
python run_server.py
```

If you prefer, you can also run:

```bash
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```

### 2. Start backend1

```bash
cd backend1
npm install
npm run dev
```

Make sure `backend1` can reach MongoDB and the FastAPI service. The frontend expects this API on port `3000` by default.

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite app runs on `http://localhost:5173` by default.

## Model Files

- The runtime disease service uses the TorchScript model file `plant_disease_model_torchscript.pt`.
- The service looks for the model inside `backend2/model/` first and also falls back to the project root.
- Additional `.pth` files are included in the repository as training/export artifacts.
- `backend2/model/README.md` documents the optional `best_plant_disease_model.h5` placeholder used by the original model package.

## Notes

- Authenticated routes use a JWT cookie named `jwt`.
- The frontend syncs translated JSON content from `GET /api/translate/:lang` when the active language is not English.
- Disease upload flows store the uploaded file temporarily and then clean it up after processing.
- If you change the backend1 port, update `frontend/src/lib/axios.js` so the UI keeps pointing at the correct API.

## Useful Local URLs

- Frontend: `http://localhost:5173`
- backend1 health: `http://localhost:3000/api/processing/health`
- backend2 health: `http://127.0.0.1:5000/health`

## License

No explicit license file is included in the repository.