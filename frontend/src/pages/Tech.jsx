import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import * as XLSX from 'xlsx'

export default function Tech(){
  const navigate = useNavigate()
  const [stats, setStats] = useState({ received: 0, in_progress: 0, completed: 0, defect: 0 })
  const [tickets, setTickets] = useState([])
  const [completedTickets, setCompletedTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [action, setAction] = useState('') // start | resolve | defect | return
  const [actionNote, setActionNote] = useState('')
  const [info, setInfo] = useState('')

  const loadData = async () => {
    setLoading(true)
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const userId = user.id
      if(!userId) {
        setInfo('خطأ: لم يتم العثور على معرف المستخدم')
        setLoading(false)
        return
      }
      
      // Get tickets assigned to this tech (ASSIGNED, IN_PROGRESS)
      const assigned = await api.get('/tickets', { params: { assignee: userId, status: 'ASSIGNED' } }).then(r=>r.data).catch(()=>[])
      const inProgress = await api.get('/tickets', { params: { assignee: userId, status: 'IN_PROGRESS' } }).then(r=>r.data).catch(()=>[])
      const myTickets = [...assigned, ...inProgress]
      setTickets(myTickets)
      const done = await api.get('/tickets', { params: { assignee: userId, status: 'DONE' } }).then(r=>r.data).catch(()=>[])
      setCompletedTickets(done)
      
      // Daily stats
      const today = new Date().toISOString().split('T')[0]
      const daily = await api.get(`/stats/tech/${userId}/daily`, { params: { date: today } }).then(r=>r.data).catch(()=>({received:0,completed:0,defect:0}))
      const received = myTickets.filter(t => t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS').length
      const inProgressCount = myTickets.filter(t => t.status === 'IN_PROGRESS').length
      setStats({ received, in_progress: inProgressCount, completed: daily.completed || 0, defect: daily.defect || 0 })
    } catch(err) {
      console.error('Load error:', err)
      setInfo('خطأ في تحميل البيانات: ' + err.message)
    }
    setLoading(false)
  }

  useEffect(()=>{ loadData() }, [])

  const handleAction = async () => {
    if(!selected) return
    setInfo('')
    if(!actionNote.trim()){
      setInfo('الرجاء إدخال الملاحظة قبل التنفيذ')
      return
    }
    try {
      if(action === 'start') {
        await api.post(`/tickets/${selected}/start`, { message: actionNote });
        setInfo('تم بدء العمل على الطلب')
      } else if(action === 'resolve') {
        await api.post(`/tickets/${selected}/resolve`, { message: actionNote })
        setInfo('تم إكمال الطلب')
      } else if(action === 'defect') {
        await api.post(`/tickets/${selected}/defect`, { defect_reason: actionNote, note: actionNote })
        setInfo('تم تحديد الطلب كتالف')
      } else if(action === 'return') {
        await api.post(`/tickets/${selected}/return`, { message: actionNote })
        setInfo('تم إرسال الإعادة لرئيس القسم وسيتم إزالة الطلب من قائمتك.')
      }
      setAction(''); setActionNote(''); setSelected(null)
      setTimeout(()=>loadData(), 300)
    } catch(err) {
      setInfo('فشل العملية: ' + (err?.response?.data?.error || err.message))
    }
  }

  const ratioCompletedToday = useMemo(()=>{
    return stats.received ? Math.min(100, Math.round((stats.completed / stats.received) * 100)) : 0
  }, [stats])

  const exportCompletedToExcel = () => {
    if(completedTickets.length === 0){
      setInfo('لا توجد تذاكر مكتملة للتصدير.')
      return
    }
    const rows = completedTickets.map(t=>({
      'رقم الطلب': t.id,
      'نوع الجهاز': t.device_type || '',
      'الفئة': t.device_category || '',
      'الأولوية': mapPriority(t.priority),
      'وقت الإغلاق': t.updated_at ? new Date(t.updated_at).toLocaleString('ar-SA') : '',
      'آخر ملاحظة': t.latest_comment || t.notes || ''
    }))
    const worksheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'التذاكر المكتملة')
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `tickets-completed-${new Date().toISOString().slice(0,10)}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    setInfo('تم إنشاء ملف Excel للطلبات المكتملة.')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30">
        <div className="container-rtl">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <img src="/logo.jpeg" className="h-10 w-auto object-contain" alt="شعار مطارات طيبة" />
              </div>
              <div>
                <div className="text-slate-900 font-bold text-lg">واجهة الفني</div>
                <div className="text-xs text-slate-500">نظام تذاكر الدعم الفني</div>
              </div>
            </div>
            <button
              onClick={()=>{ localStorage.removeItem('token'); localStorage.removeItem('role'); navigate('/login') }}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl border border-red-200 transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container-rtl py-8 page-content">
        {/* Daily Stats */}
        <section className="w-full animate-slide-up flex flex-col self-stretch gap-8 bg-white rounded-2xl shadow-lg border border-slate-200 px-6 py-8 sm:px-8 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">لوحة إنجازاتي</h1>
              <p className="text-slate-600 text-sm">تابع أداءك اليومي وعدد الطلبات التي تعمل عليها مقابل ما أنجزته.</p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl px-6 py-4">
              <div className="text-xs tracking-[0.25em] uppercase text-blue-600 mb-2 font-semibold">نسبة الإنجاز اليوم</div>
              <div className="text-3xl font-extrabold text-blue-700">{ratioCompletedToday}%</div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="طلباتي المستلمة" value={stats.received} tone="emerald" />
            <StatCard label="قيد العمل" value={stats.in_progress} tone="sky" />
            <StatCard label="مكتملة اليوم" value={stats.completed} tone="amber" />
            <StatCard label="غير مكتملة" value={stats.defect} tone="rose" />
          </div>
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <button onClick={()=>{}} className="btn-primary hidden"></button>
            <button onClick={exportCompletedToExcel} className="rounded-xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:border-blue-300 transition-all">
              تصدير التذاكر المكتملة (Excel)
            </button>
            <span className="text-xs text-slate-500 sm:ml-auto">عدد التذاكر المكتملة المتاحة للتصدير: {completedTickets.length}</span>
          </div>
        </section>

        {/* Tickets List */}
        <section className="w-full animate-slide-up flex flex-col self-stretch gap-8 bg-white rounded-2xl shadow-lg border border-slate-200 px-6 py-8 sm:px-8 sm:py-10 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">قائمة مهامي الحالية</h2>
              <p className="text-slate-600 text-sm">كل الطلبات المسندة لك حالياً مع تفاصيل الأولوية والملاحظات.</p>
            </div>
          </div>
          {loading ? (
            <div className="text-center text-gray-500 py-12">جار التحميل...</div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-2">
              {tickets.map(t => (
                <article key={t.id} className="relative overflow-hidden rounded-xl border-2 border-slate-200 bg-white p-6 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-blue-300">
                  <div className={`absolute inset-y-4 right-0 w-1 rounded-full ${priorityAccent(t.priority)}`}></div>
                  <header className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="text-lg font-bold text-slate-900">طلب #{t.id}</div>
                      <div className="mt-1 text-sm text-slate-600">{t.device_type} • {t.device_category || 'غير محدد'}</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusBadge(t.status)}`}>{mapStatus(t.status)}</span>
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${priorityBadge(t.priority)}`}>{mapPriority(t.priority)}</span>
                    </div>
                  </header>
                  <dl className="mt-6 grid grid-cols-1 gap-3 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="font-medium text-slate-500">تاريخ الإنشاء</dt>
                      <dd className="text-slate-900">{new Date(t.created_at).toLocaleString('ar-SA')}</dd>
                    </div>
                    {t.assign_note && (
                      <div className="flex items-start justify-between gap-6">
                        <dt className="font-medium text-slate-500">ملاحظة رئيس القسم</dt>
                        <dd className="text-slate-700 text-right">{t.assign_note}</dd>
                      </div>
                    )}
                    {t.notes && (
                      <div className="flex items-start justify-between gap-6">
                        <dt className="font-medium text-slate-500">ملاحظات الموظف</dt>
                        <dd className="text-slate-700 text-right">{t.notes}</dd>
                      </div>
                    )}
                  </dl>
                  <footer className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <button onClick={()=>{ setSelected(t.id); setAction(''); setActionNote(''); setInfo('') }} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2 text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transition-all">
                      تنفيذ إجراء
                    </button>
                    <span className="text-xs text-slate-500">آخر تحديث: {new Date(t.updated_at || t.created_at).toLocaleString('ar-SA')}</span>
                  </footer>
                </article>
              ))}
              {tickets.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 py-20 px-8 text-center text-sm text-slate-600">
                  <svg viewBox="0 0 120 120" className="h-16 mb-4 text-slate-300" fill="none" stroke="currentColor" strokeWidth="6">
                    <rect x="18" y="20" width="84" height="80" rx="18" strokeDasharray="10 10" />
                    <path d="M36 45h48M36 63h32" strokeLinecap="round" />
                    <circle cx="60" cy="31" r="8" strokeLinecap="round" />
                  </svg>
                  <div className="text-lg font-semibold text-slate-900 mb-2">لا توجد طلبات حالية</div>
                  <p className="text-sm text-slate-600">سيتم إدراج الطلبات الجديدة هنا فور توجيهها لك.</p>
                </div>
              )}
            </div>
          )}
          {info && <div className="rounded-2xl border border-blue-200/50/10 bg-blue-600/5 px-4 py-3 text-sm text-blue-700 mt-2">{info}</div>}
        </section>

        {/* Action Modal */}
        {selected && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-slide-up">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full animate-slide-up border border-slate-200">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-sm font-semibold text-slate-600 tracking-[0.3em] uppercase">طلب</div>
                  <h3 className="mt-1 text-2xl font-bold text-slate-900">#{selected}</h3>
                </div>
                <button onClick={()=>{ setSelected(null); setAction(''); setActionNote(''); setInfo('') }} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 hover:bg-slate-200 transition">إغلاق</button>
              </div>

              <div className="mt-6">
                {action ? (
                  <div className="space-y-4">
                    <label className="text-xs font-semibold tracking-[0.25em] uppercase text-slate-700">الملاحظة *</label>
                    <div className="rounded-xl border-2 border-slate-200 bg-white p-1 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                      <textarea
                        value={actionNote}
                        onChange={e=>setActionNote(e.target.value)}
                        className="w-full rounded-lg border-0 bg-transparent px-4 py-3 text-sm text-slate-900 focus:outline-none"
                        rows="4"
                        required
                        placeholder="اكتب التفاصيل التي ستظهر لرئيس القسم والموظف"
                      />
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button onClick={handleAction} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex-1 min-w-[140px] px-5 py-3 text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transition-all">تنفيذ</button>
                      <button onClick={()=>{ setAction(''); setActionNote(''); setInfo('') }} className="flex-1 min-w-[140px] rounded-xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">تراجع</button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    <ActionButton onClick={()=>{ setAction('start'); setActionNote(''); setInfo('') }}>بدء العمل</ActionButton>
                    <ActionButton onClick={()=>{ setAction('resolve'); setActionNote(''); setInfo('') }}>إنهاء (مكتمل)</ActionButton>
                    <ActionButton onClick={()=>{ setAction('defect'); setActionNote(''); setInfo('') }}>تالف</ActionButton>
                    <ActionButton onClick={()=>{ setAction('return'); setActionNote(''); setInfo('') }}>إعادة لرئيس القسم</ActionButton>
                  </div>
                )}
              </div>

              {info && <div className="mt-6 rounded-xl border-2 border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">{info}</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, tone }){
  const themes = {
    emerald: { bg: 'from-emerald-500 to-emerald-600', border: 'border-emerald-200', text: 'text-emerald-600', value: 'text-emerald-700' },
    sky: { bg: 'from-sky-500 to-sky-600', border: 'border-sky-200', text: 'text-sky-600', value: 'text-sky-700' },
    amber: { bg: 'from-amber-500 to-amber-600', border: 'border-amber-200', text: 'text-amber-600', value: 'text-amber-700' },
    rose: { bg: 'from-rose-500 to-rose-600', border: 'border-rose-200', text: 'text-rose-600', value: 'text-rose-700' }
  }
  const theme = themes[tone || 'emerald']
  return (
    <div className={`relative overflow-hidden rounded-xl bg-white border-2 ${theme.border} px-6 py-6 shadow-sm hover:shadow-md transition-all group`}>
      <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${theme.bg} opacity-5 rounded-full -mr-10 -mt-10 group-hover:opacity-10 transition-opacity`}></div>
      <div className="relative space-y-3">
        <div className={`text-xs font-bold tracking-[0.25em] uppercase ${theme.text}`}>إحصاء اليوم</div>
        <div className="text-sm text-slate-600">{label}</div>
        <div className={`text-4xl font-extrabold ${theme.value}`}>{value}</div>
      </div>
    </div>
  )
}

