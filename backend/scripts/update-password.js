/**
 * Script لتحديث كلمة مرور مستخدم في قاعدة البيانات
 * 
 * ⚠️  تحذير أمني:
 * - لا تستخدم هذا الـ script في production إلا عند الضرورة القصوى
 * - Passwords في command line تظهر في process list و shell history
 * - استخدم الطريقة الآمنة: node scripts/update-password.js <email>
 *   (سيطلب منك إدخال كلمة المرور بشكل آمن)
 * 
 * الاستخدام الآمن (مُوصى به):
 *   node scripts/update-password.js <email>
 * 
 * الاستخدام غير الآمن (للتطوير فقط):
 *   node scripts/update-password.js <email> <new-password>
 */
import 'dotenv/config'
import { query, execute } from '../src/db.js'
import bcrypt from 'bcrypt'
import readline from 'readline'

const email = process.argv[2]
const newPasswordFromArgs = process.argv[3]

if(!email) {
  console.log('Usage: node scripts/update-password.js <email> [password]')
  console.log('')
  console.log('⚠️  Security Warning:')
  console.log('  - Passing password as argument is INSECURE (visible in process list)')
  console.log('  - Recommended: node scripts/update-password.js <email>')
  console.log('    (will prompt for password securely)')
  console.log('')
  console.log('Example:')
  console.log('  node scripts/update-password.js IT-M@moia.gov.sa')
  process.exit(1)
}

// Function to securely read password from stdin (hidden input)
function readPasswordSecurely() {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    })
    
    rl.stdoutMuted = true
    let password = ''
    
    process.stdout.write('Enter new password: ')
    
    process.stdin.setRawMode(true)
    process.stdin.resume()
    process.stdin.setEncoding('utf8')
    
    process.stdin.on('data', function(char) {
      char = char + ''
      
      switch(char) {
        case '\n':
        case '\r':
        case '\u0004': // Ctrl+D
          process.stdin.setRawMode(false)
          process.stdin.pause()
          rl.close()
          console.log('')
          resolve(password)
          break
        case '\u0003': // Ctrl+C
          process.exit(0)
          break
        case '\u007f': // Backspace
          if(password.length > 0) {
            password = password.slice(0, -1)
            process.stdout.write('\b \b')
          }
          break
        default:
          password += char
          process.stdout.write('*')
          break
      }
    })
  })
}

async function updatePassword() {
  try {
    // Security warning if password passed as argument
    if(newPasswordFromArgs) {
      console.log('⚠️  WARNING: Password passed as command argument!')
      console.log('   This is INSECURE - password visible in process list and shell history')
      console.log('   Use: node scripts/update-password.js <email> (without password)')
      console.log('')
    }
    
    console.log('🔐 Updating password for:', email)
    console.log('')
    
    // Get password securely if not provided as argument
    let newPassword = newPasswordFromArgs
    if(!newPassword) {
      newPassword = await readPasswordSecurely()
      if(!newPassword || newPassword.trim() === '') {
        console.log('❌ Password cannot be empty')
        process.exit(1)
      }
    }
    
    // Test DB connection first
    await query('SELECT 1')
    console.log('✅ Database connection OK')
    
    const hash = await bcrypt.hash(newPassword, 10)
    console.log('✅ Hash generated')
    
    const result = await execute(
      'UPDATE users SET password_hash = :hash WHERE email = :email',
      { hash, email }
    )
    
    if(result.affectedRows === 0) {
      console.log('')
      console.log('❌ User not found:', email)
      console.log('')
      console.log('Available users:')
      const all = await query('SELECT email, role FROM users LIMIT 10')
      all.forEach(u => console.log('  -', u.email, '(', u.role, ')'))
      process.exit(1)
    } else {
      console.log('')
      console.log('✅ Password updated successfully!')
      console.log('')
      console.log('You can now login with:')
      console.log('  Email:', email)
      // Don't show password if it was entered securely
      if(newPasswordFromArgs) {
        console.log('  Password:', newPassword)
      } else {
        console.log('  Password: [hidden - use the password you entered]')
      }
    }
    
    // Clear password from memory (best practice)
    if(newPassword) {
      newPassword = null
    }
    process.exit(0)
  } catch(err) {
    console.error('')
    console.error('❌ Error:', err.message)
    if(err.code === 'ECONNREFUSED') {
      console.error('   Make sure MySQL is running!')
    }
    if(err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('   Check your DB credentials in .env file!')
    }
    process.exit(1)
  }
}

updatePassword()

