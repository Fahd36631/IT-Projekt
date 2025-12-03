import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { query } from '../db.js'

export const router = Router()

router.use(requireAuth)

router.get('/overview', async (req, res)=>{
  const { from, to } = req.query
  const rows = await query(
    `SELECT 
      COUNT(*) as total,
      SUM(status='DONE') as done,
      SUM(status='IN_PROGRESS') as in_progress,
      SUM(status='DEFECT') as defect
     FROM tickets
     WHERE (:from IS NULL OR created_at >= :from) AND (:to IS NULL OR created_at <= :to)`,
    { from: from || null, to: to || null }
  )
  res.json(rows[0])
})

router.get('/tech/:id/daily', async (req, res)=>{
  const { date } = req.query
  const rows = await query(
    `SELECT 
      SUM(status='ASSIGNED' OR status='IN_PROGRESS') as received,
      SUM(status='DONE') as completed,
      SUM(status='DEFECT') as defect
     FROM tickets
     WHERE assignee_id = :id AND DATE(updated_at) = DATE(:date)`,
    { id: req.params.id, date: date || new Date() }
  )
  res.json(rows[0])
})

router.get('/kpis', async (req, res)=>{
  const { from, to } = req.query
  const rows = await query(
    `SELECT priority, AVG(TIMESTAMPDIFF(MINUTE, created_at, updated_at)) as avg_mins
     FROM tickets
     WHERE status='DONE' AND (:from IS NULL OR created_at >= :from) AND (:to IS NULL OR created_at <= :to)
     GROUP BY priority`,
    { from: from || null, to: to || null }
  )
  res.json(rows)
})


