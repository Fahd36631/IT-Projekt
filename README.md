# 🎫 نظام تذاكر الدعم الفني - بوابة الدعم الفني مطارات طيبة

نظام إدارة تذاكر الدعم الفني متكامل مبني بـ React + Express + MySQL، مصمم خصيصاً لإدارة طلبات الدعم الفني في مطارات طيبة.

## ✨ المميزات

- 🔐 **نظام مصادقة آمن**: JWT مع Role-Based Access Control (RBAC)
- 👥 **ثلاثة أدوار**: رئيس القسم (HEAD)، الفني (TECH)، الموظف (EMP)
- 📊 **لوحة تحكم شاملة**: إحصائيات ومؤشرات أداء في الوقت الفعلي
- 🎨 **واجهة عربية RTL**: تصميم عصري ومتجاوب مع Tailwind CSS
- 📝 **تتبع كامل**: سجل مفصل لكل إجراء على التذاكر
- 🔄 **إدارة ذكية**: توجيه تلقائي للطلبات حسب التخصص
- 📈 **تقارير Excel**: تصدير التذاكر المكتملة
- 🎯 **أولويات متعددة**: LOW, MED, HIGH, URGENT
- 📱 **متجاوب بالكامل**: يعمل على جميع الأجهزة

## 🛠️ التقنيات المستخدمة

### Frontend
- **React 18** - مكتبة UI
- **Vite** - Build tool سريع
- **Tailwind CSS** - تصميم متجاوب
- **React Router** - التنقل بين الصفحات
- **Axios** - طلبات HTTP
- **XLSX** - تصدير Excel

### Backend
- **Express.js** - إطار عمل Node.js
- **MySQL 8** - قاعدة البيانات
- **JWT** - المصادقة
- **bcrypt** - تشفير كلمات المرور
- **CORS** - دعم Cross-Origin

## 📋 المتطلبات

- **Node.js** 18 أو أحدث
- **MySQL** 8 أو أحدث
- **npm** أو **yarn**

## 🚀 التثبيت والتشغيل

### 1. استنساخ المشروع

```bash
git clone <repository-url>
cd Project-ITtacket
```

### 2. إعداد قاعدة البيانات

```sql
-- إنشاء قاعدة البيانات
CREATE DATABASE IF NOT EXISTS itticket CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE itticket;

-- تطبيق المخطط (من ملف database.sql)
-- أو استيراد ملف itticket.sql
```

### 3. إعداد متغيرات البيئة

أنشئ ملف `.env` داخل مجلد `backend/`:

```env
PORT=4000
JWT_SECRET=your-secret-key-change-in-production
DB_HOST=localhost
DB_USER=root
DB_PASS=your-password
DB_NAME=itticket
```

### 4. تثبيت الحزم

```bash
# تثبيت حزم Backend
cd backend
npm install

# تثبيت حزم Frontend
cd ../frontend
npm install
```

### 5. تشغيل المشروع

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 6. الوصول للتطبيق

- **الواجهة الأمامية**: http://localhost:5173
- **API Backend**: http://localhost:4000

## 📁 هيكل المشروع

```
Project-ITtacket/
├── backend/
│   ├── src/
│   │   ├── server.js          # نقطة البداية
│   │   ├── db.js              # اتصال قاعدة البيانات
│   │   ├── middleware/
│   │   │   └── auth.js        # مصادقة JWT
│   │   └── transport/
│   │       ├── auth.js        # تسجيل الدخول
│   │       ├── users.js       # إدارة المستخدمين
│   │       ├── tickets.js     # إدارة التذاكر
│   │       └── stats.js       # الإحصائيات
│   ├── scripts/               # سكريبتات مساعدة
│   │   ├── update-password.js # تحديث كلمة المرور
│   │   └── check-password.js  # التحقق من كلمة المرور
│   ├── database.sql          # مخطط قاعدة البيانات
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx     # صفحة تسجيل الدخول
│   │   │   ├── Head.jsx       # واجهة رئيس القسم
│   │   │   ├── Tech.jsx       # واجهة الفني
│   │   │   └── Emp.jsx        # واجهة الموظف
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── lib/
│   │   │   └── api.js         # إعدادات Axios
│   │   ├── styles.css         # الأنماط العامة
│   │   └── main.jsx           # نقطة البداية
│   ├── public/
│   │   └── logo.jpeg          # شعار المطارات
│   └── package.json
└── README.md
```

## 👥 الأدوار والصلاحيات

### 🎯 رئيس القسم (HEAD)
- ✅ إنشاء وإدارة حسابات المستخدمين
- ✅ عرض جميع التذاكر مع إمكانية التصفية
- ✅ توجيه التذاكر للفنيين حسب التخصص
- ✅ إغلاق التذاكر
- ✅ إضافة ملاحظات واسترجاع التذاكر المُعادة
- ✅ عرض لوحة المؤشرات والإحصائيات الشاملة

