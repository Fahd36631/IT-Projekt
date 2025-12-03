/**
 * إعدادات قاعدة البيانات
 * يدير الاتصال مع MySQL باستخدام connection pool
 */
import mysql from 'mysql2/promise'

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  // Support both DB_PASS and DB_PASSWORD env names
  password: process.env.DB_PASS ?? process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME || 'itticket',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true
})

/**
 * تنفيذ استعلام SELECT وإرجاع النتائج
 * @param {string} sql - استعلام SQL
 * @param {object} params - المعاملات (named placeholders)
 * @returns {Promise<Array>} - صفوف النتائج
 */
export async function query(sql, params){
  const [rows] = await pool.execute(sql, params)
  return rows
}

/**
 * تنفيذ استعلام INSERT/UPDATE/DELETE
 * @param {string} sql - استعلام SQL
 * @param {object} params - المعاملات (named placeholders)
 * @returns {Promise<object>} - نتيجة التنفيذ (affectedRows, insertId, etc.)
 */
export async function execute(sql, params){
  const [result] = await pool.execute(sql, params)
  return result
}

