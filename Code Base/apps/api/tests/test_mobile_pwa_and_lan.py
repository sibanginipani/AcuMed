"""
AcuMed Clinical Backend Service - Mobile PWA & LAN Access Tests
File: tests/test_mobile_pwa_and_lan.py
"""

import json
from pathlib import Path
import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent.parent.parent
WEB_PUBLIC_DIR = PROJECT_ROOT / "Code Base" / "apps" / "web" / "public"
WEB_SRC_DIR = PROJECT_ROOT / "Code Base" / "apps" / "web" / "src"
WEB_INDEX_HTML = PROJECT_ROOT / "Code Base" / "apps" / "web" / "index.html"
WEB_VITE_CONFIG = PROJECT_ROOT / "Code Base" / "apps" / "web" / "vite.config.ts"


def test_pwa_manifest_file_exists_and_valid():
    """Verify web manifest for mobile installation is valid JSON with standalone mode."""
    manifest_path = WEB_PUBLIC_DIR / "manifest.json"
    assert manifest_path.exists(), f"manifest.json missing at {manifest_path}"

    with open(manifest_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    assert data.get("name") == "AcuMed Clinical Support Platform"
    assert data.get("short_name") == "AcuMed"
    assert data.get("display") == "standalone"
    assert data.get("orientation") == "portrait-primary"
    assert len(data.get("icons", [])) >= 1


def test_index_html_mobile_and_apple_meta_tags():
    """Verify mobile viewport and Apple Home Screen meta tags exist."""
    assert WEB_INDEX_HTML.exists(), f"index.html missing at {WEB_INDEX_HTML}"

    with open(WEB_INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    assert 'rel="manifest"' in html
    assert 'name="apple-mobile-web-app-capable"' in html
    assert 'name="mobile-web-app-capable"' in html
    assert 'viewport-fit=cover' in html


def test_apiclient_dynamic_host_resolution():
    """Verify frontend API client dynamically detects local network hostname."""
    client_path = WEB_SRC_DIR / "lib" / "apiClient.ts"
    assert client_path.exists(), f"apiClient.ts missing at {client_path}"

    with open(client_path, "r", encoding="utf-8") as f:
        content = f.read()

    assert "window.location.hostname" in content
    assert "defaultHost" in content


def test_vite_config_lan_binding():
    """Verify Vite is configured to listen on 0.0.0.0 and port 3000."""
    assert WEB_VITE_CONFIG.exists(), f"vite.config.ts missing at {WEB_VITE_CONFIG}"

    with open(WEB_VITE_CONFIG, "r", encoding="utf-8") as f:
        config = f.read()

    assert "0.0.0.0" in config
    assert "3000" in config


@pytest.mark.asyncio
async def test_backend_cors_supports_mobile_lan_origin():
    """
    Verify FastAPI CORS middleware successfully responds with CORS headers
    when accessed from a phone's LAN IP address on Wi-Fi.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://192.168.29.189:8000") as client:
        # Preflight OPTIONS request from phone at port 3000
        headers = {
            "Origin": "http://192.168.29.189:3000",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "authorization,content-type",
        }
        res = await client.options("/api/v1/intake/submit", headers=headers)
        assert res.status_code == 200
        assert res.headers.get("access-control-allow-origin") == "http://192.168.29.189:3000"
        assert res.headers.get("access-control-allow-credentials") == "true"

        # Healthcheck from phone LAN origin
        h_res = await client.get("/healthz", headers={"Origin": "http://192.168.29.189:3000"})
        assert h_res.status_code == 200
        assert h_res.headers.get("access-control-allow-origin") == "http://192.168.29.189:3000"

