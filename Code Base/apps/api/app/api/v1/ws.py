"""
AcuMed Clinical Backend Service - Real-Time WebSocket & Event Broadcaster
File: app/api/v1/ws.py

Synchronizes patient arrivals, nurse vitals updates, red flag deterioration sirens,
and doctor calls across patient kiosks and staff screens without client polling.
"""

import json
import logging
from typing import Any, Dict, List
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

logger = logging.getLogger("acumed.websocket")
router = APIRouter(tags=["Realtime Events"])


class ClinicalConnectionManager:
    """Manages active WebSockets and broadcasts hospital clinical events."""

    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket client connected. Total clients: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        logger.info(f"WebSocket client disconnected. Total clients: {len(self.active_connections)}")

    async def broadcast(self, event_type: str, payload: Dict[str, Any]):
        """Transmits a structured clinical event to all connected kiosks and staff screens."""
        message = json.dumps({"type": event_type, "payload": payload, "timestamp": str(payload.get("timestamp", ""))})
        stale_connections = []
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception as ex:
                logger.warning(f"Error sending to WebSocket connection: {ex}")
                stale_connections.append(connection)

        for stale in stale_connections:
            self.disconnect(stale)


# Singleton broadcaster instance
ws_manager = ClinicalConnectionManager()


@router.websocket("/ws/clinical-events")
async def clinical_events_websocket(websocket: WebSocket):
    """
    Live clinical events stream for patient kiosks and staff portal dashboards.
    """
    await ws_manager.connect(websocket)
    try:
        while True:
            # Keep connection open; receive heartbeats / pings
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                # Allow clients to trigger test events or pings
                if msg.get("action") == "PING":
                    await websocket.send_text(json.dumps({"type": "PONG"}))
            except Exception:
                pass
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)