### 🔧 الفني (TECH)
- ✅ استلام التذاكر المُوجّهة له
- ✅ بدء العمل على التذاكر
- ✅ إضافة ملاحظات أثناء العمل
- ✅ إغلاق التذاكر (مكتمل/تالف)
- ✅ إرجاع التذاكر لرئيس القسم
- ✅ عرض إحصائيات الأداء اليومي
- ✅ تصدير التذاكر المكتملة إلى Excel

### 👤 الموظف (EMP)
- ✅ إنشاء طلبات دعم جديدة
- ✅ متابعة الطلبات الحالية
- ✅ عرض سجل الطلبات السابقة
- ✅ إضافة ملاحظات للطلبات

## 🔌 REST API

### المصادقة
```
POST /auth/login
Body: { email, password }
Response: { token, user: { id, name, email, role } }
```

### المستخدمون (HEAD فقط)
```
GET    /users?query=search
POST   /users              # إنشاء مستخدم جديد
DELETE /users/:id         # حذف مستخدم
```

### التذاكر
```
GET    /tickets?status=NEW&priority=HIGH&assignee=1
POST   /tickets            # إنشاء تذكرة جديدة
GET    /tickets/:id        # تفاصيل تذكرة
POST   /tickets/:id/assign # توجيه تذكرة (HEAD)
POST   /tickets/:id/start  # بدء العمل (TECH)
POST   /tickets/:id/resolve # إغلاق كمكتمل (TECH)
POST   /tickets/:id/defect # تعليم كتالف (TECH)
POST   /tickets/:id/return # إرجاع لرئيس القسم (TECH)
POST   /tickets/:id/comment # إضافة تعليق
GET    /tickets/:id/logs   # سجل التذكرة
```

### الإحصائيات
```
GET /stats/overview        # نظرة شاملة (HEAD)
GET /stats/tech/:id/daily # إحصائيات فني يومية
GET /stats/kpis           # مؤشرات الأداء
```

## 🎨 التخصيص

### الألوان
النظام يستخدم هوية أزرق وأبيض. يمكن تعديل الألوان في:
- `frontend/tailwind.config.js` - الألوان الأساسية
- `frontend/src/styles.css` - التدرجات والخلفيات

### الشعار
ضع ملف الشعار في `frontend/public/logo.jpeg`

## 🔒 الأمان

- **JWT Tokens**: مصادقة آمنة مع انتهاء صلاحية
- **Password Hashing**: bcrypt مع 10 rounds
- **Role-Based Access**: صلاحيات محددة لكل دور
- **SQL Injection Protection**: استخدام Prepared Statements
- **CORS**: محدود للمصادر المسموحة

## 📝 سكريبتات مساعدة

### تحديث كلمة المرور
```bash
cd backend
node scripts/update-password.js <email>
```

### التحقق من كلمة المرور
```bash
cd backend
node scripts/check-password.js <email>
```

## 🐛 استكشاف الأخطاء

### مشاكل الاتصال بقاعدة البيانات
- تأكد من تشغيل MySQL
- تحقق من بيانات الاتصال في `.env`
- تأكد من إنشاء قاعدة البيانات `itticket`

### مشاكل المصادقة
- تحقق من `JWT_SECRET` في `.env`
- تأكد من صلاحية Token
- تحقق من حالة المستخدم (`is_active = 1`)

### مشاكل CORS
- تأكد من إعدادات CORS في `backend/src/server.js`
- تحقق من أن Frontend يعمل على المنفذ الصحيح

## 📦 البناء للإنتاج

### Frontend
```bash
cd frontend
npm run build
```
الملفات المبنية ستكون في `frontend/dist/`

### Backend
```bash
cd backend
npm start
```

## 🤝 المساهمة

1. Fork المشروع
2. أنشئ branch للميزة الجديدة (`git checkout -b feature/AmazingFeature`)
3. Commit التغييرات (`git commit -m 'Add some AmazingFeature'`)
4. Push للـ branch (`git push origin feature/AmazingFeature`)
5. افتح Pull Request

## 📄 الترخيص

هذا المشروع مخصص لاستخدام مطارات طيبة.

## 👨‍💻 المطور

تم التطوير بواسطة فريق تقنية المعلومات - مطارات طيبة

## 📞 الدعم

للأسئلة والدعم الفني، يرجى التواصل مع فريق تقنية المعلومات.

---

**نظام تذاكر الدعم الفني** - بوابة الدعم الفني مطارات طيبة © 2025
