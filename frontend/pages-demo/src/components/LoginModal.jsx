import {Navigate} from "react-router-dom"

export default function LoginModal({isOpen}) {
  return isOpen ? <Navigate to="/login" /> : null
}
