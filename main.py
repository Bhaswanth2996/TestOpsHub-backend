from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from bson import ObjectId
from pymongo import MongoClient
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
# Enable CORS for your frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # You can restrict this to ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB Connection
client = MongoClient("mongodb://127.0.0.1:27017")
db = client["TestOpsHub"]
collection = db["testruns"]

# Helper function to convert MongoDB documents to JSON
def serialize_doc(doc):
    doc["_id"] = str(doc["_id"])
    return doc

# Pydantic models
class TestRun(BaseModel):
    name: str
    status: str
    duration: str

class UpdateTestRun(BaseModel):
    name: str
    status: str
    duration: str

# ------------------ CRUD OPERATIONS ------------------

# CREATE
@app.post("/testruns")
def create_test_run(test_run: TestRun):
    result = collection.insert_one(test_run.dict())
    return {"id": str(result.inserted_id), "message": "Test run created"}

# READ ALL
@app.get("/testruns")
def get_test_runs():
    runs = list(collection.find())
    return [serialize_doc(run) for run in runs]

# READ ONE
@app.get("/testruns/{run_id}")
def get_test_run(run_id: str):
    run = collection.find_one({"_id": ObjectId(run_id)})
    if not run:
        raise HTTPException(status_code=404, detail="Test run not found")
    return serialize_doc(run)

# UPDATE
@app.put("/testruns/{run_id}")
def update_test_run(run_id: str, test_run: UpdateTestRun):
    result = collection.update_one({"_id": ObjectId(run_id)}, {"$set": test_run.dict()})
    if result.modified_count == 0:
        return {"message": "No test run found or no changes made"}
    return {"message": "Test run updated successfully"}

# DELETE
@app.delete("/testruns/{run_id}")
def delete_test_run(run_id: str):
    result = collection.delete_one({"_id": ObjectId(run_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Test run not found")
    return {"message": "Test run deleted successfully"}
