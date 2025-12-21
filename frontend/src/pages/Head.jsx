import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'

const SectionShell = forwardRef(function SectionShell({ title, subtitle, children, footerContent }, ref){
  return (
    <section ref={ref} className="w-full animate-slide-up flex flex-col self-stretch gap-8 bg-white rounded-2xl shadow-lg border border-slate-200 px-6 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">{title}</h2>
          {subtitle && <p className="text-slate-600 text-sm max-w-3xl">{subtitle}</p>}
        </div>
      </div>
      {children}
      {footerContent && (
        <div className="border-t border-slate-200 pt-4 text-right">
          {footerContent}
        </div>
      )}
    </section>
  )
})

function StatCard({ label, value, hint, accent }){
  const colorMap = {
    "from-primary/90 to-primary/70": { bg: "from-blue-500 to-blue-600", border: "border-blue-200", text: "text-blue-600", value: "text-blue-700" },
    "from-emerald-500 to-emerald-400": { bg: "from-emerald-500 to-emerald-600", border: "border-emerald-200", text: "text-emerald-600", value: "text-emerald-700" },
    "from-amber-500 to-amber-400": { bg: "from-amber-500 to-amber-600", border: "border-amber-200", text: "text-amber-600", value: "text-amber-700" },
    "from-rose-500 to-rose-400": { bg: "from-rose-500 to-rose-600", border: "border-rose-200", text: "text-rose-600", value: "text-rose-700" }
  }
  const colors = colorMap[accent] || colorMap["from-primary/90 to-primary/70"]
  return (
    <div className={`relative overflow-hidden rounded-xl bg-white border-2 ${colors.border} p-6 shadow-sm hover:shadow-md transition-all group`}>
      <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${colors.bg} opacity-5 rounded-full -mr-10 -mt-10 group-hover:opacity-10 transition-opacity`}></div>
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <span className={`text-xs font-bold ${colors.text} uppercase tracking-wider`}>{label}</span>
          <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${colors.bg}`}></div>
        </div>
        <div className={`text-4xl font-extrabold ${colors.value} mb-2`}>{value}</div>
        <p className="text-xs text-slate-500 leading-relaxed">{hint}</p>
      </div>
    </div>
  )
}

