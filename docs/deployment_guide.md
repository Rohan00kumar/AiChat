# 🚀 Single-Port Render Deployment Guide for AiChat

This guide explains how to deploy the entire **AiChat Enterprise Platform** (React Frontend + FastAPI Backend) as **1 Single Web Service running on 1 single port** on [Render](https://render.com).

---

## 🏗️ How Single-Port Deployment Works

1. **Frontend Build**: During build time (`npm run build`), Vite compiles the React frontend into static static assets in `frontend/dist/`.
2. **Unified Python Server**: FastAPI serves both:
   - All REST API endpoints at `/api/v1/*` and `/health`.
   - The compiled React UI assets at `/` and `/assets/*`.
3. **No CORS Issues**: Since frontend and backend run on the exact same port and domain, cross-origin resource sharing (CORS) is eliminated and performance is optimized.

---

## 🌟 Method 1: Automatic Blueprint Deployment (Recommended)

1. **Push Changes to GitHub**:
   ```bash
   git add .
   git commit -m "Update single-port deployment configuration"
   git push origin main
   ```

2. **Deploy on Render Dashboard**:
   - Go to [dashboard.render.com](https://dashboard.render.com/).
   - Click **New +** ➔ **Blueprint**.
   - Connect your repository (`Rohan00kumar/AiChat`).
   - Render reads `render.yaml` and sets up the single Web Service.
   - Click **Apply**.

---

## 🛠️ Method 2: Manual Web Service Setup on Render

If you prefer to configure manually on the Render Dashboard:

1. Click **New +** ➔ **Web Service**.
2. Connect your repository (`Rohan00kumar/AiChat`).
3. Set configuration:
   - **Name**: `aichat-app`
   - **Region**: Oregon (or nearest to you)
   - **Branch**: `main`
   - **Root Directory**: *(Leave blank - root of repo)*
   - **Runtime**: `Python 3`
   - **Build Command**:
     ```bash
     cd frontend && npm install && npm run build && cd ../backend && pip install -r requirements.txt
     ```
   - **Start Command**:
     ```bash
     cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
     ```
   - **Instance Type**: `Free`

4. Environment Variables:
   - `PYTHON_VERSION`: `3.10.12`
   - `ENVIRONMENT`: `production`
   - `SECRET_KEY`: *(random 32-char string)*
   - *(Optional)* `OPENAI_API_KEY`: *(your key)*
   - *(Optional)* `GEMINI_API_KEY`: *(your key)*

5. Click **Create Web Service**.

---

## 🧪 Local Test (Single Port)

You can test single-port execution locally on your machine anytime:

```bash
# 1. Build the React frontend
cd frontend
npm install
npm run build

# 2. Start the unified FastAPI server
cd ../backend
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Now open `http://localhost:8000` in your browser. Both the React Web UI and backend API endpoints will run on port `8000`!
