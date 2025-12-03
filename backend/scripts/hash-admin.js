/**
 * Script بسيط لتوليد hash لكلمة مرور
 * الاستخدام: node scripts/hash-admin.js
 * 
 * ملاحظة: يمكن استخدام update-password.js بدلاً منه لتحديث كلمة المرور مباشرة في قاعدة البيانات
 */
import bcrypt from 'bcrypt'

const password = 'IT1234@$'
const rounds = 10
const hash = await bcrypt.hash(password, rounds)
console.log(hash)

