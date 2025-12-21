import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'

/**
 * صفحة واجهة الموظف
 * تتيح للموظفين إنشاء طلبات دعم جديدة ومتابعة طلباتهم الحالية والسابقة
 */
export default function Emp(){
  const navigate = useNavigate()
  const [tab, setTab] = useState('new') // new | current | history
  const [deviceType, setDeviceType] = useState('Printer')
  const [deviceCategory, setDeviceCategory] = useState('')
  const [priority, setPriority] = useState('MED')
  const [notes, setNotes] = useState('')
  const [info, setInfo] = useState('')
  const [current, setCurrent] = useState([])
  const [history, setHistory] = useState([])

  const currentStats = {
    total: current.length,
    urgent: current.filter(t => t.priority === 'URGENT' || t.priority === 'HIGH').length,
    inProgress: current.filter(t => t.status === 'IN_PROGRESS').length
  }
  const historyStats = {
    total: history.length,
    completed: history.filter(t => t.status === 'DONE').length,
    returned: history.filter(t => t.status === 'RETURNED' || t.status === 'DEFECT').length
  }

  const loadLists = async () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const createdBy = user.id
    if(!createdBy){
      setInfo('تعذر تحديد المستخدم الحالي.')
      return
    }
    const baseParams = { created_by: createdBy }
    const cur1 = await api.get('/tickets', { params: { ...baseParams, status: 'NEW' }}).then(r=>r.data).catch(()=>[])
    const cur2 = await api.get('/tickets', { params: { ...baseParams, status: 'ASSIGNED' }}).then(r=>r.data).catch(()=>[])
    const cur3 = await api.get('/tickets', { params: { ...baseParams, status: 'IN_PROGRESS' }}).then(r=>r.data).catch(()=>[])
    const cur4 = await api.get('/tickets', { params: { ...baseParams, status: 'RETURNED' }}).then(r=>r.data).catch(()=>[])
    const hist = await api.get('/tickets', { params: { ...baseParams, status: 'DONE' }}).then(r=>r.data).catch(()=>[])
    const hist2 = await api.get('/tickets', { params: { ...baseParams, status: 'DEFECT' }}).then(r=>r.data).catch(()=>[])
    setCurrent([...cur1, ...cur2, ...cur3, ...cur4])
    setHistory([...hist, ...hist2])
  }
  useEffect(()=>{ loadLists() }, [])

  const submit = async (e) => {
    e.preventDefault()
    setInfo('')
    try{
      await api.post('/tickets', { device_type: deviceType, device_category: deviceCategory, priority, notes })
      setInfo('تم إرسال الطلب بنجاح')
      setDeviceCategory(''); setNotes(''); setPriority('MED'); setDeviceType('Printer')
      setTab('current')
      setTimeout(()=>loadLists(), 300)
    }catch(err){
      setInfo('فشل إرسال الطلب: ' + (err?.response?.data?.error || err.message))
    }
  }

  return (
    <div className="page-bg page-container">
      <header className="bg-white/95 backdrop-blur-xl sticky top-0 z-30 border-b border-blue-100/50 shadow-sm">
        <div className="container-rtl py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-100/30 blur-xl rounded-lg"></div>
              <img src="/logo.jpeg" className="relative h-12 w-auto object-contain" alt="شعار مطارات طيبة" />
            </div>
            <div>
              <div className="text-blue-700 font-semibold">واجهة الموظف</div>
              <div className="text-xs text-blue-600/70">نظام تذاكر الدعم الفني</div>
            </div>
          </div>
          <div className="flex w-full flex-wrap items-center justify-end gap-2 text-sm md:w-auto md:flex-nowrap">
            <Tab text="طلب جديد" active={tab==='new'} onClick={()=>setTab('new')} />
            <Tab text="الطلبات الحالية" active={tab==='current'} onClick={()=>{ setTab('current'); loadLists() }} />
            <Tab text="الطلبات السابقة" active={tab==='history'} onClick={()=>{ setTab('history'); loadLists() }} />
            <button className="ml-3 btn-danger" onClick={()=>{ localStorage.removeItem('token'); localStorage.removeItem('role'); navigate('/login') }}>تسجيل الخروج</button>
          </div>
        </div>
      </header>

      <div className="container-rtl py-12 page-content flex flex-col gap-12">
        {tab==='new' && (
          <section className="w-full animate-slide-up flex-1 flex flex-col self-stretch gap-10 rounded-[36px] border border-blue-200/30 bg-white/90 px-6 py-10 sm:px-8 sm:py-12 lg:px-12 shadow-[0_40px_80px_-40px_rgba(9,84,66,0.35)] backdrop-blur">
            <div className="flex flex-wrap items-start justify-between gap-8">
              <div>
                <h1 className="text-3xl font-bold text-blue-700">طلب دعم جديد</h1>
                <p className="mt-3 text-sm text-gray-500">املأ تفاصيل الجهاز والمشكلة، وسيقوم فريق الدعم بمتابعة طلبك فوراً.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-[220px]">
                <div className="rounded-2xl border border-blue-200/30 bg-emerald-50/70 px-5 py-4 text-blue-700">
                  <div className="text-xs font-semibold tracking-[0.2em] text-blue-700/70 uppercase">آخر تحديث</div>
                  <div className="mt-1 text-xl font-bold">{new Date().toLocaleDateString('ar-SA')}</div>
                  <div className="text-xs text-blue-700/70 mt-2">سيتم الإرسال عند النقر</div>
                </div>
                <div className="rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-sky-600">
                  <div className="text-xs font-semibold tracking-[0.2em] text-sky-500 uppercase">التوجيه</div>
                  <div className="mt-2 text-sm text-sky-600 leading-relaxed">سيستلم فريق الدعم الطلب ويقوم بمتابعة حالته تباعاً.</div>
                </div>
              </div>
            </div>

            <form onSubmit={submit} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-12">
              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block text-xs font-semibold text-blue-700/80 mb-2 tracking-[0.25em] uppercase">نوع الجهاز</label>
                <div className="relative">
                  <span className="absolute inset-y-0 right-4 flex items-center text-blue-700/60">
                    <DeviceIcon type={deviceType} />
                  </span>
                  <select value={deviceType} onChange={e=>setDeviceType(e.target.value)} className="w-full rounded-2xl border border-blue-200/50/20 bg-white/70 py-3 pl-4 pr-12 text-sm shadow-inner focus:border-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-200/50">
                    <option value="Printer">طابعة</option>
                    <option value="PC">حاسب مكتبي</option>
                    <option value="Scanner">سكانر</option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block text-xs font-semibold text-blue-700/80 mb-2 tracking-[0.25em] uppercase">فئة/إصدار الجهاز</label>
                <input value={deviceCategory} onChange={e=>setDeviceCategory(e.target.value)} className="w-full rounded-2xl border border-blue-200/50/20 bg-white/70 px-4 py-3 text-sm shadow-inner focus:border-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-200/50" placeholder="مثال: HP LaserJet Pro" />
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block text-xs font-semibold text-blue-700/80 mb-2 tracking-[0.25em] uppercase">أهمية الطلب</label>
                <select value={priority} onChange={e=>setPriority(e.target.value)} className="w-full rounded-2xl border border-blue-200/50/20 bg-white/70 py-3 px-4 text-sm shadow-inner focus:border-blue-200/50 focus:outline-none focus:ring-2 focus:ring-blue-200/50">
                  <option value="LOW">منخفض</option>
                  <option value="MED">متوسط</option>
                  <option value="HIGH">مرتفع</option>
                  <option value="URGENT">عاجل</option>
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-12">
                <label className="block text-xs font-semibold text-blue-700/80 mb-2 tracking-[0.25em] uppercase">الملاحظات</label>
                <div className="rounded-3xl border border-blue-200/50/20 bg-white/70 p-1 shadow-inner focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-blue-200/50">
                  <textarea value={notes} onChange={e=>setNotes(e.target.value)} className="w-full resize-none rounded-[26px] border-0 bg-transparent px-6 py-4 text-sm focus:outline-none" rows="5" placeholder="صف المشكلة أو الخدمة المطلوبة بالتفصيل" required />
                </div>
              </div>

              <div className="sm:col-span-2 lg:col-span-12 flex flex-wrap items-center justify-between gap-4">
                <button className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-8 py-3 text-sm font-semibold rounded-2xl shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 transition-all" type="submit">إرسال الطلب</button>
                {info && <span className="text-sm text-blue-700">{info}</span>}
              </div>
            </form>
          </section>
        )}

        {tab==='current' && (
          <section className="w-full animate-slide-up flex-1 flex flex-col self-stretch gap-10 rounded-[36px] border border-blue-200/30 bg-white/90 px-6 py-10 sm:px-8 sm:py-12 lg:px-12 shadow-[0_40px_80px_-40px_rgba(9,84,66,0.35)] backdrop-blur">
            <div className="flex flex-wrap items-start justify-between gap-8">
              <div>
                <h2 className="text-3xl font-bold text-blue-700">الطلبات الحالية</h2>
                <p className="mt-3 text-sm text-gray-500">تابع كل ما يجري الآن على طلباتك، مع لمحة سريعة عن الحالات الحرجة.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 min-w-[220px] w-full sm:w-auto">
                <div className="rounded-2xl border border-blue-200/30 bg-emerald-50/70 px-5 py-4 text-blue-700">
                  <div className="text-xs font-semibold tracking-[0.2em] text-blue-700/70 uppercase">الإجمالي</div>
                  <div className="mt-1 text-3xl font-bold">{currentStats.total}</div>
                  <div className="text-xs text-blue-700/70 mt-2">طلب قيد المتابعة</div>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-4 text-amber-600">
                  <div className="text-xs font-semibold tracking-[0.2em] text-amber-500 uppercase">حرجة</div>
                  <div className="mt-1 text-3xl font-bold">{currentStats.urgent}</div>
                  <div className="text-xs text-amber-500 mt-2">طلبات عالية الأهمية</div>
                </div>
                <div className="rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-sky-600">
                  <div className="text-xs font-semibold tracking-[0.2em] text-sky-500 uppercase">جارٍ العمل</div>
                  <div className="mt-1 text-3xl font-bold">{currentStats.inProgress}</div>
                  <div className="text-xs text-sky-500 mt-2">قيد التنفيذ حالياً</div>
                </div>
              </div>
            </div>

            {current.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {current.map(t => (
                  <TicketCard key={t.id} ticket={t} variant="current" />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-blue-200/50/20 bg-blue-600/5 py-16 px-8 text-center text-sm text-blue-700/70">
                <svg viewBox="0 0 120 120" className="h-16 mb-4 text-blue-700/40" fill="none" stroke="currentColor" strokeWidth="6">
                  <rect x="18" y="18" width="84" height="84" rx="18" strokeDasharray="6 10" />
                  <path d="M40 60h40M40 76h24" strokeLinecap="round" />
                  <circle cx="42" cy="40" r="8" strokeLinecap="round" />
                </svg>
                <div className="text-lg font-semibold text-blue-700 mb-2">لا توجد طلبات حالية</div>
                <p className="text-sm text-blue-700/60">ابدأ بطلب جديد أو انتظر تحديثاً من فريق الدعم.</p>
              </div>
            )}
          </section>
        )}

        {tab==='history' && (
          <section className="w-full animate-slide-up flex-1 flex flex-col self-stretch gap-10 rounded-[36px] border border-blue-200/30 bg-white/90 px-6 py-10 sm:px-8 sm:py-12 lg:px-12 shadow-[0_40px_80px_-40px_rgba(9,84,66,0.35)] backdrop-blur">
            <div className="flex flex-wrap items-start justify-between gap-8">
              <div>
                <h2 className="text-3xl font-bold text-blue-700">الطلبات السابقة</h2>
                <p className="mt-3 text-sm text-gray-500">سجل كامل لكل ما انتهى من طلباتك، مع تمييز الطلبات التي تحتاج متابعة إضافية.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 min-w-[220px] w-full sm:w-auto">
                <div className="rounded-2xl border border-blue-200/30 bg-emerald-50/70 px-5 py-4 text-blue-700">
                  <div className="text-xs font-semibold tracking-[0.2em] text-blue-700/70 uppercase">المكتملة</div>
                  <div className="mt-1 text-3xl font-bold">{historyStats.completed}</div>
                  <div className="text-xs text-blue-700/70 mt-2">تمت معالجتها بالكامل</div>
                </div>
                <div className="rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 text-gray-600">
                  <div className="text-xs font-semibold tracking-[0.2em] text-gray-500 uppercase">الإجمالي</div>
                  <div className="mt-1 text-3xl font-bold">{historyStats.total}</div>
                  <div className="text-xs text-gray-500 mt-2">كل الطلبات المغلقة</div>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-rose-600">
                  <div className="text-xs font-semibold tracking-[0.2em] text-rose-500 uppercase">تحتاج متابعة</div>
                  <div className="mt-1 text-3xl font-bold">{historyStats.returned}</div>
                  <div className="text-xs text-rose-500 mt-2">تمت إعادات أو أعطال</div>
                </div>
              </div>
            </div>

            {history.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {history.map(t => (
                  <TicketCard key={t.id} ticket={t} variant="history" />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-blue-200/50/20 bg-blue-600/5 py-16 px-8 text-center text-sm text-blue-700/70">
                <svg viewBox="0 0 120 120" className="h-16 mb-4 text-blue-700/40" fill="none" stroke="currentColor" strokeWidth="6">
                  <rect x="18" y="24" width="84" height="72" rx="18" strokeDasharray="8 8" />
                  <path d="M36 24v-4a10 10 0 0 1 10-10h28a10 10 0 0 1 10 10v4" />
                  <path d="M42 60h36M42 78h24" strokeLinecap="round" />
                  <circle cx="42" cy="44" r="8" strokeLinecap="round" />
                </svg>
                <div className="text-lg font-semibold text-blue-700 mb-2">لا توجد طلبات سابقة</div>
                <p className="text-sm text-blue-700/60">عندما يتم إغلاق الطلبات ستظهر هنا مع كامل تفاصيلها.</p>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

// ==================== Helper Components ====================

function Tab({ text, active, onClick }){
  return (
    <button onClick={onClick} className={(active ? 'text-blue-600 border-b-2 border-blue-600 ' : 'text-gray-700 hover:text-blue-600 ') + 'px-3 pb-1 transition-colors'}>
      {text}
    </button>
  )
}

// ==================== Utility Functions ====================

function mapPriority(p){
  return ({ LOW:'منخفض', MED:'متوسط', HIGH:'مرتفع', URGENT:'عاجل' }[p] || p)
}
function mapStatus(s){
  return ({ NEW:'جديد', ASSIGNED:'موجّه', IN_PROGRESS:'قيد التنفيذ', DONE:'مكتمل', DEFECT:'تالف', RETURNED:'مُعاد' }[s] || s)
}

function formatEmployeeStatus(status){
  if(status === 'IN_PROGRESS') return 'بدء العمل'
  if(status === 'DONE') return 'مكتمل'
  if(status === 'RETURNED') return 'مُعاد'
  if(status === 'DEFECT') return 'تالف'
  return mapStatus(status)
}

// ==================== UI Components ====================

function TicketCard({ ticket, variant }){
  const priorityAccent = getPriorityAccent(ticket.priority);
  const statusBadge = getStatusBadge(ticket.status);
  const priorityBadge = getPriorityBadge(ticket.priority);
  // Show tech_note if available (either start_note during IN_PROGRESS or final comment after completion)
  const noteContent =
    variant === "history"
      ? ticket.latest_comment || ticket.notes || "-"
      : ticket.tech_note || ticket.notes || "-";
  // Show start_note always if it exists
  const startNoteContent = ticket.start_note || null;

  return (
    <article className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white/95 p-8 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
      <div
        className={`absolute inset-y-6 right-0 w-1 rounded-full ${priorityAccent}`}
      ></div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-lg font-semibold text-gray-900">
            طلب #{ticket.id}
          </div>
          <div className="mt-1 text-sm text-gray-500">
            {ticket.device_type} • {ticket.device_category || "غير محدد"}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusBadge}`}
          >
            {formatEmployeeStatus(ticket.status)}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${priorityBadge}`}
          >
            {mapPriority(ticket.priority)}
          </span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 text-sm text-gray-600">
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-500">آخر تحديث</span>
          <span className="text-gray-900">
            {new Date(ticket.updated_at).toLocaleString("en-US")}
          </span>
        </div>
        {variant === "history" && ticket.closed_at && (
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-500">تاريخ الإغلاق</span>
            <span className="text-gray-900">
              {new Date(ticket.closed_at).toLocaleString("en-US")}
            </span>
          </div>
        )}
      </div>

      {startNoteContent && (
        <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-700 border border-amber-200">
          <div className="mb-2 text-xs font-semibold text-amber-600">
            ملاحظة الفني أثناء العمل
          </div>
          <p className="leading-relaxed">{startNoteContent}</p>
        </div>
      )}

      {noteContent && (
        <div className="mt-6 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
          <div className="mb-2 text-xs font-semibold text-gray-500">
            {variant === "history" ? "ملخص الفني" : "ملاحظة الفني"}
          </div>
          <p className="leading-relaxed">{noteContent}</p>
        </div>
      )}
    </article>
  );
}

function getPriorityAccent(priority){
  if(priority === 'URGENT') return 'bg-rose-500'
  if(priority === 'HIGH') return 'bg-amber-500'
  if(priority === 'LOW') return 'bg-emerald-400'
  return 'bg-blue-600'
}

// ==================== Style Helper Functions ====================

function getStatusBadge(status){
  if(status === 'IN_PROGRESS') return 'bg-amber-100 text-amber-700'
  if(status === 'ASSIGNED') return 'bg-sky-100 text-sky-700'
  if(status === 'RETURNED') return 'bg-rose-100 text-rose-700'
  if(status === 'DEFECT') return 'bg-red-100 text-red-700'
  if(status === 'DONE') return 'bg-emerald-100 text-emerald-700'
  return 'bg-slate-100 text-slate-700'
}

function getPriorityBadge(priority){
  if(priority === 'URGENT') return 'bg-rose-100 text-rose-700'
  if(priority === 'HIGH') return 'bg-amber-100 text-amber-700'
  if(priority === 'LOW') return 'bg-emerald-100 text-emerald-700'
  return 'bg-blue-600/10 text-blue-700'
}

function DeviceIcon({ type }){
  const baseProps = { className: 'h-5 w-5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }

  if(type === 'PC'){
    return (
      <svg {...baseProps} viewBox="0 0 24 24">
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M7 20h10M9 16v4M15 16v4" />
      </svg>
    )
  }
  if(type === 'Scanner'){
    return (
      <svg {...baseProps} viewBox="0 0 24 24">
        <rect x="4" y="7" width="16" height="10" rx="2" />
        <path d="M6 7V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v2M8 12h8" />
      </svg>
    )
  }
  return (
    <svg {...baseProps} viewBox="0 0 24 24">
      <rect x="5" y="4" width="14" height="16" rx="2" />
      <circle cx="12" cy="16" r="1.2" />
      <path d="M9 7h6" />
    </svg>
  )
}

