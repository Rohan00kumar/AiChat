import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_health_check():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

@pytest.mark.asyncio
async def test_leave_balance_endpoint():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/api/v1/hr/leave-balance?employee_code=EMP-10024")
    assert response.status_code == 200
    data = response.json()
    assert data["annual_leave_remaining"] == 14

@pytest.mark.asyncio
async def test_chat_message_endpoint():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.post("/api/v1/chat/message", json={"message": "What is my leave balance?"})
    assert response.status_code == 200
    data = response.json()
    assert data["intent_detected"] == "Leave_Balance_Query"
    assert "14" in data["reply"]
