# IT Ticket System – الشؤون الإسلامية

هيكل مشروع مفصول: `frontend` (React + Tailwind RTL) و`backend` (Express + MySQL).

## التشغيل السريع

1) المتطلبات: Node 18+, MySQL 8+

2) قاعدة البيانات:

```sql
-- أنشئ قاعدة بيانات فارغة
CREATE DATABASE IF NOT EXISTS itticket CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE itticket;
-- طبّق المخطط
-- الملف: backend/database.sql
```

3) إعداد المتغيرات (backend):

أنشئ ملف `.env` داخل `backend/`:

```
PORT=4000
JWT_SECRET=change-this-in-production
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=itticket
```

4) تثبيت الحزم:

```bash
cd frontend && npm i
cd ../backend && npm i
```

5) التشغيل:

```bash
# نافذة 1
cd backend
npm run dev
# نافذة 2
cd frontend
npm run dev
```

- الواجهة: http://localhost:5173
- الـAPI: http://localhost:4000

## الأدوار والواجهات
- الموظف: `/emp` صفحة تبويبات (طلب جديد/الحالية/السابقة)
- الفني: `/tech` لوحة اليوم + قائمة مهام
- رئيس القسم: `/head` قائمة الطلبات + بطاقات مؤشرات

> مبدئيًا تسجيل الدخول تجريبي داخل الواجهة، وسيُربط بالـAPI لاحقًا.

## REST API (مختصر)
- `POST /auth/login`
- `GET /users`, `POST /users`, `PATCH /users/:id` (لرئيس القسم)
- `POST /tickets`, `GET /tickets`, `GET /tickets/:id`
- `POST /tickets/:id/assign` (HEAD), `POST /:id/start|resolve|defect|return` (TECH)
- `POST /tickets/:id/comment`, `GET /tickets/:id/logs`
- `GET /stats/overview`, `GET /stats/tech/:id/daily`, `GET /stats/kpis`

## التخصيص البصري
- اللون الأساسي: أخضر الوزارة (`primary`) + ذهبي (`accent`).
- ضع ملف الشعار باسم `frontend/public/logo-mois.png` ليظهر في الشريط العلوي.

## أمن وتدقيق
- JWT + RBAC (HEAD/TECH/EMP)
- `ticket_logs` يسجّل كل إجراء.

## ملاحظات
- الواجهة عربية RTL ومتجاوبة. يمكن ضبط الخط بوضع ملف خط في `index.html` أو عبر CDN.
- هذا الإصدار مبدئي لتجربة التدفق وتأكيد BRD قبل التوسّع.

