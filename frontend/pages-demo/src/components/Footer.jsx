import { Link } from 'react-router-dom'
export default function Footer(){
 return <footer className="py-8 px-6 text-center text-sm bg-emerald-950 text-white">
   <nav className="flex gap-5 flex-wrap justify-center mb-3">
    <Link to="/">Home</Link><Link to="/detect">Detection</Link><Link to="/camera">Camera</Link>
    <Link to="/history">History</Link><Link to="/analytics">Analytics</Link>
    <a href="https://github.com/rohitXengineer/smartbin-rbac-system/tree/portfolio/demo-quality">Model and evaluation</a>
   </nav>
   <p>SmartBin · MobileNetV3 Small · Six categories · Verify local disposal rules.</p>
 </footer>
}
