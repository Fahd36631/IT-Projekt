import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Head from './pages/Head'
import Tech from './pages/Tech'
import Emp from './pages/Emp'

/**
 * المكون الرئيسي للتطبيق
 * يدير التوجيه (Routing) بين الصفحات المختلفة مع حماية المسارات
 */
export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[url('')]">
      <Routes>
        {/* صفحة تسجيل الدخول */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        
        {/* الصفحات المحمية حسب الدور */}
        <Route path="/head" element={<ProtectedRoute allow={["HEAD"]}><Head /></ProtectedRoute>} />
        <Route path="/tech" element={<ProtectedRoute allow={["TECH","HEAD"]}><Tech /></ProtectedRoute>} />
        <Route path="/emp" element={<ProtectedRoute allow={["EMP","TECH","HEAD"]}><Emp /></ProtectedRoute>} />
        
        {/* إعادة توجيه أي مسار غير موجود إلى صفحة تسجيل الدخول */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

