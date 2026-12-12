"""Only authenticated owners can read or change their own history."""
from fastapi import APIRouter, Depends, HTTPException, Query
from bson import ObjectId
from app.auth.dependencies import get_current_user
from app.database.db import get_db

router = APIRouter(prefix="/history")


def output(doc):
    doc["_id"]=str(doc["_id"])
    doc.pop("owner",None)
    return doc


def one(owner, key):
    if not ObjectId.is_valid(key):
        raise HTTPException(404, "Scan not found")
    return {"owner":owner,"_id":ObjectId(key)}


@router.get("")
def history(limit:int=Query(50,ge=1,le=100),skip:int=Query(0,ge=0,le=10000),user:dict=Depends(get_current_user)):
    scans=get_db().scans
    query={"owner":user["id"]}
    rows=scans.find(query).sort("timestamp",-1).skip(skip).limit(limit)
    return {"success":True,"data":{"scans":[output(r) for r in rows],"total":scans.count_documents(query)}}


@router.get("/statistics")
def stats(user:dict=Depends(get_current_user)):
    rows=list(get_db().scans.aggregate([
        {"$match":{"owner":user["id"]}},
        {"$group":{"_id":"$waste_type","count":{"$sum":1}}},
        {"$sort":{"count":-1}}]))
    total=sum(r["count"] for r in rows)
    recyclable=sum(r["count"] for r in rows if r["_id"]!="Trash")
    return {"success":True,"data":{"total_scans":total,"waste_type_distribution":rows,
        "recycling_rate":100*recyclable/total if total else 0}}


@router.get("/{key}")
def detail(key:str,user:dict=Depends(get_current_user)):
    row=get_db().scans.find_one(one(user["id"],key))
    if not row: raise HTTPException(404,"Scan not found")
    return {"success":True,"data":output(row)}


@router.delete("/{key}")
def remove(key:str,user:dict=Depends(get_current_user)):
    if not get_db().scans.delete_one(one(user["id"],key)).deleted_count:
        raise HTTPException(404,"Scan not found")
    return {"success":True}


@router.delete("")
def clear(user:dict=Depends(get_current_user)):
    count=get_db().scans.delete_many({"owner":user["id"]}).deleted_count
    return {"success":True,"data":{"deleted":count}}
