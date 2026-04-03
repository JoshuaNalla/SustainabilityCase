# CMCEP Website

A full-stack concept site for a college-facing mattress lifecycle service.

## What it includes

- Public landing page for colleges to contact the company and enroll in the service
- Demo employee login for development
- Internal mattress tracking dashboard with QR-based records and status badge updates
- React + Vite frontend
- Flask backend API

## Run the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python3 app.py
```

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API requests to the Flask server on `http://localhost:5000`.
