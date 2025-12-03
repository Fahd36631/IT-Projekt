import { Router } from 'express'
import { query } from '../db.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

export const router = Router()

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if(!email || !password) {
      return res.status(400).json({error:'EMAIL_PASSWORD_REQUIRED'})
    }
    const users = await query('SELECT id, name, email, role, is_active, password_hash FROM users WHERE email = :email LIMIT 1', { email })
    if(users.length === 0) {
      return res.status(400).json({error:'INVALID_CREDENTIALS'})
    }
    const u = users[0]
    if(!u.is_active) {
      return res.status(403).json({error:'INACTIVE'})
    }
    // Check if password_hash exists and is not null
    if(!u.password_hash || u.password_hash.trim() === '') {
      return res.status(400).json({error:'PASSWORD_NOT_SET', message: 'كلمة المرور غير معرّفة. يرجى تحديث كلمة المرور.'})
    }
    // Trim the password_hash to remove any whitespace
    const passwordHash = u.password_hash.trim()
    // Compare password with hash
    let ok = false
    try {
      ok = await bcrypt.compare(password.trim(), passwordHash)
    } catch(bcryptErr) {
      console.error('Bcrypt compare error:', bcryptErr.message)
      return res.status(400).json({error:'INVALID_CREDENTIALS'})
    }
    if(!ok) {
      return res.status(400).json({error:'INVALID_CREDENTIALS'})
    }
    const token = jwt.sign({ id: u.id, role: u.role, name: u.name }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '12h' })
    res.json({ token, user: { id: u.id, name: u.name, email: u.email, role: u.role } })
  } catch(err) {
    console.error('Login error:', err)
    res.status(500).json({error:'SERVER_ERROR', message: err.message})
  }
})


