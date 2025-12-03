/**
 * Middleware للمصادقة والتحقق من الصلاحيات
 */
import jwt from 'jsonwebtoken'

/**
 * التحقق من وجود token صالح في الطلب
 * يضيف معلومات المستخدم إلى req.user
 */
export function requireAuth(req, res, next){
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if(!token) return res.status(401).json({error:'UNAUTHORIZED'})
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'devsecret')
    req.user = payload
    next()
  }catch(err){
    return res.status(401).json({error:'INVALID_TOKEN'})
  }
}

/**
 * التحقق من أن المستخدم لديه أحد الأدوار المطلوبة
 * يجب استخدام requireAuth قبل هذا الـ middleware
 * @param {...string} roles - الأدوار المسموحة (HEAD, TECH, EMP)
 */
export function requireRole(...roles){
  return (req, res, next)=>{
    if(!req.user) return res.status(401).json({error:'UNAUTHORIZED'})
    if(!roles.includes(req.user.role)) return res.status(403).json({error:'FORBIDDEN'})
    next()
  }
}

