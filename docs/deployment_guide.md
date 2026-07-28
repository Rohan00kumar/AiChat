# 🚀 Render Deployment Guide for AiChat Enterprise Platform

This guide details how to deploy the **AiChat Enterprise Platform** (FastAPI Backend + React Frontend) on [Render](https://render.com).

---

## 🌟 Method 1: Automatic Blueprint Deployment (Recommended)

Render supports **Blueprints** (`render.yaml`), which automatically provisions both the Backend API service and the Frontend Static Site with a single click.

### Steps:
1. **Push Changes to GitHub**:
   Ensure all files (including `render.yaml`) are committed and pushed to your GitHub repository:
   ```bash
   git add .
   git commit -m "Add Render deployment configuration"
   git push origin main
   ```

2. **Log into Render**:
   - Go to [dashboard.render.com](https://dashboard.render.com/) and log in with your GitHub account.

3. **Create New Blueprint Instance**:
   - Click **New +** at the top right of the dashboard.
   - Select **Blueprint**.
   - Connect your GitHub repository (`Rohan00kumar/AiChat`).
   - Render will detect the `render.yaml` file automatically.

4. **Configure Environment Variables**:
   - Set any secret keys (e.g. `OPENAI_API_KEY`, `GEMINI_API_KEY`) if you wish to enable live AI LLM endpoints.
   - Click **Apply**. Render will automatically build and deploy both services!

---

## 🛠️ Method 2: Manual Deployment on Render Dashboard

If you prefer to set up each service manually on Render, follow these steps:

### Part A: Deploy Backend (FastAPI Web Service)
1. In Render Dashboard, click **New +** -> **Web Service**.
2. Select repository: `Rohan00kumar/AiChat`.
3. Configure Backend Settings:
   - **Name**: `aichat-backend`
   - **Region**: Select nearest region (e.g., Oregon)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type**: `Free`
4. Environment Variables:
   - Add `ENVIRONMENT` = `production`
   - Add `SECRET_KEY` = (any random 32-character string)
5. Click **Create Web Service**.
6. Copy your deployed Backend URL (e.g., `https://aichat-backend.onrender.com`).

---

### Part B: Deploy Frontend (React + Vite Static Site)
1. In Render Dashboard, click **New +** -> **Static Site**.
2. Select repository: `Rohan00kumar/AiChat`.
3. Configure Frontend Settings:
   - **Name**: `aichat-frontend`
   - **Branch**: `main`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Add Environment Variable:
   - Key: `VITE_API_BASE_URL`
   - Value: `https://aichat-backend.onrender.com/api/v1` *(Replace with your actual backend URL from Part A)*
5. Rewrites/Redirects:
   - Add Rewrite Rule: `/*` -> `/index.html` (Status `200` for SPA routing)
6. Click **Create Static Site**.

---

## 🧪 Verification & Health Check

1. **Test Backend Health**:
   Navigating to `https://<your-backend-name>.onrender.com/health` should return:
   ```json
   {
     "status": "healthy",
     "service": "Enterprise AI HR Copilot",
     "version": "1.0.0",
     "environment": "production"
   }
   ```

2. **Test Frontend Web App**:
   Navigating to `https://<your-frontend-name>.onrender.com` opens the full glassmorphism HR Copilot interface.
