'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/lib/api';
import AdminBoxesManager from '@/components/admin/AdminBoxesManager';
import { AdminPodcastsManager, AdminSessionsManager, AdminQuestionsManager } from '@/components/admin/AdminContentManager';
import {
  LayoutDashboard, Package, Headset, Calendar, ClipboardList,
  Users, ShoppingBag, KeyRound, LogOut, Eye, TrendingUp,
  DollarSign, Brain, Menu, X, ChevronLeft, ChevronRight, Search, CheckCircle
} from 'lucide-react';

type TabKey = 'overview' | 'boxes' | 'podcasts' | 'sessions' | 'questions' | 'users' | 'orders' | 'security';

export default function AdminDashboardPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // إحصائيات الرئيسية
  const [overview, setOverview] = useState<any>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState('');

  // المستخدمون مع Pagination
  const [usersList, setUsersList] = useState<any[]>([]);
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [usersRoleFilter, setUsersRoleFilter] = useState('all');
  const [usersSearch, setUsersSearch] = useState('');

  // المبيعات مع Pagination
  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersTotalPages, setOrdersTotalPages] = useState(1);
  const [ordersTypeFilter, setOrdersTypeFilter] = useState('all');

  // تغيير كلمة المرور
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'admin')) {
      router.push('/auth/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user?.role === 'admin' && tab === 'overview') {
      setLoadingOverview(true);
      setOverviewError('');
      apiRequest('/admin/stats')
        .then(setOverview)
        .catch((err: any) => setOverviewError(err.message || 'تعذر الاتصال بالخادم'))
        .finally(() => setLoadingOverview(false));
    }
  }, [user, tab]);

  useEffect(() => {
    if (user?.role === 'admin' && tab === 'users') {
      const q = new URLSearchParams({
        page: String(usersPage),
        limit: '10',
        role: usersRoleFilter,
        search: usersSearch,
      });
      apiRequest(`/admin/users?${q.toString()}`)
        .then((res) => {
          setUsersList(res.users || []);
          setUsersTotalPages(res.pagination?.totalPages || 1);
        })
        .catch(() => {});
    }
  }, [user, tab, usersPage, usersRoleFilter, usersSearch]);

  useEffect(() => {
    if (user?.role === 'admin' && tab === 'orders') {
      const q = new URLSearchParams({
        page: String(ordersPage),
        limit: '12',
        itemType: ordersTypeFilter,
      });
      apiRequest(`/admin/orders?${q.toString()}`)
        .then((res) => {
          setOrdersList(res.orders || []);
          setOrdersTotalPages(res.pagination?.totalPages || 1);
        })
        .catch(() => {});
    }
  }, [user, tab, ordersPage, ordersTypeFilter]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg({ type: '', text: '' });
    if (passForm.newPassword.length < 6) {
      setPassMsg({ type: 'error', text: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      setPassMsg({ type: 'error', text: 'كلمتا المرور غير متطابقتين' });
      return;
    }
    try {
      await apiRequest('/auth/change-password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword }),
      });
      setPassMsg({ type: 'success', text: 'تم تحديث كلمة مرور الإدارة بنجاح' });
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      setPassMsg({ type: 'error', text: err.message || 'تعذر تغيير كلمة المرور' });
    }
  };

  if (isLoading || !user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#0f1821] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-[#4A8BB5]/30 border-t-[#4A8BB5] rounded-full animate-spin" />
      </div>
    );
  }

  const navItems: { key: TabKey; label: string; icon: any }[] = [
    { key: 'overview', label: 'الإحصائيات الرئيسية', icon: LayoutDashboard },
    { key: 'boxes', label: 'الصناديق العلاجية', icon: Package },
    { key: 'podcasts', label: 'البودكاست', icon: Headset },
    { key: 'sessions', label: 'الجلسات الجماعية', icon: Calendar },
    { key: 'questions', label: 'الاستبيان الطبي النفسي', icon: ClipboardList },
    { key: 'users', label: 'المستخدمون', icon: Users },
    { key: 'orders', label: 'المبيعات والأرباح', icon: ShoppingBag },
    { key: 'security', label: 'تغيير كلمة المرور', icon: KeyRound },
  ];

  const stats = overview?.stats || {};

  return (
    <div className="min-h-screen flex bg-[#0f1821] text-slate-100">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex w-64 flex-col bg-[#14202c] border-e border-[#223244] fixed start-0 top-0 bottom-0 z-40 p-4">
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2D5F7E] to-[#4A8BB5] flex items-center justify-center shadow-lg">
            <Brain size={22} className="text-white" />
          </div>
          <div>
            <p className="font-black text-white text-sm" style={{ fontFamily: 'Cairo' }}>{'رفيقك الذكي'}</p>
            <p className="text-[11px] text-[#7FB5D4] font-semibold">{'لوحة تحكم الإدارة'}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  active
                    ? 'bg-[#4A8BB5]/20 text-white border border-[#4A8BB5]/30'
                    : 'text-slate-400 hover:bg-[#1b2b3b] hover:text-slate-200'
                }`}
              >
                <item.icon size={17} className={active ? 'text-[#7FB5D4]' : ''} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[#223244]">
          <div className="px-2 mb-3">
            <p className="text-xs font-bold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-slate-400 truncate">@{user.username}</p>
          </div>
          <button
            onClick={async () => { await logout(); router.push('/'); }}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 text-sm font-bold transition-colors"
          >
            <LogOut size={16} /> {'تسجيل الخروج'}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 bg-[#14202c] border-l border-[#223244] p-4 flex flex-col z-10">
            <button onClick={() => setSidebarOpen(false)} className="self-end text-slate-400 mb-4"><X size={20} /></button>
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => { setTab(item.key); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold ${
                    tab === item.key ? 'bg-[#4A8BB5]/20 text-white' : 'text-slate-400'
                  }`}
                >
                  <item.icon size={17} /> <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:ms-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-[#14202c]/90 backdrop-blur-md border-b border-[#223244] px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl bg-[#1b2b3b] text-slate-300">
            <Menu size={20} />
          </button>
          <p className="text-xs font-bold text-slate-400">{'لوحة إدارة منصة رفيقك الذكي'}</p>
          <div className="flex items-center gap-3">
            
            <span className="px-3 py-1 rounded-full bg-[#7FB285]/15 text-[#7FB285] text-xs font-bold">Admin</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-white" style={{ fontFamily: 'Cairo' }}>{'نظرة عامة وإحصائيات المنصة'}</h1>
                <p className="text-xs text-slate-400 mt-1">{'متابعة الزيارات، المبيعات، العوائد المالية، ونمو المستخدمين'}</p>
              </div>

              {overviewError && (
                <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-bold">
                  {overviewError}
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {loadingOverview ? (
                  [1, 2, 3, 4].map(n => (
                    <div key={n} className="bg-[#16222e] border border-[#233446] rounded-2xl p-5 h-36 animate-pulse space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-[#233446]" />
                      <div className="h-6 bg-[#233446] rounded w-1/2" />
                      <div className="h-3 bg-[#1d2d3d] rounded w-2/3" />
                    </div>
                  ))
                ) : [
                  { label: 'إجمالي الزيارات', val: stats.totalVisits || 0, sub: `${'اليوم:'} ${stats.todayVisits || 0}`, icon: Eye, color: '#4A8BB5' },
                  { label: 'إجمالي العوائد المالية', val: `${(stats.totalRevenue || 0).toLocaleString()} DA`, sub: `${stats.totalOrders || 0} ${'عملية شراء'}`, icon: DollarSign, color: '#7FB285' },
                  { label: 'الزوار المسجلين', val: stats.totalPatients || 0, sub: `${'إجمالي المستخدمين:'} ${stats.totalUsers || 0}`, icon: Users, color: '#E8A87C' },
                  { label: 'الأخصائيون المعتمدون', val: stats.totalSpecialists || 0, sub: `${'المواعيد:'} ${stats.totalAppointments || 0}`, icon: TrendingUp, color: '#7FB5D4' },
                ].map((c) => (
                  <div key={c.label} className="bg-[#16222e] border border-[#233446] rounded-2xl p-5">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${c.color}18` }}>
                      <c.icon size={18} style={{ color: c.color }} />
                    </div>
                    <div className="text-2xl font-black text-white" style={{ fontFamily: 'Cairo' }}>{c.val}</div>
                    <div className="text-xs text-slate-400 font-semibold mt-0.5">{c.label}</div>
                    <div className="text-[11px] text-slate-500 mt-2">{c.sub}</div>
                  </div>
                ))}
              </div>

              {/* Revenue Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#16222e] border border-[#233446] rounded-2xl p-5">
                  <p className="text-xs text-slate-400 font-bold">{'مبيعات الصناديق العلاجية'}</p>
                  <p className="text-xl font-black text-[#4A8BB5] mt-1">{(stats.boxesRevenue || 0).toLocaleString()} DA</p>
                </div>
                <div className="bg-[#16222e] border border-[#233446] rounded-2xl p-5">
                  <p className="text-xs text-slate-400 font-bold">{'مبيعات البودكاست الصوتي'}</p>
                  <p className="text-xl font-black text-[#7FB285] mt-1">{(stats.podcastsRevenue || 0).toLocaleString()} DA</p>
                </div>
                <div className="bg-[#16222e] border border-[#233446] rounded-2xl p-5">
                  <p className="text-xs text-slate-400 font-bold">{'عمولة المنصة من الجلسات (20%)'}</p>
                  <p className="text-xl font-black text-[#E8A87C] mt-1">{(stats.appointmentsPlatformRevenue || 0).toLocaleString()} DA</p>
                </div>
              </div>

              {/* Top Boxes + Recent Orders */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#16222e] border border-[#233446] rounded-2xl p-5 space-y-4">
                  <h3 className="font-black text-white text-base" style={{ fontFamily: 'Cairo' }}>{'الصناديق الأكثر مبيعاً'}</h3>
                  <div className="space-y-3">
                    {(overview?.topBoxes || []).map((b: any) => (
                      <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-[#0f1821] border border-[#233446]">
                        <div>
                          <p className="font-bold text-sm text-white">{b.name}</p>
                          <p className="text-xs text-slate-400">{b.purchasesCount} عملية شراء</p>
                        </div>
                        <span className="text-sm font-black text-[#7FB285]">{b.revenue.toLocaleString()} دج</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#16222e] border border-[#233446] rounded-2xl p-5 space-y-4">
                  <h3 className="font-black text-white text-base" style={{ fontFamily: 'Cairo' }}>أحدث المبيعات</h3>
                  <div className="space-y-2.5">
                    {(overview?.recentOrders || []).length === 0 ? (
                      <p className="text-xs text-slate-400 py-6 text-center">لا توجد مبيعات مسجلة بعد</p>
                    ) : (
                      overview.recentOrders.map((o: any) => (
                        <div key={o._id} className="flex items-center justify-between p-3 rounded-xl bg-[#0f1821] border border-[#233446]">
                          <div>
                            <p className="font-bold text-sm text-white">{o.itemTitle}</p>
                            <p className="text-xs text-slate-400">{o.userName}</p>
                          </div>
                          <span className="text-sm font-black text-[#4A8BB5]">{o.amount} {o.currency}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'boxes' && <AdminBoxesManager />}
          {tab === 'podcasts' && <AdminPodcastsManager />}
          {tab === 'sessions' && <AdminSessionsManager />}
          {tab === 'questions' && <AdminQuestionsManager />}

          {tab === 'users' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-xl font-black text-white" style={{ fontFamily: 'Cairo' }}>المستخدمون المسجلون</h2>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search size={14} className="absolute top-3 right-3 text-slate-400" />
                    <input
                      placeholder="بحث بالاسم أو المستخدم..."
                      value={usersSearch}
                      onChange={e => { setUsersSearch(e.target.value); setUsersPage(1); }}
                      className="pr-9 pl-3 py-2 rounded-xl bg-[#16222e] border border-[#233446] text-xs text-white outline-none"
                    />
                  </div>
                  <select
                    value={usersRoleFilter}
                    onChange={e => { setUsersRoleFilter(e.target.value); setUsersPage(1); }}
                    className="px-3 py-2 rounded-xl bg-[#16222e] border border-[#233446] text-xs text-white outline-none"
                  >
                    <option value="all">الكل</option>
                    <option value="patient">الزوار</option>
                    <option value="specialist">الأخصائيون</option>
                    <option value="admin">الإدارة</option>
                  </select>
                </div>
              </div>

              <div className="bg-[#16222e] border border-[#233446] rounded-2xl overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-[#0f1821] text-slate-400 border-b border-[#233446]">
                    <tr>
                      <th className="p-4">الاسم</th>
                      <th className="p-4">اسم المستخدم</th>
                      <th className="p-4">البريد الإلكتروني</th>
                      <th className="p-4">الدور</th>
                      <th className="p-4">الصناديق المشتراة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#233446]">
                    {usersList.map((u) => (
                      <tr key={u.id} className="hover:bg-[#1b2b3b]/50">
                        <td className="p-4 font-bold text-white">{u.name}</td>
                        <td className="p-4 text-slate-300" dir="ltr">{u.username}</td>
                        <td className="p-4 text-slate-400" dir="ltr">{u.email}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-md font-bold ${
                            u.role === 'admin' ? 'bg-red-500/15 text-red-400' :
                            u.role === 'specialist' ? 'bg-[#4A8BB5]/15 text-[#7FB5D4]' :
                            'bg-[#7FB285]/15 text-[#7FB285]'
                          }`}>
                            {u.role === 'admin' ? 'أدمن' : u.role === 'specialist' ? 'أخصائي' : 'زائر'}
                          </span>
                        </td>
                        <td className="p-4 text-slate-300">{u.purchasedBoxes?.length || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button disabled={usersPage <= 1} onClick={() => setUsersPage(p => p - 1)}
                  className="p-2 rounded-xl bg-[#16222e] border border-[#233446] disabled:opacity-40"><ChevronRight size={16} /></button>
                <span className="text-xs text-slate-400">صفحة {usersPage} من {usersTotalPages}</span>
                <button disabled={usersPage >= usersTotalPages} onClick={() => setUsersPage(p => p + 1)}
                  className="p-2 rounded-xl bg-[#16222e] border border-[#233446] disabled:opacity-40"><ChevronLeft size={16} /></button>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-white" style={{ fontFamily: 'Cairo' }}>سجل المبيعات والطلبات</h2>
                <select
                  value={ordersTypeFilter}
                  onChange={e => { setOrdersTypeFilter(e.target.value); setOrdersPage(1); }}
                  className="px-3 py-2 rounded-xl bg-[#16222e] border border-[#233446] text-xs text-white outline-none"
                >
                  <option value="all">جميع المبيعات</option>
                  <option value="box">الصناديق</option>
                  <option value="podcast">البودكاست</option>
                </select>
              </div>

              <div className="bg-[#16222e] border border-[#233446] rounded-2xl overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-[#0f1821] text-slate-400 border-b border-[#233446]">
                    <tr>
                      <th className="p-4">المشتري</th>
                      <th className="p-4">النوع</th>
                      <th className="p-4">المنتج</th>
                      <th className="p-4">المبلغ</th>
                      <th className="p-4">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#233446]">
                    {ordersList.map((o) => (
                      <tr key={o._id} className="hover:bg-[#1b2b3b]/50">
                        <td className="p-4 font-bold text-white">{o.userName}</td>
                        <td className="p-4 text-slate-300">{o.itemType === 'box' ? 'صندوق علاجي' : 'بودكاست'}</td>
                        <td className="p-4 text-slate-200">{o.itemTitle}</td>
                        <td className="p-4 font-bold text-[#7FB285]">{o.amount} {o.currency}</td>
                        <td className="p-4 text-slate-400">{new Date(o.createdAt).toLocaleDateString('ar-DZ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button disabled={ordersPage <= 1} onClick={() => setOrdersPage(p => p - 1)}
                  className="p-2 rounded-xl bg-[#16222e] border border-[#233446] disabled:opacity-40"><ChevronRight size={16} /></button>
                <span className="text-xs text-slate-400">صفحة {ordersPage} من {ordersTotalPages}</span>
                <button disabled={ordersPage >= ordersTotalPages} onClick={() => setOrdersPage(p => p + 1)}
                  className="p-2 rounded-xl bg-[#16222e] border border-[#233446] disabled:opacity-40"><ChevronLeft size={16} /></button>
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div className="max-w-md bg-[#16222e] border border-[#233446] rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-black text-white" style={{ fontFamily: 'Cairo' }}>تغيير كلمة مرور الإدارة</h2>
              <form onSubmit={handlePasswordSubmit} className="space-y-3">
                <input type="password" required placeholder="كلمة المرور الحالية" value={passForm.currentPassword}
                  onChange={e => setPassForm(p => ({ ...p, currentPassword: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1821] border border-[#2a3b4d] text-white text-sm outline-none" style={{ direction: 'ltr', textAlign: 'left' }} />
                <input type="password" required placeholder="كلمة المرور الجديدة" value={passForm.newPassword}
                  onChange={e => setPassForm(p => ({ ...p, newPassword: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1821] border border-[#2a3b4d] text-white text-sm outline-none" style={{ direction: 'ltr', textAlign: 'left' }} />
                <input type="password" required placeholder="تأكيد كلمة المرور الجديدة" value={passForm.confirmPassword}
                  onChange={e => setPassForm(p => ({ ...p, confirmPassword: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f1821] border border-[#2a3b4d] text-white text-sm outline-none" style={{ direction: 'ltr', textAlign: 'left' }} />
                {passMsg.text && (
                  <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    passMsg.type === 'success' ? 'bg-[#7FB285]/15 text-[#7FB285]' : 'bg-red-500/15 text-red-400'
                  }`}>
                    {passMsg.type === 'success' && <CheckCircle size={14} />}
                    {passMsg.text}
                  </div>
                )}
                <button type="submit" className="w-full py-2.5 rounded-xl bg-[#4A8BB5] hover:bg-[#3d7ca4] text-white text-sm font-bold">
                  تحديث كلمة المرور
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
