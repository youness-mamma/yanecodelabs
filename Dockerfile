# EduLab API (FastAPI + SQLite) for Render. The pages are served by Netlify, which forwards /api here.
FROM python:3.12-slim

# Node.js runs backend/science.cjs (server-side scoring of the lab models).
RUN apt-get update \
 && apt-get install -y --no-install-recommends nodejs \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend backend
COPY frontend/public/lab frontend/public/lab

# The database lives on Render's persistent disk, mounted at /var/data.
ENV EDULAB_DB=/var/data/edulab.sqlite3 \
    EDULAB_SECURE_COOKIE=1 \
    PYTHONUNBUFFERED=1

CMD ["sh", "-c", "python -m uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'"]
