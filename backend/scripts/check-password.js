/**
 * Script للتحقق من كلمة مرور مستخدم
 * 
 * ⚠️  تحذير أمني:
 * - لا تمرر كلمة المرور كـ argument (تظهر في process list)
 * - استخدم: node scripts/check-password.js <email>
 *   (سيطلب منك إدخال كلمة المرور بشكل آمن)
 * 
 * الاستخدام الآمن (مُوصى به):
 *   node scripts/check-password.js <email>
 * 
 * الاستخدام غير الآمن (للتطوير فقط):
 *   node scripts/check-password.js <email> <password-to-test>
 * 
 * مثال:
 *   node scripts/check-password.js IT-M@moia.gov.sa
 */
import 'dotenv/config'
import { query } from '../src/db.js'
import bcrypt from 'bcrypt'
import readline from 'readline'

const email = process.argv[2] || 'IT-M@moia.gov.sa'
const testPasswordFromArgs = process.argv[3]

// Function to securely read password from stdin (hidden input)
function readPasswordSecurely() {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    })
    
    let password = ''
    process.stdout.write('Enter password to test (or press Enter to skip): ')
    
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

async function checkPassword() {
  try {
    console.log('🔍 Checking password hash for:', email)
    console.log('')
    
    const users = await query(
      'SELECT id, name, email, role, is_active, password_hash, LENGTH(password_hash) as hash_length FROM users WHERE email = :email LIMIT 1',
      { email }
    )
    
    if(users.length === 0) {
      console.log('❌ User not found:', email)
      process.exit(1)
    }
    
    const u = users[0]
    console.log('✅ User found:')
    console.log('  ID:', u.id)
    console.log('  Name:', u.name)
    console.log('  Email:', u.email)
    console.log('  Role:', u.role)
    console.log('  Active:', u.is_active ? 'Yes' : 'No')
    console.log('')
    
    if(!u.password_hash) {
      console.log('❌ Password hash is NULL or empty!')
      console.log('')
      console.log('To set a password, run:')
      console.log(`  node scripts/update-password.js ${email} <your-password>`)
      process.exit(1)
    }
    
    console.log('✅ Password hash exists')
    console.log('  Hash length:', u.hash_length, 'characters')
    console.log('  Hash preview:', u.password_hash.substring(0, 30) + '...')
    console.log('')
    
    // Check if it looks like a bcrypt hash (should start with $2a$, $2b$, or $2y$)
    const isBcryptFormat = /^\$2[ayb]\$/.test(u.password_hash)
    if(isBcryptFormat) {
      console.log('✅ Password hash format is valid (bcrypt)')
    } else {
      console.log('⚠️  Password hash format might not be valid bcrypt!')
      console.log('   Bcrypt hashes should start with $2a$, $2b$, or $2y$')
      console.log('   Current hash starts with:', u.password_hash.substring(0, 10))
    }
    
    // Test password if provided
    let testPassword = testPasswordFromArgs
    if(!testPassword) {
      console.log('')
      console.log('💡 To test a password, enter it now (or press Enter to skip):')
      testPassword = await readPasswordSecurely()
    }
    
    if(testPassword && testPassword.trim() !== '') {
      if(testPasswordFromArgs) {
        console.log('')
        console.log('⚠️  WARNING: Password passed as argument (visible in process list)')
        console.log('🔐 Testing password...')
      } else {
        console.log('')
        console.log('🔐 Testing password...')
      }
      try {
        const match = await bcrypt.compare(testPassword, u.password_hash.trim())
        if(match) {
          console.log('✅ Password matches!')
        } else {
          console.log('❌ Password does NOT match!')
        }
      } catch(err) {
        console.log('❌ Error comparing password:', err.message)
      }
      
      // Clear password from memory
      testPassword = null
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

checkPassword()