export default function Head(){
  const navigate = useNavigate()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [filters, setFilters] = useState({ status: '', assignee: '', priority: '', type: '' })
  const [stats, setStats] = useState({ total: 0, done: 0, in_progress: 0, defect: 0 })
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('tickets') // tickets | users | stats
  const ticketsRef = useRef(null)
  // users management
  const [uName, setUName] = useState('')
  const [uEmail, setUEmail] = useState('')
  const [uRole, setURole] = useState('EMP')
  const [uPass, setUPass] = useState('')
  const [uInfo, setUInfo] = useState('')
  const [uQuery, setUQuery] = useState('')
  const [uList, setUList] = useState([])
  // ticket assignment
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [techs, setTechs] = useState([])
  const [assigneeId, setAssigneeId] = useState('')
  const [assignPriority, setAssignPriority] = useState('')
  const [assignNote, setAssignNote] = useState('')
  const [assignInfo, setAssignInfo] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const statsParams = {}
      if(from) statsParams.from = from
      if(to) statsParams.to = to

      const filterParams = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value && value !== 'ALL')
      )
      // Add date filters to ticket params
      if(from) filterParams.from = from
      if(to) filterParams.to = to

      const [s, t] = await Promise.all([
        api.get('/stats/overview', { params: statsParams }).then(r=>r.data),
        api.get('/tickets', { params: filterParams }).then(r=>r.data)
      ])

      setStats(s)
      setTickets(t)
    } catch (err) {
      console.error('Failed to load dashboard data', err)
      setTickets([])
    } finally {
      setLoading(false)
    }
  }, [filters, from, to])

  useEffect(()=>{ load() }, [load])
  
  const loadTechs = async () => {
    const users = await api.get('/users', { params: { query: '' } }).then(r=>r.data).catch(()=>[])
    setTechs(users.filter(u => u.role === 'TECH' && u.is_active))
  }

  const fetchUsers = useCallback(async (query = '') => {
    const rows = await api.get('/users', { params: { query } }).then(r=>r.data).catch(()=>[])
    setUList(rows)
  }, [])

  useEffect(()=>{
    if(tab === 'users'){
      fetchUsers('')
    }
  }, [tab, fetchUsers])

  const handleAssign = async () => {
    if(!selectedTicket || !assigneeId) {
      setAssignInfo('الرجاء اختيار فني')
      return
    }
    setAssignInfo('')
    try {
      await api.post(`/tickets/${selectedTicket}/assign`, {
        assignee_id: assigneeId,
        priority: assignPriority || undefined,
        note: assignNote || undefined
      })
      setAssignInfo('تم توجيه الطلب بنجاح')
      setSelectedTicket(null)
      setAssigneeId('')
      setAssignPriority('')
      setAssignNote('')
      setTimeout(()=>load(), 300)
    } catch(err) {
      setAssignInfo('فشل التوجيه: ' + (err?.response?.data?.error || err.message))
    }
  }

  const ratioDone = useMemo(()=>{
    return stats.total ? Math.round((stats.done / stats.total) * 100) : 0
  }, [stats])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50 flex">
      {/* Sidebar Navigation */}
      <aside className="hidden lg:flex flex-col w-80 bg-white border-l border-slate-200 shadow-xl min-h-screen sticky top-0">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-blue-50 rounded-xl">
              <img src="/logo.jpeg" alt="شعار مطارات طيبة" className="h-12 w-auto object-contain" />
            </div>
            <div>
              <div className="text-slate-900 font-bold text-lg">رئيس القسم</div>
              <div className="text-xs text-slate-500">نظام تذاكر الدعم الفني</div>
            </div>
          </div>
          
          <nav className="space-y-2">
            <NavItem 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
              text="الطلبات" 
              active={tab==='tickets'} 
              onClick={()=>setTab('tickets')} 
            />
            <NavItem 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
              text="المستخدمين" 
              active={tab==='users'} 
              onClick={()=>setTab('users')} 
            />
            <NavItem 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
              text="المؤشرات" 
              active={tab==='stats'} 
              onClick={()=>setTab('stats')} 
            />
          </nav>
        </div>
        <div className="flex-1"></div>
        <div className="p-6 border-t border-slate-200">
          <button
            onClick={()=>{ localStorage.removeItem('token'); localStorage.removeItem('role'); navigate('/login') }}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl border border-red-200 transition-all font-semibold"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-20 lg:hidden">
          <div className="container-rtl py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <img src="/logo.jpeg" alt="شعار مطارات طيبة" className="h-10 w-auto object-contain" />
              </div>
              <div>
                <div className="text-slate-900 font-bold text-lg">رئيس القسم</div>
                <div className="text-xs text-slate-500">نظام تذاكر الدعم الفني</div>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Navigation */}
        <div className="lg:hidden bg-white border-b border-slate-200 p-3">
          <div className="flex gap-2">
            <button
              onClick={()=>setTab('tickets')}
              className={`flex-1 px-3 py-2 rounded-lg font-semibold text-xs transition-all ${
                tab==='tickets' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              الطلبات
            </button>
            <button
              onClick={()=>setTab('users')}
              className={`flex-1 px-3 py-2 rounded-lg font-semibold text-xs transition-all ${
                tab==='users' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              المستخدمين
            </button>
            <button
              onClick={()=>setTab('stats')}
              className={`flex-1 px-3 py-2 rounded-lg font-semibold text-xs transition-all ${
                tab==='stats' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              المؤشرات
            </button>
          </div>
        </div>

        <div className="flex-1 container-rtl pb-16 pt-8 page-content overflow-auto">

      {tab==='stats' && (
        <SectionShell
          title="لوحة المؤشرات"
          subtitle="نظرة شاملة على أداء الفريق خلال الفترة المحددة."
        >
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="إجمالي الطلبات"
              value={stats.total}
              hint="جميع الطلبات المسجلة في الفترة المحددة"
              accent="from-primary/90 to-primary/70"
            />
            <StatCard
              label="طلبات مكتملة"
              value={stats.done}
              hint="طلبات أغلقت بنجاح من قبل الفريق"
              accent="from-emerald-500 to-emerald-400"
            />
            <StatCard
              label="قيد التنفيذ"
              value={stats.in_progress}
              hint="طلبات يتم العمل عليها حالياً"
              accent="from-amber-500 to-amber-400"
            />
            <StatCard
              label="طلبات تالفة"
              value={stats.defect}
              hint="طلبات تحتاج تدخل خاص أو متابعة إضافية"
              accent="from-rose-500 to-rose-400"
            />
          </div>
        </SectionShell>
      )}

      {tab==='tickets' && (
        <SectionShell
          ref={ticketsRef}
          title="إدارة الطلبات"
          subtitle="تحكّم كامل في طلبات الدعم مع إمكانية التصفية والتوجيه المباشر."
          footerContent={<div className="text-xs text-slate-600">معدل الإكمال: <span className="font-semibold text-slate-900">{ratioDone}%</span></div>}
        >
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <Select label="الحالة" value={filters.status} onChange={v=>setFilters(f=>({...f, status:v}))} options={[['','الكل'],['NEW','جديد'],['ASSIGNED','موجّه'],['IN_PROGRESS','قيد التنفيذ'],['DONE','مكتمل'],['DEFECT','تالف'],['RETURNED','مُعاد']]} />
          <Select label="الأولوية" value={filters.priority} onChange={v=>setFilters(f=>({...f, priority:v}))} options={[['','الكل'],['LOW','منخفض'],['MED','متوسط'],['HIGH','مرتفع'],['URGENT','عاجل']]} />
          <Select label="النوع" value={filters.type} onChange={v=>setFilters(f=>({...f, type:v}))} options={[['','الكل'],['Printer','طابعة'],['PC','حاسب'],['Scanner','سكانر']]} />
          <DateInput label="من" value={from} onChange={setFrom} />
          <DateInput label="إلى" value={to} onChange={setTo} />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <button onClick={load} className="whitespace-nowrap text-sm font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all">تحديث</button>
          </div>
        </div>

          {loading ? (
            <div className="text-center text-slate-500 py-12">
              <svg className="animate-spin h-8 w-8 mx-auto mb-4 text-blue-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              جار التحميل...
            </div>
          ) : tickets.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-slate-400 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-slate-600 font-semibold">لا توجد طلبات</p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {tickets.map(t => (
                <TicketCard key={t.id} ticket={t} onAssign={()=>{ setSelectedTicket(t.id); loadTechs() }} />
              ))}
            </div>
          )}
      </SectionShell>
      )}

      {tab==='users' && (
        <SectionShell
          title="إدارة المستخدمين"
          subtitle="ابحث عن المستخدمين الحاليين أو أنشئ حسابات جديدة للمسؤولين والفنيين والموظفين."
        >
          {/* Search Section */}
          <div className="mb-8">
            <div className="relative">
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input 
                value={uQuery} 
                onChange={e=>setUQuery(e.target.value)} 
                placeholder="ابحث بالاسم أو البريد الإلكتروني..." 
                className="w-full rounded-2xl border-2 border-slate-200 bg-white pr-12 pl-4 py-4 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm hover:shadow-md"
                onKeyPress={e=>e.key==='Enter' && fetchUsers(uQuery)}
              />
              <button 
                onClick={()=>fetchUsers(uQuery)}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2.5 text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transition-all hover:scale-105"
              >
                بحث
              </button>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Users List - Takes 2 columns */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <div className="w-1 h-6 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full"></div>
                  قائمة المستخدمين
                  <span className="text-sm font-normal text-slate-500 bg-slate-100 px-3 py-1 rounded-full">({uList.length})</span>
                </h3>
              </div>
              
              {uList.length === 0 ? (
                <div className="text-center py-16 bg-gradient-to-br from-slate-50 to-blue-50/30 rounded-2xl border-2 border-dashed border-slate-200">
                  <div className="w-20 h-20 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                    <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <p className="text-slate-600 font-medium">لا توجد نتائج مطابقة</p>
                  <p className="text-sm text-slate-500 mt-1">جرب البحث بكلمات مختلفة</p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {uList.map(u => {
                    const roleColors = {
                      'HEAD': { bg: 'from-blue-500 to-blue-600', text: 'text-blue-700', badge: 'bg-blue-50 border-blue-200 text-blue-700' },
                      'TECH': { bg: 'from-emerald-500 to-emerald-600', text: 'text-emerald-700', badge: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
                      'EMP': { bg: 'from-amber-500 to-amber-600', text: 'text-amber-700', badge: 'bg-amber-50 border-amber-200 text-amber-700' }
                    }
                    const colors = roleColors[u.role] || roleColors['EMP']
                    return (
                      <div key={u.id} className="group relative overflow-hidden rounded-2xl bg-white border-2 border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all hover:border-blue-300 hover:-translate-y-1">
                        <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${colors.bg} opacity-5 rounded-full -mr-10 -mt-10 group-hover:opacity-10 transition-opacity`}></div>
                        <div className="relative">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors.bg} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                                  {u.name.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-bold text-slate-900 text-lg truncate">{u.name}</h4>
                                  <p className="text-xs text-slate-500 truncate mt-0.5">{u.email}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${colors.badge} uppercase tracking-wide`}>
                              {u.role}
                            </span>
                            <button
                              onClick={async ()=>{
                                if(!window.confirm('هل أنت متأكد أنك تريد حذف هذا المستخدم؟')) return
                                try{
                                  await api.delete(`/users/${u.id}`)
                                  setUInfo('تم حذف المستخدم')
                                  fetchUsers(uQuery)
                                }catch(err){
                                  setUInfo('فشل الحذف')
                                }
                              }}
                              className="p-2 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:scale-110 transition-all group/btn"
                              title="حذف المستخدم"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Create User Form - Takes 1 column */}
            <div className="lg:col-span-1">
              <div className="sticky top-8">
                <div className="rounded-2xl bg-gradient-to-br from-blue-50 via-indigo-50/50 to-white border-2 border-blue-100 p-6 shadow-xl">
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">إنشاء حساب جديد</h3>
                        <p className="text-xs text-slate-600 mt-0.5">إضافة مستخدم جديد للنظام</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">الاسم الكامل</label>
                      <div className="relative">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <input 
                          value={uName} 
                          onChange={e=>setUName(e.target.value)} 
                          placeholder="أدخل الاسم الكامل" 
                          className="w-full rounded-xl border-2 border-slate-200 bg-white pr-10 pl-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">البريد الإلكتروني</label>
                      <div className="relative">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <input 
                          value={uEmail} 
                          onChange={e=>setUEmail(e.target.value)} 
                          placeholder="example@domain.com" 
                          className="w-full rounded-xl border-2 border-slate-200 bg-white pr-10 pl-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">الدور</label>
                      <div className="relative">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <select 
                          value={uRole} 
                          onChange={e=>setURole(e.target.value)} 
                          className="w-full rounded-xl border-2 border-slate-200 bg-white pr-10 pl-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none cursor-pointer"
                        >
                          <option value="HEAD">رئيس القسم (HEAD)</option>
                          <option value="TECH">فني (TECH)</option>
                          <option value="EMP">موظف (EMP)</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">كلمة المرور</label>
                      <div className="relative">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                        <input 
                          type="password" 
                          value={uPass} 
                          onChange={e=>setUPass(e.target.value)} 
                          placeholder="••••••••" 
                          className="w-full rounded-xl border-2 border-slate-200 bg-white pr-10 pl-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" 
                        />
                      </div>
                    </div>
                    
                    <button 
                      onClick={async()=>{
                        try{
                          setUInfo('')
                          await api.post('/users', { name: uName, email: uEmail, role: uRole, department: 'تقنية المعلومات', password: uPass })
                          setUInfo('تم إنشاء المستخدم بنجاح')
                          setUName(''); setUEmail(''); setUPass(''); setURole('EMP')
                          fetchUsers(uQuery)
                        }catch(err){
                          const msg = err?.response?.data?.error === 'DUPLICATE' ? 'المستخدم موجود مسبقًا' : 'فشل الإنشاء'
                          setUInfo(msg)
                        }
                      }}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3.5 text-sm font-bold rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      إنشاء حساب جديد
                    </button>
                    
                    {uInfo && (
                      <div className={`p-3 rounded-xl text-sm font-medium flex items-center gap-2 ${
                        uInfo.includes('نجاح') 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {uInfo.includes('نجاح') ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        )}
                        {uInfo}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionShell>
      )}

        </div>
      </div>

      {/* Assign Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-slide-up">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full animate-slide-up border border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-900">توجيه الطلب #{selectedTicket}</h3>
              <button onClick={()=>{ setSelectedTicket(null); setAssigneeId(''); setAssignPriority(''); setAssignNote('') }} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-700 mb-2 font-semibold">اختيار الفني *</label>
                <select value={assigneeId} onChange={e=>setAssigneeId(e.target.value)} className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" required>
                  <option value="">-- اختر فني --</option>
                  {techs.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-700 mb-2 font-semibold">الأولوية (اختياري)</label>
                <select value={assignPriority} onChange={e=>setAssignPriority(e.target.value)} className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all">
                  <option value="">-- نفس الأولوية --</option>
                  <option value="LOW">منخفض</option>
                  <option value="MED">متوسط</option>
                  <option value="HIGH">مرتفع</option>
                  <option value="URGENT">عاجل</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-700 mb-2 font-semibold">ملاحظة التوجيه (اختياري)</label>
                <textarea value={assignNote} onChange={e=>setAssignNote(e.target.value)} className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" rows="3" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleAssign} className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 rounded-xl shadow-md hover:shadow-lg transition-all font-semibold">توجيه</button>
                <button onClick={()=>{ setSelectedTicket(null); setAssigneeId(''); setAssignPriority(''); setAssignNote('') }} className="px-6 py-3 border-2 border-slate-200 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors">إلغاء</button>
              </div>
              {assignInfo && <div className="text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2">{assignInfo}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Select({ label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold tracking-[0.25em] uppercase text-slate-600">{label}</label>
      <select 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        className="w-full rounded-xl bg-white border-2 border-slate-200 px-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </div>
  )
}

function DateInput({ label, value, onChange }){
  return (
    <div className="flex flex-col gap-2 min-w-[160px] flex-1">
      <label className="text-xs font-semibold tracking-[0.25em] uppercase text-slate-600">{label}</label>
      <input
        type="date"
        value={value}
        onChange={e=>onChange(e.target.value)}
        className="w-full rounded-xl bg-white border-2 border-slate-200 px-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
      />
    </div>
  )
}

function mapPriority(p){
  return ({ LOW:'منخفض', MED:'متوسط', HIGH:'مرتفع', URGENT:'عاجل' }[p] || p)
}
function mapStatus(s){
  return ({ NEW:'جديد', ASSIGNED:'موجّه', IN_PROGRESS:'قيد التنفيذ', DONE:'مكتمل', DEFECT:'تالف', RETURNED:'مُعاد' }[s] || s)
}

function NavItem({ icon, text, active, onClick }){
  return (
    <button 
      onClick={onClick} 
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-right ${
        active 
          ? 'bg-blue-50 text-blue-700 border-2 border-blue-200 shadow-md' 
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <span className={`flex-shrink-0 ${active ? 'text-blue-600' : 'text-slate-400'}`}>{icon}</span>
      <span className="font-semibold flex-1">{text}</span>
      {active && (
        <div className="w-2 h-2 rounded-full bg-blue-600"></div>
      )}
    </button>
  )
}


function LegendDot({ className }){
  return <span className={`w-2 h-2 rounded-full ${className}`}></span>
}

function TicketCard({ ticket, onAssign }){
  const priorityColors = {
    'URGENT': 'border-rose-500 bg-rose-50',
    'HIGH': 'border-amber-500 bg-amber-50',
    'MED': 'border-blue-500 bg-blue-50',
    'LOW': 'border-emerald-500 bg-emerald-50'
  }
  const statusColors = {
    'NEW': 'bg-slate-100 text-slate-700',
    'ASSIGNED': 'bg-sky-100 text-sky-700',
    'IN_PROGRESS': 'bg-amber-100 text-amber-700',
    'DONE': 'bg-emerald-100 text-emerald-700',
    'DEFECT': 'bg-red-100 text-red-700',
    'RETURNED': 'bg-rose-100 text-rose-700'
  }
  
  return (
    <div className={`relative overflow-hidden rounded-xl border-2 ${priorityColors[ticket.priority] || 'border-blue-200 bg-white'} p-6 shadow-md hover:shadow-lg transition-all group`}>
      <div className={`absolute top-0 right-0 w-1 h-full ${priorityColors[ticket.priority]?.split(' ')[0] || 'bg-blue-500'}`}></div>
      
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="text-2xl font-black text-slate-900 mb-1">طلب #{ticket.id}</div>
            <div className="text-sm text-slate-600 font-medium">{ticket.device_type} • {ticket.device_category || 'غير محدد'}</div>
          </div>
          <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${statusColors[ticket.status] || 'bg-slate-100 text-slate-700'}`}>
            {mapStatus(ticket.status)}
          </span>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 font-medium">الأولوية:</span>
            <span className="font-bold text-slate-900">{mapPriority(ticket.priority)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 font-medium">المُكلّف:</span>
            <span className="font-semibold text-slate-900">{ticket.assignee_name || 'غير مُكلّف'}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 font-medium">تاريخ الإنشاء:</span>
            <span className="text-slate-700">{new Date(ticket.created_at).toLocaleDateString('ar-SA')}</span>
          </div>
        </div>

        {ticket.start_note && (
          <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="text-xs font-semibold text-amber-700 mb-1">ملاحظة الفني أثناء العمل:</div>
            <div className="text-sm text-amber-800">{ticket.start_note}</div>
          </div>
        )}

        {ticket.tech_note && (
          <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-xs font-semibold text-blue-700 mb-1">ملاحظة الفني:</div>
            <div className="text-sm text-blue-800">{ticket.tech_note}</div>
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-slate-200">
          <TicketProgress status={ticket.status} />
        </div>

        {(ticket.status === 'NEW' || ticket.status === 'RETURNED') && (
          <button 
            onClick={onAssign}
            className="mt-4 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2.5 text-sm font-semibold rounded-lg shadow-md hover:shadow-lg transition-all"
          >
            توجيه الطلب
          </button>
        )}
      </div>
    </div>
  )
}

function statusBadgeClass(status){
  return ({
    NEW: 'bg-gray-50 text-gray-600 border border-gray-100',
    ASSIGNED: 'bg-amber-50 text-amber-700 border border-amber-100',
    IN_PROGRESS: 'bg-sky-50 text-sky-700 border border-sky-100',
    DONE: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    DEFECT: 'bg-rose-50 text-rose-700 border border-rose-100',
    RETURNED: 'bg-orange-50 text-orange-700 border border-orange-100'
  }[status] || 'bg-gray-50 text-gray-600 border border-gray-100')
}

function statusDotClass(status){
  return ({
    NEW: 'bg-gray-300',
    ASSIGNED: 'bg-amber-400',
    IN_PROGRESS: 'bg-sky-400',
    DONE: 'bg-emerald-500',
    DEFECT: 'bg-rose-500',
    RETURNED: 'bg-orange-500'
  }[status] || 'bg-gray-300')
}

function TicketProgress({ status }){
  const steps = [
    { key: 'NEW', label: 'تم الرفع' },
    { key: 'ASSIGNED', label: 'تم التوجيه' },
    { key: 'IN_PROGRESS', label: 'بدء العمل' },
    { key: 'DONE', label: 'مكتمل' }
  ]
  const statusOrder = {
    NEW: 0,
    ASSIGNED: 1,
    IN_PROGRESS: 2,
    DONE: 3,
    DEFECT: 3,
    RETURNED: 3
  }
  const currentStep = statusOrder[status] ?? 0

  return (
    <div className="min-w-[9rem]">
      <div className="flex items-center gap-2">
        {steps.map((step, idx) => (
          <div key={step.key} className="flex items-center flex-1 last:flex-none">
            <span className={`w-2.5 h-2.5 rounded-full transition-colors ${idx <= currentStep ? 'bg-blue-600 shadow-[0_0_0_6px_rgba(37,99,235,0.12)]' : 'bg-slate-200'}`}></span>
            {idx !== steps.length - 1 && (
              <span className={`h-0.5 flex-1 transition-colors ${idx < currentStep ? 'bg-blue-600' : 'bg-slate-200'}`}></span>
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-slate-600 mt-1 font-medium">
        {steps.map(step => (
          <span key={step.key} className={currentStep === steps.findIndex(s => s.key === step.key) ? 'text-blue-700 font-semibold' : ''}>{step.label}</span>
        ))}
      </div>
      {status === 'DEFECT' && <div className="text-[10px] text-rose-600 mt-1">تم تعليم الطلب كتالف</div>}
      {status === 'RETURNED' && <div className="text-[10px] text-amber-600 mt-1">تمت إعادة الطلب لرئيس القسم</div>}
    </div>
  )
}



