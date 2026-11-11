# ==============================================================================
# AcuMed Backend API Service - Production Multi-Stage Dockerfile
# Python: 3.12-slim
# ==============================================================================

FROM python:3.12-slim AS runtime

# Set non-interactive debian frontend and python buffers
ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    ENVIRONMENT=production \
    PORT=8000

# Install minimal OS dependencies for healthchecks & network security
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Set up dedicated non-root application user
RUN groupadd -g 10001 acumed && \
    useradd -u 10001 -g acumed -m -s /bin/bash acumed

WORKDIR /app

# Install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy application source code
COPY app/ ./app
COPY pyproject.toml .

# Create directory for persistent SQLite data with proper ownership
RUN mkdir -p /app/data && chown -R acumed:acumed /app

USER acumed

EXPOSE 8000

# Healthcheck probe hitting standard /healthz endpoint
HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8000/healthz || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]

