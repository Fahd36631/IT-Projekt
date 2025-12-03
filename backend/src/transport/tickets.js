import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { query } from '../db.js'

export const router = Router()

router.use(requireAuth)

router.post('/', async (req, res)=>{
  // employee creates
  const { device_type, device_category, priority, notes } = req.body
  const result = await query(
    'INSERT INTO tickets (created_by, device_type, device_category, priority, status, notes) VALUES (:uid, :device_type, :device_category, :priority, "NEW", :notes)',
    { uid: req.user.id, device_type, device_category, priority, notes }
  )
  await log(result.insertId, req.user.id, 'CREATE', 'فتح طلب جديد')
  res.status(201).json({ id: result.insertId })
})

router.get('/', async (req, res)=>{
  const { status, assignee, priority, type, created_by, from, to } = req.query
  const rows = await query(
    `SELECT t.*,
            u.name as created_by_name,
            a.name as assignee_name,
            (
              SELECT tl.message
              FROM ticket_logs tl
              WHERE tl.ticket_id = t.id AND tl.action = 'ASSIGN'
              ORDER BY tl.created_at DESC
              LIMIT 1
            ) as assign_note,
            (
              SELECT tls.message
              FROM ticket_logs tls
              WHERE tls.ticket_id = t.id AND tls.action = 'START'
              ORDER BY tls.created_at DESC
              LIMIT 1
            ) as start_note,
            (
              SELECT tl2.message
              FROM ticket_logs tl2
              WHERE tl2.ticket_id = t.id AND tl2.action IN ('RESOLVE','DEFECT','RETURN')
              ORDER BY tl2.created_at DESC
              LIMIT 1
            ) as latest_comment,
            (
              CASE
                WHEN t.status IN ('DONE','DEFECT','RETURNED') THEN (
                  SELECT tl2.message
                  FROM ticket_logs tl2
                  WHERE tl2.ticket_id = t.id AND tl2.action IN ('RESOLVE','DEFECT','RETURN')
                  ORDER BY tl2.created_at DESC
                  LIMIT 1
                )
                WHEN t.status = 'IN_PROGRESS' THEN (
                  SELECT tls.message
                  FROM ticket_logs tls
                  WHERE tls.ticket_id = t.id AND tls.action = 'START'
                  ORDER BY tls.created_at DESC
                  LIMIT 1
                )
                ELSE NULL
              END
            ) as tech_note
     FROM tickets t
     LEFT JOIN users u ON u.id = t.created_by
      LEFT JOIN users a ON a.id = t.assignee_id
     WHERE (:status IS NULL OR t.status = :status)
       AND (:assignee IS NULL OR t.assignee_id = :assignee)
       AND (:priority IS NULL OR t.priority = :priority)
       AND (:type IS NULL OR t.device_type = :type)
       AND (:created_by IS NULL OR t.created_by = :created_by)
       AND (:from IS NULL OR DATE(t.created_at) >= :from)
       AND (:to IS NULL OR DATE(t.created_at) <= :to)
     ORDER BY t.created_at DESC
     LIMIT 200`,
    {
      status: status || null,
      assignee: assignee || null,
      priority: priority || null,
      type: type || null,
      created_by: created_by || null,
      from: from || null,
      to: to || null,
    }
  );
  res.json(rows)
})

router.get('/:id', async (req, res)=>{
  const [t] = await query('SELECT * FROM tickets WHERE id = :id', { id: req.params.id })
  if(!t) return res.status(404).json({error:'NOT_FOUND'})
  res.json(t)
})

router.post('/:id/assign', requireRole('HEAD'), async (req, res, next)=>{
  const { assignee_id, priority, note } = req.body
  if(!assignee_id) return res.status(400).json({error:'ASSIGNEE_REQUIRED'})
  try{
    await query('UPDATE tickets SET assignee_id = :assignee_id, priority = COALESCE(:priority, priority), status = "ASSIGNED" WHERE id = :id', { id: req.params.id, assignee_id, priority })
    await log(req.params.id, req.user.id, 'ASSIGN', note || 'توجيه الطلب')
    res.json({ ok:true })
  }catch(err){
    console.error('Assign ticket failed:', err)
    next(err)
  }
})

router.post('/:id/start', requireRole('TECH'), async (req, res)=>{
  const { message } = req.body;
  try {
    // Only update status and record a START log with the optional message.
    await query('UPDATE tickets SET status = "IN_PROGRESS" WHERE id = :id', {
      id: req.params.id,
    });
    await log(req.params.id, req.user.id, "START", message || "بدء العمل");
    res.json({ ok: true });
  } catch (err) {
    console.error("Start ticket failed:", err);
    res.status(500).json({ error: "FAILED" });
  }
})

router.post('/:id/resolve', requireRole('TECH'), async (req, res)=>{
  const { message } = req.body
  if(!message) return res.status(400).json({error:'MESSAGE_REQUIRED'})
  await query('UPDATE tickets SET status = "DONE", notes = :message WHERE id = :id', { id: req.params.id, message })
  await log(req.params.id, req.user.id, 'RESOLVE', message)
  res.json({ ok:true })
})

router.post('/:id/defect', requireRole('TECH'), async (req, res)=>{
  const { defect_reason, note } = req.body
  if(!defect_reason) return res.status(400).json({error:'DEFECT_REASON_REQUIRED'})
  await query('UPDATE tickets SET status = "DEFECT", defect_reason = :defect_reason, notes = :note WHERE id = :id', { id: req.params.id, defect_reason, note })
  await log(req.params.id, req.user.id, 'DEFECT', defect_reason)
  res.json({ ok:true })
})

router.post('/:id/return', requireRole('TECH'), async (req, res)=>{
  const { message } = req.body
  if(!message) return res.status(400).json({error:'MESSAGE_REQUIRED'})
  await query('UPDATE tickets SET status = "RETURNED" WHERE id = :id', { id: req.params.id })
  await log(req.params.id, req.user.id, 'RETURN', message)
  res.json({ ok:true })
})

router.post('/:id/comment', async (req, res)=>{
  const { message } = req.body
  if(!message) return res.status(400).json({error:'MESSAGE_REQUIRED'})
  await log(req.params.id, req.user.id, 'COMMENT', message)
  res.json({ ok:true })
})

router.get('/:id/logs', async (req, res)=>{
  const rows = await query('SELECT * FROM ticket_logs WHERE ticket_id = :id ORDER BY created_at ASC', { id: req.params.id })
  res.json(rows)
})

async function log(ticket_id, actor_id, action, message){
  await query('INSERT INTO ticket_logs (ticket_id, actor_id, action, message) VALUES (:ticket_id, :actor_id, :action, :message)', { ticket_id, actor_id, action, message })
}


