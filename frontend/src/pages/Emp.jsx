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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50 flex">
      {/* Sidebar Navigation */}
      <aside className="hidden lg:flex flex-col w-80 bg-white border-l border-slate-200 shadow-xl min-h-screen sticky top-0">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-blue-50 rounded-xl">
              <img src="/logo.jpeg" alt="شعار مطارات طيبة" className="h-12 w-auto object-contain" />
            </div>
            <div>
              <div className="text-slate-900 font-bold text-lg">واجهة الموظف</div>
              <div className="text-xs text-slate-500">نظام تذاكر الدعم الفني</div>
            </div>
          </div>
          <nav className="space-y-2">
            <NavTab 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
              text="طلب جديد" 
              active={tab==='new'} 
              onClick={()=>setTab('new')} 
            />
            <NavTab 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
              text="الطلبات الحالية" 
              active={tab==='current'} 
              onClick={()=>{ setTab('current'); loadLists() }} 
            />
            <NavTab 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
              text="الطلبات السابقة" 
              active={tab==='history'} 
              onClick={()=>{ setTab('history'); loadLists() }} 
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
        {/* Top Header Bar - Mobile */}
        <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-20 lg:hidden">
          <div className="container-rtl py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <img src="/logo.jpeg" alt="شعار مطارات طيبة" className="h-10 w-auto object-contain" />
              </div>
              <div>
                <div className="text-slate-900 font-bold text-lg">واجهة الموظف</div>
                <div className="text-xs text-slate-500">نظام تذاكر الدعم الفني</div>
              </div>
            </div>
            <button
              onClick={()=>{ localStorage.removeItem('token'); localStorage.removeItem('role'); navigate('/login') }}
              className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg border border-red-200 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </header>

        {/* Mobile Navigation */}
        <div className="lg:hidden bg-white border-b border-slate-200 p-3">
          <div className="flex gap-2">
            <button
              onClick={()=>setTab('new')}
              className={`flex-1 px-3 py-2 rounded-lg font-semibold text-xs transition-all ${
                tab==='new' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              جديد
            </button>
            <button
              onClick={()=>{ setTab('current'); loadLists() }}
              className={`flex-1 px-3 py-2 rounded-lg font-semibold text-xs transition-all ${
                tab==='current' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              الحالية
            </button>
            <button
              onClick={()=>{ setTab('history'); loadLists() }}
              className={`flex-1 px-3 py-2 rounded-lg font-semibold text-xs transition-all ${
                tab==='history' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              السابقة
            </button>
          </div>
        </div>

        <div className="flex-1 container-rtl pb-16 pt-8 page-content overflow-auto">
          {tab==='new' && (
            <section className="w-full animate-slide-up flex-1 flex flex-col self-stretch gap-8 bg-white rounded-2xl shadow-lg border border-slate-200 px-6 py-8 sm:px-8 sm:py-10">
              <div className="flex flex-wrap items-start justify-between gap-8 mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold text-slate-900 mb-1">طلب دعم جديد</h1>
                      <p className="text-slate-600 text-sm">املأ تفاصيل الجهاز والمشكلة، وسيقوم فريق الدعم بمتابعة طلبك فوراً.</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100/50 border-2 border-blue-200 rounded-2xl px-5 py-4 shadow-sm">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-200/30 rounded-full -mr-10 -mt-10"></div>
                    <div className="relative">
                      <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div className="text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">آخر تحديث</div>
                      </div>
                      <div className="text-2xl font-black text-blue-800 mb-1">{new Date().toLocaleDateString('ar-SA')}</div>
                      <div className="text-xs text-blue-600/80 font-medium">سيتم الإرسال عند النقر</div>
                    </div>
                  </div>
                  <div className="relative overflow-hidden bg-gradient-to-br from-indigo-50 to-indigo-100/50 border-2 border-indigo-200 rounded-2xl px-5 py-4 shadow-sm">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-200/30 rounded-full -mr-10 -mt-10"></div>
                    <div className="relative">
                      <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div className="text-xs font-bold tracking-[0.2em] text-indigo-700 uppercase">التوجيه</div>
                      </div>
                      <div className="text-sm text-indigo-800 leading-relaxed font-medium">سيستلم فريق الدعم الطلب ويقوم بمتابعة حالته تباعاً.</div>
                    </div>
                  </div>
                </div>
              </div>

              <form onSubmit={submit} className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="group">
                    <label className="block text-xs font-bold text-slate-700 mb-3 tracking-[0.25em] uppercase flex items-center gap-2">
                      <div className="w-1 h-4 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full"></div>
                      نوع الجهاز
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 right-4 flex items-center text-blue-600 z-10">
                        <DeviceIcon type={deviceType} />
                      </span>
                      <select 
                        value={deviceType} 
                        onChange={e=>setDeviceType(e.target.value)} 
                        className="w-full rounded-xl bg-white border-2 border-slate-200 py-3.5 pl-4 pr-12 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm hover:shadow-md appearance-none cursor-pointer"
                      >
                        <option value="Printer">طابعة</option>
                        <option value="PC">حاسب مكتبي</option>
                        <option value="Scanner">سكانر</option>
                      </select>
                    </div>
                  </div>

                  <div className="group">
                    <label className="block text-xs font-bold text-slate-700 mb-3 tracking-[0.25em] uppercase flex items-center gap-2">
                      <div className="w-1 h-4 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full"></div>
                      فئة/إصدار الجهاز
                    </label>
                    <div className="relative">
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                      </div>
                      <input 
                        value={deviceCategory} 
                        onChange={e=>setDeviceCategory(e.target.value)} 
                        className="w-full rounded-xl bg-white border-2 border-slate-200 pr-10 pl-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm hover:shadow-md" 
                        placeholder="مثال: HP LaserJet Pro" 
                      />
                    </div>
                  </div>

                  <div className="group">
                    <label className="block text-xs font-bold text-slate-700 mb-3 tracking-[0.25em] uppercase flex items-center gap-2">
                      <div className="w-1 h-4 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full"></div>
                      أهمية الطلب
                    </label>
                    <div className="relative">
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <select 
                        value={priority} 
                        onChange={e=>setPriority(e.target.value)} 
                        className="w-full rounded-xl bg-white border-2 border-slate-200 py-3.5 pl-4 pr-10 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm hover:shadow-md appearance-none cursor-pointer"
                      >
                        <option value="LOW">منخفض</option>
                        <option value="MED">متوسط</option>
                        <option value="HIGH">مرتفع</option>
                        <option value="URGENT">عاجل</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-3 tracking-[0.25em] uppercase flex items-center gap-2">
                    <div className="w-1 h-4 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full"></div>
                    الملاحظات
                  </label>
                  <div className="relative rounded-xl bg-white border-2 border-slate-200 p-1 focus-within:ring-4 focus-within:ring-blue-500/10 focus-within:border-blue-500 transition-all shadow-sm hover:shadow-md">
                    <div className="absolute right-3 top-3 text-slate-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </div>
                    <textarea 
                      value={notes} 
                      onChange={e=>setNotes(e.target.value)} 
                      className="w-full resize-none rounded-lg border-0 bg-transparent pr-10 pl-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none" 
                      rows="6" 
                      placeholder="صف المشكلة أو الخدمة المطلوبة بالتفصيل..." 
                      required 
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
                  <button 
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3.5 text-sm font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-xl hover:scale-[1.02] transition-all flex items-center gap-2" 
                    type="submit"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    إرسال الطلب
                  </button>
                  {info && (
                    <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${
                      info.includes('نجاح') 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {info.includes('نجاح') ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                      {info}
                    </div>
                  )}
                </div>
              </form>
          </section>
        )}

          {tab==='current' && (
            <section className="w-full animate-slide-up flex-1 flex flex-col self-stretch gap-8 bg-white rounded-2xl shadow-lg border border-slate-200 px-6 py-8 sm:px-8 sm:py-10">
              <div className="flex flex-wrap items-start justify-between gap-8 mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-slate-900 mb-1">الطلبات الحالية</h2>
                      <p className="text-slate-600 text-sm">تابع كل ما يجري الآن على طلباتك، مع لمحة سريعة عن الحالات الحرجة.</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full sm:w-auto">
                  <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100/50 border-2 border-blue-200 rounded-2xl px-5 py-4 shadow-sm">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-200/30 rounded-full -mr-10 -mt-10"></div>
                    <div className="relative">
                      <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <div className="text-xs font-bold tracking-[0.2em] text-blue-700 uppercase">الإجمالي</div>
                      </div>
                      <div className="text-3xl font-black text-blue-800 mb-1">{currentStats.total}</div>
                      <div className="text-xs text-blue-600/80 font-medium">طلب قيد المتابعة</div>
                    </div>
                  </div>
                  <div className="relative overflow-hidden bg-gradient-to-br from-amber-50 to-amber-100/50 border-2 border-amber-200 rounded-2xl px-5 py-4 shadow-sm">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-amber-200/30 rounded-full -mr-10 -mt-10"></div>
                    <div className="relative">
                      <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div className="text-xs font-bold tracking-[0.2em] text-amber-700 uppercase">حرجة</div>
                      </div>
                      <div className="text-3xl font-black text-amber-800 mb-1">{currentStats.urgent}</div>
                      <div className="text-xs text-amber-600/80 font-medium">طلبات عالية الأهمية</div>
                    </div>
                  </div>
                  <div className="relative overflow-hidden bg-gradient-to-br from-indigo-50 to-indigo-100/50 border-2 border-indigo-200 rounded-2xl px-5 py-4 shadow-sm">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-200/30 rounded-full -mr-10 -mt-10"></div>
                    <div className="relative">
                      <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <div className="text-xs font-bold tracking-[0.2em] text-indigo-700 uppercase">جارٍ العمل</div>
                      </div>
                      <div className="text-3xl font-black text-indigo-800 mb-1">{currentStats.inProgress}</div>
                      <div className="text-xs text-indigo-600/80 font-medium">قيد التنفيذ حالياً</div>
                    </div>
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
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50/30 py-20 px-8 text-center">
                  <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                    <svg className="w-12 h-12 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mb-2">لا توجد طلبات حالية</div>
                  <p className="text-sm text-slate-600 max-w-md">ابدأ بطلب جديد أو انتظر تحديثاً من فريق الدعم.</p>
                  <button
                    onClick={()=>setTab('new')}
                    className="mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2.5 text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
                  >
                    إنشاء طلب جديد
                  </button>
                </div>
              )}
          </section>
        )}

          {tab==='history' && (
            <section className="w-full animate-slide-up flex-1 flex flex-col self-stretch gap-8 bg-white rounded-2xl shadow-lg border border-slate-200 px-6 py-8 sm:px-8 sm:py-10">
              <div className="flex flex-wrap items-start justify-between gap-8 mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-slate-900 mb-1">الطلبات السابقة</h2>
                      <p className="text-slate-600 text-sm">سجل كامل لكل ما انتهى من طلباتك، مع تمييز الطلبات التي تحتاج متابعة إضافية.</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full sm:w-auto">
                  <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-emerald-100/50 border-2 border-emerald-200 rounded-2xl px-5 py-4 shadow-sm">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-200/30 rounded-full -mr-10 -mt-10"></div>
                    <div className="relative">
                      <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div className="text-xs font-bold tracking-[0.2em] text-emerald-700 uppercase">المكتملة</div>
                      </div>
                      <div className="text-3xl font-black text-emerald-800 mb-1">{historyStats.completed}</div>
                      <div className="text-xs text-emerald-600/80 font-medium">تمت معالجتها بالكامل</div>
                    </div>
                  </div>
                  <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100/50 border-2 border-slate-200 rounded-2xl px-5 py-4 shadow-sm">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-slate-200/30 rounded-full -mr-10 -mt-10"></div>
                    <div className="relative">
                      <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <div className="text-xs font-bold tracking-[0.2em] text-slate-700 uppercase">الإجمالي</div>
                      </div>
                      <div className="text-3xl font-black text-slate-800 mb-1">{historyStats.total}</div>
                      <div className="text-xs text-slate-600/80 font-medium">كل الطلبات المغلقة</div>
                    </div>
                  </div>
                  <div className="relative overflow-hidden bg-gradient-to-br from-rose-50 to-rose-100/50 border-2 border-rose-200 rounded-2xl px-5 py-4 shadow-sm">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-rose-200/30 rounded-full -mr-10 -mt-10"></div>
                    <div className="relative">
                      <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div className="text-xs font-bold tracking-[0.2em] text-rose-700 uppercase">تحتاج متابعة</div>
                      </div>
                      <div className="text-3xl font-black text-rose-800 mb-1">{historyStats.returned}</div>
                      <div className="text-xs text-rose-600/80 font-medium">تمت إعادات أو أعطال</div>
                    </div>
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
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50/30 py-20 px-8 text-center">
                  <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
                    <svg className="w-12 h-12 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mb-2">لا توجد طلبات سابقة</div>
                  <p className="text-sm text-slate-600 max-w-md">عندما يتم إغلاق الطلبات ستظهر هنا مع كامل تفاصيلها.</p>
                </div>
              )}
          </section>
          )}
        </div>
      </div>
    </div>
  )
}

// ==================== Helper Components ====================

function NavTab({ icon, text, active, onClick }){
  return (
    <button 
      onClick={onClick} 
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-right relative ${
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
    <article className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-white p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-blue-300">
      <div className={`absolute inset-y-0 right-0 w-1.5 rounded-l-full ${priorityAccent} transition-all group-hover:w-2`}></div>
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${priorityAccent} opacity-5 rounded-full -mr-12 -mt-12 group-hover:opacity-10 transition-opacity`}></div>

      <div className="relative">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${priorityAccent} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                #{ticket.id}
              </div>
              <div>
                <div className="text-xl font-black text-slate-900">
                  طلب #{ticket.id}
                </div>
                <div className="mt-0.5 text-sm text-slate-600 font-medium">
                  {ticket.device_type} • {ticket.device_category || "غير محدد"}
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span
              className={`inline-flex items-center rounded-xl px-3 py-1.5 text-xs font-bold shadow-sm ${statusBadge}`}
            >
              {formatEmployeeStatus(ticket.status)}
            </span>
            <span
              className={`inline-flex items-center rounded-xl px-3 py-1.5 text-xs font-bold shadow-sm ${priorityBadge}`}
            >
              {mapPriority(ticket.priority)}
            </span>
          </div>
        </div>

      <div className="mt-6 grid grid-cols-1 gap-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="font-medium text-slate-500">آخر تحديث</span>
          <span className="text-slate-900">
            {new Date(ticket.updated_at).toLocaleString("en-US")}
          </span>
        </div>
        {variant === "history" && ticket.closed_at && (
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-500">تاريخ الإغلاق</span>
            <span className="text-slate-900">
              {new Date(ticket.closed_at).toLocaleString("en-US")}
            </span>
          </div>
        )}
      </div>

        {startNoteContent && (
          <div className="mt-4 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 text-sm text-amber-800 border-2 border-amber-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-xs font-bold text-amber-700 uppercase tracking-wide">
                ملاحظة الفني أثناء العمل
              </div>
            </div>
            <p className="leading-relaxed font-medium">{startNoteContent}</p>
          </div>
        )}

        {noteContent && (
          <div className="mt-4 rounded-xl bg-gradient-to-br from-slate-50 to-blue-50/30 p-4 text-sm text-slate-700 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <div className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                {variant === "history" ? "ملخص الفني" : "ملاحظة الفني"}
              </div>
            </div>
            <p className="leading-relaxed font-medium">{noteContent}</p>
          </div>
        )}
      </div>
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


