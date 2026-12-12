"""Exercise the disposable CI database only."""
import io
from uuid import uuid4
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app

def test_history_isolation():
    client=TestClient(app)
    buf=io.BytesIO()
    Image.new("RGB",(100,100),"white").save(buf,format="PNG")
    files={"file":("sample.png",buf.getvalue(),"image/png")}
    assert client.get("/api/history").status_code==401
    assert client.post("/api/detect",files=files).status_code==200
    def register():
        body=dict(email=uuid4().hex+"@example.org",name="Test User",password="Sample9!local")
        response=client.post("/api/auth/signup",json=body)
        assert response.is_success, response.status_code
        result=client.post("/api/auth/login",json=dict(email=body["email"],password=body["password"]))
        return {"Authorization":"Bearer "+result.json()["data"]["tokens"]["access_token"]}
    a,b=register(),register()
    assert client.get("/api/auth/me",headers=a).json()["data"]["role"]=="user"
    record=client.post("/api/detect/with-info",headers=a,files=files).json()["data"]
    key="/api/history/"+record["id"]
    assert client.get(key,headers=a).is_success
    assert client.get(key,headers=b).status_code==404
    assert client.delete(key,headers=b).status_code==404
    assert client.get("/api/history/statistics",headers=b).json()["data"]["total_scans"]==0
    assert client.get("/api/history",headers=a).json()["data"]["total"]==1
    assert client.delete(key,headers=a).is_success
