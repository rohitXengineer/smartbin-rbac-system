import {useNavigate} from 'react-router-dom'
import {useAuth} from '../context/AuthContext'
export default function Login(){
 const go=useNavigate(),{login}=useAuth()
 return <main style={{padding:"6rem 12%",background:"#ecfdf5",color:"#123"}}><h1>Explore SmartBin</h1><p>Try a sample account for this tab. No password or registration required.</p>
 <button style={{background:"#047857",color:"white",padding:"1rem",borderRadius:12,marginTop:18}} onClick={()=>{login({id:"sample",name:"Sample User",email:"sample@example.org",role:"user"},"sample");go("/dashboard")}}>Open sample dashboard</button></main>
}