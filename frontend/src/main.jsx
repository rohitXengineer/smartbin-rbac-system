import axios from "axios"
axios.interceptors.request.use(config=>{
  const target=new URL(config.url,location.origin)
  const token=localStorage.getItem("accessToken")
  if(token && target.origin===location.origin && target.pathname.startsWith("/api/") && !target.pathname.startsWith("/api/auth/")){
    config.headers.Authorization="Bearer "+token
  }
  return config
})
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
