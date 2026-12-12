import {useState,useEffect} from 'react'
import axios from 'axios'
import {useAuth} from '../context/AuthContext'

let guest=[]
export function useScanHistory(){
  const {user}=useAuth()
  const [rows,setRows]=useState([])
  const [error,setError]=useState("")
  useEffect(()=>{
    let current=true
    setError("")
    setRows([])
    if(!user) setRows(guest)
    else {
      guest=[]
      axios.get("/api/history?limit=100").then(({data})=>{
        if(current)setRows(data.data.scans.map(scan=>({...scan,id:String(scan._id)})))
      }).catch(()=>{if(current)setError("Could not load your scan history. Sign in again or retry.")})
    }
    return ()=>{current=false}
  },[user])
  function addToHistory({waste_type,confidence}){
    if(user)return
    guest=[{id:crypto.randomUUID(),waste_type,confidence,timestamp:new Date().toISOString()},...guest].slice(0,20)
    setRows(guest)
  }
  async function removeFromHistory(id){
    try{
      if(user)await axios.delete("/api/history/"+encodeURIComponent(id))
      else guest=guest.filter(r=>r.id!==id)
      setRows(old=>old.filter(r=>r.id!==id))
    }catch{setError("Delete failed. Reload to refresh your history.")}
  }
  async function clearHistory(){
    try{
      if(user)await axios.delete("/api/history")
      else guest=[]
      setRows([])
    }catch{setError("Unable to clear history. Reload to refresh.")}
  }
  return {history:rows,addToHistory,removeFromHistory,clearHistory,error}
}