function ActionButton({ children, onClick }){
  return (
    <button onClick={onClick} className="w-full rounded-xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:border-blue-300">
      {children}
    </button>
  )
}

function priorityAccent(priority){
  if(priority === 'URGENT') return 'bg-rose-500'
  if(priority === 'HIGH') return 'bg-amber-500'
  if(priority === 'LOW') return 'bg-emerald-400'
  return 'bg-blue-600'
}

function priorityBadge(priority){
  if(priority === 'URGENT') return 'bg-rose-100 text-rose-700'
  if(priority === 'HIGH') return 'bg-amber-100 text-amber-700'
  if(priority === 'LOW') return 'bg-emerald-100 text-emerald-700'
  return 'bg-blue-600/10 text-blue-700'
}

function statusBadge(status){
  if(status === 'IN_PROGRESS') return 'bg-amber-100 text-amber-700'
  if(status === 'ASSIGNED') return 'bg-sky-100 text-sky-700'
  return 'bg-blue-600/10 text-blue-700'
}

function mapPriority(p){
  return ({ LOW:'منخفض', MED:'متوسط', HIGH:'مرتفع', URGENT:'عاجل' }[p] || p)
}
function mapStatus(s){
  return ({ NEW:'جديد', ASSIGNED:'موجّه', IN_PROGRESS:'قيد التنفيذ', DONE:'مكتمل', DEFECT:'تالف', RETURNED:'مُعاد' }[s] || s)
}
