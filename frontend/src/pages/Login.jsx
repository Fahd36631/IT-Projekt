import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try{
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.user.role)
      localStorage.setItem('user', JSON.stringify(data.user))
      const path = '/' + data.user.role.toLowerCase()
      navigate(path, { replace: true })
    }catch(err){
      console.error('Login error:', err)
      const msg = err?.response?.data?.error === 'INACTIVE' 
        ? 'الحساب غير مفعّل' 
        : err?.response?.data?.error === 'INVALID_CREDENTIALS'
        ? 'بيانات الدخول غير صحيحة'
        : err?.response?.status === 0 || err?.message?.includes('Network')
        ? 'خطأ في الاتصال بالخادم. تأكد أن الـAPI يعمل على http://localhost:4000'
        : 'خطأ في تسجيل الدخول: ' + (err?.response?.data?.error || err.message)
      setError(msg)
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="login-bg page-bg min-h-screen flex items-center py-16">
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="grid-dots"></div>
      <div className="container-rtl w-full">
        <section className="relative mx-auto max-w-5xl overflow-hidden rounded-[40px] border border-blue-200/30 bg-white/95 shadow-[0_45px_90px_-50px_rgba(37,99,235,0.4)] backdrop-blur-xl">
          <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-28 -left-16 h-60 w-60 rounded-full bg-blue-300/20 blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-blue-300"></div>

          <div className="grid gap-10 lg:grid-cols-5">
            <aside className="relative lg:col-span-2 bg-gradient-to-br from-blue-50 via-blue-50/50 to-white px-10 py-14 border-r border-blue-100/50">
              <div className="relative z-10 flex flex-col gap-8">
                <div className="flex justify-center">
                  <div className="relative">
                    <div className="absolute inset-0 bg-blue-200/20 blur-2xl rounded-full"></div>
                    <img src="/logo.jpeg" alt="شعار مطارات طيبة" className="relative h-28 sm:h-32 w-auto object-contain drop-shadow-xl" />
                  </div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                    نظام تذاكر الدعم الفني
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-blue-700/70">
                    بوابتك للوصول السريع إلى فرق الدعم الفني التابعة لبوابة الدعم الفني مطارات طيبة، مع متابعة لحظية لحالة الطلبات.
                  </p>
                </div>
                <div className="flex flex-col gap-4">
                  <BadgePoint title="دعم موثوق" description="فِرق متخصصة تتعامل مع أعطال الأجهزة والبرمجيات." />
                  <BadgePoint title="تتبع مباشر" description="اطّلع على مسار الطلب منذ تسجيله وحتى إغلاقه." />
                  <BadgePoint title="سرعة الاستجابة" description="تنبيهات للأولويات العاجلة لضمان المعالجة الفورية." />
                </div>
              </div>
            </aside>

            <div className="relative lg:col-span-3 px-10 py-14">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 leading-relaxed">تسجيل الدخول</h2>
                <p className="mt-3 text-sm text-gray-500">
                  أدخل بيانات حسابك للوصول إلى لوحة التحكم ومتابعة طلباتك.
                </p>
              </div>

              <form onSubmit={submit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-[0.25em] uppercase text-blue-600/80">
                    البريد الإلكتروني
                  </label>
                  <div className="rounded-3xl border border-blue-200/50 bg-white/80 p-1 shadow-inner focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200/50 transition-all">
                    <input
                      value={email}
                      onChange={(e)=>setEmail(e.target.value)}
                      className="w-full rounded-[26px] border-0 bg-transparent px-6 py-4 text-sm focus:outline-none"
                      type="email"
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-[0.25em] uppercase text-blue-600/80">
                    كلمة المرور
                  </label>
                  <div className="rounded-3xl border border-blue-200/50 bg-white/80 p-1 shadow-inner focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200/50 transition-all">
                    <input
                      type="password"
                      value={password}
                      onChange={(e)=>setPassword(e.target.value)}
                      className="w-full rounded-[26px] border-0 bg-transparent px-6 py-4 text-sm focus:outline-none"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <button
                  disabled={loading}
                  className="w-full rounded-[26px] py-3.5 text-sm font-semibold bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30 transition-all hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-70 disabled:hover:translate-y-0"
                  type="submit"
                >
                  {loading ? 'جاري الدخول...' : 'دخول'}
                </button>

                <div className="text-center text-xs text-gray-400">نظام الدعم الفني 2025</div>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function BadgePoint({ title, description }){
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-blue-200/40 bg-white/80 px-5 py-4 shadow-sm hover:shadow-md transition-all hover:border-blue-300/60 group">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 group-hover:bg-blue-600 transition-colors"></div>
        <span className="text-sm font-semibold text-blue-700">{title}</span>
      </div>
      <span className="text-xs text-blue-600/70 leading-relaxed pr-4">{description}</span>
    </div>
  )
}

