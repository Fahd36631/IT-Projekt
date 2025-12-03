/**
 * الخادم الرئيسي للتطبيق
 * يدير جميع الـ API endpoints والـ middleware
 */
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { router as authRouter } from './transport/auth.js'
import { router as usersRouter } from './transport/users.js'
import { router as ticketsRouter } from './transport/tickets.js'
import { router as statsRouter } from './transport/stats.js'

const app = express()

// CORS configuration - allow multiple origins in development
const corsOriginEnv = process.env.CORS_ORIGIN || ''
const defaultOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000']

let allowedOrigins = '*'
if (corsOriginEnv === '*') {
  allowedOrigins = '*'
} else if (corsOriginEnv) {
  // Merge env origins with defaults to ensure 5173 and 5174 are always included
  const envOrigins = corsOriginEnv.split(',').map(o => o.trim())
  allowedOrigins = [...new Set([...envOrigins, ...defaultOrigins])] // Remove duplicates
} else {
  allowedOrigins = defaultOrigins
}

app.use(cors({ 
  origin: allowedOrigins === '*' 
    ? '*' 
      : function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) {
          return callback(null, true)
        }
        // Normalize origin (remove trailing slash)
        const normalizedOrigin = origin.replace(/\/$/, '')
        const normalizedAllowed = allowedOrigins.map(o => o.replace(/\/$/, ''))
        
        if (normalizedAllowed.includes(normalizedOrigin)) {
          callback(null, true)
        } else {
          try {
            const url = new URL(origin)
            const hostname = url.hostname
            const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1'
            const isPrivateNetwork =
              /^10\./.test(hostname) ||
              /^192\.168\./.test(hostname) ||
              /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname)

            if (isLocalhost || isPrivateNetwork) {
              callback(null, true)
            } else {
              callback(null, false)
            }
          } catch {
            callback(null, false)
          }
        }
      },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

// Middleware لتحليل JSON في الطلبات
app.use(express.json())

// ==================== Routes ====================
// Health check endpoint
app.get('/health', (_, res)=> res.json({ ok:true, ts: Date.now() }))

// API Routes
app.use('/auth', authRouter)      // تسجيل الدخول والمصادقة
app.use('/users', usersRouter)    // إدارة المستخدمين (HEAD only)
app.use('/tickets', ticketsRouter) // إدارة التذاكر
app.use('/stats', statsRouter)    // الإحصائيات والمؤشرات

// ==================== Server Start ====================
const port = process.env.PORT || 4000
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`)
})

