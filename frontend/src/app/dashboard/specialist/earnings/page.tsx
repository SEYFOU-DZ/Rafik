'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { apiRequest } from '@/lib/api';
import { Wallet, TrendingUp, Calendar, CheckCircle, Percent } from 'lucide-react';

export default function SpecialistEarningsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    sessionsCount: 0,
    totalGross: 0,
    totalEarnings: 0,
    platformFees: 0,
  });
  const [recentEarnings, setRecentEarnings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'specialist')) router.push('/auth/login');
  }, [user, isLoading, router]);

  useEffect(() => {
    if (!user) return;
    apiRequest<{ stats: any; recentEarnings: any[] }>('/users/specialist/stats')
      .then((res) => {
        if (res.stats) setStats(res.stats);
        setRecentEarnings(res.recentEarnings || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (isLoading || !user) return null;

  const cards = [
    { icon: Wallet, label: 'صافي أرباحك (80%)', val: `${stats.totalEarnings.toLocaleString()} DA`, color: '#7FB285' },
    { icon: TrendingUp, label: 'إجمالي قيمة الجلسات', val: `${stats.totalGross.toLocaleString()} DA`, color: '#4A8BB5' },
    { icon: Percent, label: 'عمولة المنصة (20%)', val: `${stats.platformFees.toLocaleString()} DA`, color: '#E8A87C' },
    { icon: Calendar, label: 'الجلسات المدفوعة', val: stats.sessionsCount, color: '#2D5F7E' },
  ];

  return (
    <DashboardLayout role="specialist">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-black text-slate-800" style={{ fontFamily: 'Cairo' }}>{'أرباحي والمستحقات'}</h1>
          <p className="text-slate-400 text-sm mt-1">{'ملخص مبسط لعوائدك المالية من الجلسات والاستشارات وفق عقد الشراكة (80% للأخصائي)'}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${c.color}15` }}>
                <c.icon size={18} style={{ color: c.color }} />
              </div>
              <div className="text-xl font-black" style={{ color: c.color, fontFamily: 'Cairo' }}>{c.val}</div>
              <div className="text-xs text-slate-400 font-semibold mt-0.5">{c.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-black text-slate-800 text-base" style={{ fontFamily: 'Cairo' }}>سجل عوائد الجلسات</h2>
            <span className="text-xs text-slate-400 font-semibold">{recentEarnings.length} جلسة</span>
          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-400 text-sm">جاري التحميل...</div>
          ) : recentEarnings.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-4xl mb-3">💳</div>
              <p className="text-slate-400 text-sm font-semibold">لا توجد جلسات مؤكدة مسجلة بعد</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {recentEarnings.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 sm:px-6 hover:bg-slate-50/50 transition-colors">
                  <div>
                    <p className="font-bold text-slate-700 text-sm">{item.patientName}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{item.date} — {item.time}</p>
                  </div>
                  <div className="text-left">
                    <p className="font-black text-[#3d6b43] text-sm">+{item.earning} دج</p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                      <CheckCircle size={10} className="text-[#7FB285]" /> من أصل {item.price} دج
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
