import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children, allow }){
  const token = localStorage.getItem('token')
  const role = (localStorage.getItem('role') || '').toUpperCase()
  if(!token) return <Navigate to="/login" replace />
  if(allow && !allow.includes(role)) return <Navigate to={`/${role.toLowerCase()}`} replace />
  return children
}

