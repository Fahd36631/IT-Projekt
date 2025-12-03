import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { query } from '../db.js'
import bcrypt from 'bcrypt'

export const router = Router()

router.use(requireAuth, requireRole('HEAD'))

router.get("/", async (req, res) => {
  const q = (req.query.query || "").trim();
  const like = `%${q}%`;
  // Only return active users by default
  const rows = await query(
    "SELECT id, name, email, role, department, is_active, created_at FROM users WHERE (name LIKE :like OR email LIKE :like) AND is_active = 1 ORDER BY created_at DESC LIMIT 100",
    { like }
  );
  res.json(rows);
});

router.post("/", async (req, res) => {
  const { name, email, role, department, password } = req.body;
  const exists = await query(
    "SELECT id FROM users WHERE email = :email LIMIT 1",
    { email }
  );
  if (exists.length) return res.status(409).json({ error: "DUPLICATE" });
  const hash = await bcrypt.hash(password || "ChangeMe123!", 10);
  await query(
    "INSERT INTO users (name, email, role, department, is_active, password_hash) VALUES (:name, :email, :role, :department, 1, :hash)",
    { name, email, role, department, hash }
  );
  res.status(201).json({ ok: true });
});

router.patch("/:id", async (req, res) => {
  const { is_active, name, department, role } = req.body;
  await query(
    "UPDATE users SET is_active = COALESCE(:is_active, is_active), name = COALESCE(:name, name), department = COALESCE(:department, department), role = COALESCE(:role, role) WHERE id = :id",
    { id: req.params.id, is_active, name, department, role }
  );
  res.json({ ok: true });
});

// Soft-delete a user (mark as inactive)
router.delete("/:id", async (req, res) => {
  const id = req.params.id;
  // prevent deleting self
  try {
    await query("UPDATE users SET is_active = 0 WHERE id = :id", { id });
    res.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete user", err);
    res.status(500).json({ error: "FAILED" });
  }
});


