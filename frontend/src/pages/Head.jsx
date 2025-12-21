import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'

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
    <div className="page-bg page-container">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-xl sticky top-0 z-30 border-b border-blue-100/50 shadow-sm">
        <div className="container-rtl py-3 flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-100/30 blur-xl rounded-lg"></div>
              <img src="/logo.jpeg" alt="شعار مطارات طيبة" className="relative h-12 w-auto object-contain" />
            </div>
            <div>
              <div className="text-blue-700 font-semibold">رئيس القسم</div>
              <div className="text-xs text-blue-600/70">نظام تذاكر الدعم الفني</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-2 text-sm">
            <Tab text="إدارة المستخدمين" active={tab==='users'} onClick={()=>setTab('users')} />
            <Tab text="الطلبات" active={tab==='tickets'} onClick={()=>setTab('tickets')} />
            <Tab text="لوحة المؤشرات" active={tab==='stats'} onClick={()=>setTab('stats')} />
            <button
              onClick={()=>{ localStorage.removeItem('token'); localStorage.removeItem('role'); navigate('/login') }}
              className="ml-4 px-3 py-1.5 rounded-lg border border-red-100 text-sm bg-red-500 text-white hover:bg-red-600 hover:border-red-200 transition-colors"
            >
              تسجيل الخروج
            </button>
          </nav>
          <div className="flex w-full flex-wrap items-center gap-2 text-xs md:hidden">
            <button
              onClick={()=>setTab('users')}
              className={`flex-1 rounded-full px-4 py-2 font-semibold transition-all ${tab==='users' ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md' : 'bg-white/80 border border-blue-200/50 text-blue-700 hover:border-blue-300/70'}`}
            >
              إدارة المستخدمين
            </button>
            <button
              onClick={()=>setTab('tickets')}
              className={`flex-1 rounded-full px-4 py-2 font-semibold ${tab==='tickets' ? 'bg-primary text-white' : 'bg-white/80 border border-primary/20 text-primary'}`}
            >
              الطلبات
            </button>
            <button
              onClick={()=>setTab('stats')}
              className={`flex-1 rounded-full px-4 py-2 font-semibold ${tab==='stats' ? 'bg-primary text-white' : 'bg-white/80 border border-primary/20 text-primary'}`}
            >
              المؤشرات
            </button>
            <button
              onClick={()=>{ localStorage.removeItem('token'); localStorage.removeItem('role'); navigate('/login') }}
              className="w-full rounded-full bg-red-500 px-4 py-2 font-semibold text-white hover:bg-red-600 transition"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
        {/* quick abilities summary bar */}
        <div className="container-rtl pb-6 grid gap-3 text-xs text-blue-700/80 sm:grid-cols-2 lg:grid-cols-4">
          <Ability>إنشاء حسابات (يتحقق من التكرار)</Ability>
          <Ability>الاطلاع والبحث وتقفيل الطلبات</Ability>
          <Ability>توجيه الطلب لفني حسب التخصص</Ability>
          <Ability>إضافة ملاحظات واسترجاع الطلبات المُعادة</Ability>
        </div>
      </header>

      <div className="container-rtl pb-16 pt-8 relative z-0 page-content flex flex-col gap-12">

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
          footerContent={<div className="text-xs text-blue-600/70">معدل الإكمال: <span className="font-semibold text-blue-700">{ratioDone}%</span></div>}
        >
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <Select label="الحالة" value={filters.status} onChange={v=>setFilters(f=>({...f, status:v}))} options={[['','الكل'],['NEW','جديد'],['ASSIGNED','موجّه'],['IN_PROGRESS','قيد التنفيذ'],['DONE','مكتمل'],['DEFECT','تالف'],['RETURNED','مُعاد']]} />
          <Select label="الأولوية" value={filters.priority} onChange={v=>setFilters(f=>({...f, priority:v}))} options={[['','الكل'],['LOW','منخفض'],['MED','متوسط'],['HIGH','مرتفع'],['URGENT','عاجل']]} />
          <Select label="النوع" value={filters.type} onChange={v=>setFilters(f=>({...f, type:v}))} options={[['','الكل'],['Printer','طابعة'],['PC','حاسب'],['Scanner','سكانر']]} />
          <DateInput label="من" value={from} onChange={setFrom} />
          <DateInput label="إلى" value={to} onChange={setTo} />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <button onClick={load} className="whitespace-nowrap text-sm font-semibold bg-gradient-to-r from-blue-600 to-blue-500 text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all">تحديث</button>
          </div>
        </div>

          <div className="mt-8 rounded-3xl border border-blue-200/30 bg-white/90 shadow-lg overflow-hidden">
          <div className="hidden lg:flex justify-end px-6 py-4 text-xs text-gray-500 gap-3 bg-white/60 border-b">
            <LegendDot className="bg-blue-500" />
            <span>منجز</span>
            <LegendDot className="bg-gray-200" />
            <span>لم يبدأ</span>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="text-center text-gray-500 py-8">جار التحميل...</div>
            ) : (
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-right text-gray-500 border-b bg-white/80">
                    <th className="px-6 py-4 font-medium">#</th>
                    <th className="px-6 py-4 font-medium">النوع</th>
                    <th className="px-6 py-4 font-medium">الأولوية</th>
                    <th className="px-6 py-4 font-medium min-w-[160px]">الحالة</th>
                    <th className="px-6 py-4 font-medium min-w-[260px]">سير العمل</th>
                    <th className="px-6 py-4 font-medium min-w-[140px]">المُكلّف</th>
                    <th className="px-6 py-4 font-medium min-w-[200px]">ملاحظة الفني أثناء العمل</th>
                    <th className="px-6 py-4 font-medium min-w-[200px]">ملاحظة الفني</th>
                    <th className="px-6 py-4 font-medium min-w-[160px]">أُنشئ في</th>
                    <th className="px-6 py-4 font-medium">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map(t => (
                    <tr key={t.id} className="border-b last:border-0 odd:bg-white/60 even:bg-white/40">
                      <td className="px-6 py-4 align-top font-medium text-gray-700">{t.id}</td>
                      <td className="px-6 py-4 align-top text-gray-700">{t.device_type}</td>
                      <td className="px-6 py-4 align-top text-gray-700">{mapPriority(t.priority)}</td>
                      <td className="px-6 py-4 align-top">
                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${statusBadgeClass(t.status)}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass(t.status)}`}></span>
                          {mapStatus(t.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 align-top min-w-[260px]">
                        <TicketProgress status={t.status} />
                      </td>
                      <td className="px-6 py-4 align-top text-gray-700">{t.assignee_name || '-'}</td>
                      <td className="px-6 py-4 align-top text-gray-600">{t.start_note || '-'}</td>
                      <td className="px-6 py-4 align-top text-gray-600">{t.tech_note || '-'}</td>
                      <td className="px-6 py-4 align-top text-gray-700">{new Date(t.created_at).toLocaleString('en-US')}</td>
                      <td className="px-6 py-4 align-top">
                        {(t.status === 'NEW' || t.status === 'RETURNED') && (
                          <button onClick={()=>{ setSelectedTicket(t.id); loadTechs() }} className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-1.5 text-xs rounded-lg shadow-md hover:shadow-lg transition-all">
                            توجيه
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </SectionShell>
      )}

      {tab==='users' && (
        <SectionShell
          title="إدارة المستخدمين"
          subtitle="ابحث عن المستخدمين الحاليين أو أنشئ حسابات جديدة للمسؤولين والفنيين والموظفين."
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-primary/10 bg-white/80 p-6 sm:p-8 shadow-[0_25px_60px_-45px_rgba(9,84,66,0.45)] flex flex-col">
              <div>
                <h3 className="text-lg font-semibold text-blue-700">بحث المستخدمين</h3>
                <p className="text-sm text-blue-600/70 mt-1">البحث بالاسم أو البريد الإلكتروني لاستعراض الحسابات الموجودة.</p>
              </div>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input value={uQuery} onChange={e=>setUQuery(e.target.value)} placeholder="اسم / بريد" className="flex-1 rounded-2xl border border-blue-200/50 bg-white/80 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200/50 transition-all" />
                <button className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 text-sm font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all" onClick={()=>fetchUsers(uQuery)}>بحث</button>
              </div>
              <ul className="mt-6 divide-y divide-primary/10 text-sm flex-1 overflow-auto">
                {uList.map(u=> (
                  <li key={u.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-800">{u.name}</div>
                      <div className="text-xs text-gray-500">{u.email}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-blue-700 bg-blue-100/80 px-3 py-1 rounded-full">{u.role}</span>
                      <button
                        title="حذف المستخدم"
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
                        className="text-xs px-3 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100"
                      >حذف</button>
                    </div>
                  </li>
                ))}
                {uList.length === 0 && <li className="py-6 text-center text-xs text-gray-500">لا توجد نتائج مطابقة</li>}
              </ul>
            </div>
            <div className="rounded-3xl border border-primary/10 bg-white/80 p-6 sm:p-8 shadow-[0_25px_60px_-45px_rgba(9,84,66,0.45)]">
              <div>
                <h3 className="text-lg font-semibold text-blue-700">إنشاء حساب جديد</h3>
                <p className="text-sm text-blue-600/70 mt-1">تحقق تلقائي من التكرار لضمان عدم تكرار المستخدمين.</p>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <input value={uName} onChange={e=>setUName(e.target.value)} placeholder="الاسم" className="rounded-2xl border border-blue-200/50 bg-white/80 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200/50 transition-all" />
                <input value={uEmail} onChange={e=>setUEmail(e.target.value)} placeholder="البريد الإلكتروني" className="rounded-2xl border border-blue-200/50 bg-white/80 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200/50 transition-all" />
                <select value={uRole} onChange={e=>setURole(e.target.value)} className="rounded-2xl border border-blue-200/50 bg-white/80 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200/50 transition-all">
                  <option value="HEAD">HEAD</option>
                  <option value="TECH">TECH</option>
                  <option value="EMP">EMP</option>
                </select>
                <input type="password" value={uPass} onChange={e=>setUPass(e.target.value)} placeholder="كلمة المرور" className="rounded-2xl border border-blue-200/50 bg-white/80 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200/50 transition-all" />
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 text-sm font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all" onClick={async()=>{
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
                }}>إنشاء</button>
                {uInfo && <span className="text-xs text-blue-700">{uInfo}</span>}
              </div>
            </div>
          </div>
        </SectionShell>
      )}


      </div>

      {/* Assign Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-slide-up">
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-blue-200/30 p-6 max-w-md w-full animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">توجيه الطلب #{selectedTicket}</h3>
              <button onClick={()=>{ setSelectedTicket(null); setAssigneeId(''); setAssignPriority(''); setAssignNote('') }} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">اختيار الفني *</label>
                <select value={assigneeId} onChange={e=>setAssigneeId(e.target.value)} className="w-full border border-blue-200/50 rounded-xl px-3 py-2 bg-white/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-200/50 transition-all" required>
                  <option value="">-- اختر فني --</option>
                  {techs.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">الأولوية (اختياري)</label>
                <select value={assignPriority} onChange={e=>setAssignPriority(e.target.value)} className="w-full border rounded px-3 py-2">
                  <option value="">-- نفس الأولوية --</option>
                  <option value="LOW">منخفض</option>
                  <option value="MED">متوسط</option>
                  <option value="HIGH">مرتفع</option>
                  <option value="URGENT">عاجل</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">ملاحظة التوجيه (اختياري)</label>
                <textarea value={assignNote} onChange={e=>setAssignNote(e.target.value)} className="w-full border border-blue-200/50 rounded-xl px-3 py-2 bg-white/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-200/50 transition-all" rows="3" />
              </div>
              <div className="flex gap-2">
                <button onClick={handleAssign} className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition-all">توجيه</button>
                <button onClick={()=>{ setSelectedTicket(null); setAssigneeId(''); setAssignPriority(''); setAssignNote('') }} className="px-4 py-2 border border-blue-200/50 rounded-xl hover:bg-blue-50/50 transition-colors">إلغاء</button>
              </div>
              {assignInfo && <div className="text-sm text-blue-700">{assignInfo}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const SectionShell = forwardRef(function SectionShell({ title, subtitle, children, footerContent }, ref){
  return (
    <section ref={ref} className="w-full animate-slide-up flex flex-col self-stretch gap-8 rounded-[36px] border border-blue-200/30 bg-white/95 px-6 py-10 sm:px-8 sm:py-12 lg:px-12 shadow-[0_40px_90px_-50px_rgba(37,99,235,0.25)] backdrop-blur-xl">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-600 bg-clip-text text-transparent">{title}</h2>
          {subtitle && <p className="mt-3 text-sm text-blue-700/70 max-w-3xl">{subtitle}</p>}
        </div>
      </div>
      {children}
      {footerContent && (
        <div className="border-t border-blue-200/40 pt-4 text-right">
          {footerContent}
        </div>
      )}
    </section>
  )
})

function StatCard({ label, value, hint, accent }){
  const accentMap = {
    "from-primary/90 to-primary/70": "from-blue-600/90 to-blue-500/70",
    "from-emerald-500 to-emerald-400": "from-blue-500 to-blue-400",
    "from-amber-500 to-amber-400": "from-blue-400 to-blue-300",
    "from-rose-500 to-rose-400": "from-blue-500/80 to-blue-400/80"
  }
  const mappedAccent = accentMap[accent] || "from-blue-600/90 to-blue-500/70"
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-blue-200/40 bg-white/90 px-8 py-8 shadow-lg hover:shadow-xl transition-all">
      <div className={`absolute inset-x-8 -top-16 h-32 rounded-full blur-[120px] bg-gradient-to-r ${mappedAccent}`}></div>
      <div className="relative space-y-6">
        <span className="inline-flex items-center rounded-full bg-blue-100/80 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-blue-700/80 uppercase">
          مؤشرات الأداء
        </span>
        <div className="space-y-1">
          <div className="text-sm text-blue-700/70">{label}</div>
          <div className="text-4xl font-semibold bg-gradient-to-r from-blue-700 to-blue-600 bg-clip-text text-transparent">{value}</div>
        </div>
        <p className="text-xs text-blue-600/70 leading-relaxed">{hint}</p>
      </div>
    </div>
  )
}

function Select({ label, value, onChange, options }){
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold tracking-[0.25em] uppercase text-blue-600/80">{label}</label>
      <select value={value} onChange={e=>onChange(e.target.value)} className="w-full rounded-2xl border border-blue-200/50 bg-white/80 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200/50 transition-all">
        {options.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  )
}

function DateInput({ label, value, onChange }){
  return (
    <div className="flex flex-col gap-2 min-w-[160px] flex-1">
      <label className="text-xs font-semibold tracking-[0.25em] uppercase text-blue-600/80">{label}</label>
      <input
        type="date"
        value={value}
        onChange={e=>onChange(e.target.value)}
        className="w-full rounded-2xl border border-blue-200/50 bg-white/80 px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200/50 transition-all"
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

function Tab({ text, active, onClick }){
  return (
    <button onClick={onClick} className={(active ? 'text-blue-600 border-b-2 border-blue-600 ' : 'text-gray-700 hover:text-blue-600 ') + 'px-3 pb-1 cursor-pointer transition-colors'}>
      {text}
    </button>
  )
}

function Ability({ children }){
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-blue-200/40 bg-white/90 px-4 py-3 shadow-sm hover:shadow-md transition-all hover:border-blue-300/60 group">
      <span className="inline-flex h-2 w-2 items-center justify-center rounded-full bg-blue-500 shadow-[0_0_0_6px_rgba(37,99,235,0.12)] group-hover:bg-blue-600 transition-colors"></span>
      <span className="text-sm text-blue-700/80">{children}</span>
    </div>
  )
}

function LegendDot({ className }){
  return <span className={`w-2 h-2 rounded-full ${className}`}></span>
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
        {steps.map((step, idx)=>(
        <div key={step.key} className="flex items-center flex-1 last:flex-none">
          <span className={`w-2.5 h-2.5 rounded-full transition-colors ${idx <= currentStep ? 'bg-blue-600 shadow-[0_0_0_6px_rgba(37,99,235,0.12)]' : 'bg-gray-200'}`}></span>
            {idx !== steps.length-1 && (
            <span className={`h-0.5 flex-1 transition-colors ${idx < currentStep ? 'bg-blue-600' : 'bg-gray-200'}`}></span>
            )}
          </div>
        ))}
      </div>
    <div className="flex justify-between text-[10px] text-blue-600/70 mt-1 font-medium">
        {steps.map(step=>(
        <span key={step.key} className={currentStep === steps.findIndex(s=>s.key===step.key) ? 'text-blue-700 font-semibold' : ''}>{step.label}</span>
        ))}
      </div>
      {status === 'DEFECT' && <div className="text-[10px] text-rose-500 mt-1">تم تعليم الطلب كتالف</div>}
      {status === 'RETURNED' && <div className="text-[10px] text-amber-600 mt-1">تمت إعادة الطلب لرئيس القسم</div>}
    </div>
  )
}


