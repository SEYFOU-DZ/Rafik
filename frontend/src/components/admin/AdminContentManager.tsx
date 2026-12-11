'use client';

import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api';
import { Plus, Trash2, Edit3, Upload, CheckCircle, X } from 'lucide-react';

const DARK_INPUT = "w-full px-3.5 py-2.5 rounded-xl bg-[#0f1821] border border-[#2a3b4d] text-slate-100 text-sm outline-none focus:border-[#4A8BB5]";

export function AdminPodcastsManager() {
  const [podcasts, setPodcasts] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    try {
      const res = await apiRequest<{ podcasts: any[] }>('/admin/podcasts');
      setPodcasts(res.podcasts || []);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing._isNew) {
        const { _isNew, ...payload } = editing;
        await apiRequest('/admin/podcasts', { method: 'POST', body: JSON.stringify(payload) });
      } else {
        await apiRequest(`/admin/podcasts/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
      }
      setEditing(null);
      await load();
    } catch (err: any) {
      alert(err.message || 'خطأ في الحفظ');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('حذف هذا البودكاست؟')) return;
    await apiRequest(`/admin/podcasts/${id}`, { method: 'DELETE' });
    await load();
  };

  const uploadAudio = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'rafeeq/podcasts');
      const res = await apiRequest<{ url: string }>('/admin/upload', { method: 'POST', body: fd });
      setEditing((p: any) => ({ ...p, audioUrl: res.url }));
    } catch (err: any) {
      alert(err.message || 'فشل رفع الملف الصوتي');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white" style={{ fontFamily: 'Cairo' }}>إدارة البودكاست</h2>
          <p className="text-xs text-slate-400 mt-1">إضافة حلقات صوتية مع تحديد السعر أو موعد الانتهاء</p>
        </div>
        <button
          onClick={() => setEditing({
            _isNew: true, title: '', host: '', description: '', duration: '20 دقيقة',
            episodes: 1, price: 500, category: 'نوم وراحة', cover: '🎧', isFree: false, audioUrl: '', expiresAt: ''
          })}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4A8BB5] text-white text-xs font-bold"
        >
          <Plus size={15} /> إضافة بودكاست
        </button>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="bg-[#16222e] border border-[#233446] rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-[#233446] pb-3">
            <h3 className="font-bold text-white">{editing._isNew ? 'بودكاست جديد' : 'تعديل البودكاست'}</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-slate-400"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="عنوان البودكاست" value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} className={DARK_INPUT} />
            <input required placeholder="اسم المقدم" value={editing.host} onChange={e => setEditing({ ...editing, host: e.target.value })} className={DARK_INPUT} />
            <input placeholder="التصنيف" value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })} className={DARK_INPUT} />
            <input placeholder="المدة (مثال: 25 دقيقة)" value={editing.duration} onChange={e => setEditing({ ...editing, duration: e.target.value })} className={DARK_INPUT} />
            <input type="number" placeholder="عدد الحلقات" value={editing.episodes} onChange={e => setEditing({ ...editing, episodes: Number(e.target.value) })} className={DARK_INPUT} />
            <input type="number" placeholder="السعر (دج)" value={editing.price} onChange={e => setEditing({ ...editing, price: Number(e.target.value), isFree: Number(e.target.value) === 0 })} className={DARK_INPUT} />
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">تاريخ انتهاء العرض (اختياري - يختفي تلقائياً بعده)</label>
              <input type="datetime-local" value={editing.expiresAt ? new Date(editing.expiresAt).toISOString().slice(0, 16) : ''}
                onChange={e => setEditing({ ...editing, expiresAt: e.target.value ? new Date(e.target.value).toISOString() : null })} className={DARK_INPUT} />
            </div>
            <div className="flex items-end">
              <label className="w-full cursor-pointer flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#233446] text-xs font-bold text-slate-200">
                <Upload size={14} /> {uploading ? 'جاري الرفع...' : editing.audioUrl ? 'تحديث الملف الصوتي' : 'رفع ملف صوتي'}
                <input type="file" accept="audio/*" className="hidden" onChange={e => e.target.files?.[0] && uploadAudio(e.target.files[0])} />
              </label>
            </div>
            <textarea rows={2} placeholder="الوصف" value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} className={`${DARK_INPUT} md:col-span-2`} />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={uploading} className="px-6 py-2.5 rounded-xl bg-[#4A8BB5] text-white text-sm font-bold">حفظ</button>
            <button type="button" onClick={() => setEditing(null)} className="px-6 py-2.5 rounded-xl bg-[#233446] text-slate-300 text-sm font-bold">إلغاء</button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {podcasts.map(p => (
            <div key={p.id} className="bg-[#16222e] border border-[#233446] rounded-2xl p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-2xl">{p.cover || '🎧'}</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#4A8BB5]/15 text-[#7FB5D4]">
                  {p.isFree ? 'مجاني' : `${p.price} دج`}
                </span>
              </div>
              <h3 className="font-bold text-white text-sm">{p.title}</h3>
              <p className="text-xs text-slate-400">{p.host} · {p.category}</p>
              <div className="flex gap-2 pt-2 border-t border-[#233446]">
                <button onClick={() => setEditing(p)} className="flex-1 py-2 rounded-xl bg-[#233446] text-slate-200 text-xs font-bold">تعديل</button>
                <button onClick={() => handleDelete(p.id)} className="p-2 rounded-xl bg-red-500/10 text-red-400"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminSessionsManager() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);

  const load = async () => {
    try {
      const res = await apiRequest<{ sessions: any[] }>('/admin/sessions');
      setSessions(res.sessions || []);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing._isNew) {
        const { _isNew, ...payload } = editing;
        await apiRequest('/admin/sessions', { method: 'POST', body: JSON.stringify(payload) });
      } else {
        await apiRequest(`/admin/sessions/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
      }
      setEditing(null);
      await load();
    } catch (err: any) {
      alert(err.message || 'خطأ في الحفظ');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('حذف هذه الجلسة؟')) return;
    await apiRequest(`/admin/sessions/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white" style={{ fontFamily: 'Cairo' }}>الجلسات الجماعية المجانية</h2>
          <p className="text-xs text-slate-400 mt-1">تُعرض للمستخدمين بتوقيت الجزائر وتختفي تلقائياً بعد انتهاء وقتها</p>
        </div>
        <button
          onClick={() => setEditing({
            _isNew: true, title: '', specialist: '', topic: '', scheduledAt: '', durationMinutes: 90, time: '18:00 – 19:30', seats: 15, meetingLink: ''
          })}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7FB285] text-white text-xs font-bold"
        >
          <Plus size={15} /> إضافة جلسة جماعية
        </button>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="bg-[#16222e] border border-[#233446] rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="عنوان الجلسة" value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} className={DARK_INPUT} />
            <input required placeholder="اسم الأخصائي المقدم" value={editing.specialist} onChange={e => setEditing({ ...editing, specialist: e.target.value })} className={DARK_INPUT} />
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">تاريخ ووقت البدء (توقيت الجزائر)</label>
              <input type="datetime-local" required
                value={editing.scheduledAt ? new Date(editing.scheduledAt).toISOString().slice(0, 16) : ''}
                onChange={e => setEditing({ ...editing, scheduledAt: new Date(e.target.value).toISOString() })} className={DARK_INPUT} />
            </div>
            <input placeholder="نص التوقيت (مثال: 18:00 – 19:30)" value={editing.time} onChange={e => setEditing({ ...editing, time: e.target.value })} className={DARK_INPUT} />
            <input type="number" placeholder="المدة بالدقائق" value={editing.durationMinutes} onChange={e => setEditing({ ...editing, durationMinutes: Number(e.target.value) })} className={DARK_INPUT} />
            <input type="number" placeholder="عدد المقاعد" value={editing.seats} onChange={e => setEditing({ ...editing, seats: Number(e.target.value) })} className={DARK_INPUT} />
            <input placeholder="رابط الجلسة الأونلاين (اختياري)" value={editing.meetingLink || ''} onChange={e => setEditing({ ...editing, meetingLink: e.target.value })} className={`${DARK_INPUT} md:col-span-2`} />
            <textarea rows={2} placeholder="موضوع الجلسة" value={editing.topic} onChange={e => setEditing({ ...editing, topic: e.target.value })} className={`${DARK_INPUT} md:col-span-2`} />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#7FB285] text-white text-sm font-bold">حفظ الجلسة</button>
            <button type="button" onClick={() => setEditing(null)} className="px-6 py-2.5 rounded-xl bg-[#233446] text-slate-300 text-sm font-bold">إلغاء</button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sessions.map(s => (
            <div key={s.id} className="bg-[#16222e] border border-[#233446] rounded-2xl p-5 space-y-3">
              <div className="flex justify-between text-xs text-slate-400">
                <span>{new Date(s.scheduledAt).toLocaleDateString('ar-DZ')}</span>
                <span>{s.bookedSeats || 0} / {s.seats} مقعد</span>
              </div>
              <h3 className="font-bold text-white text-sm">{s.title}</h3>
              <p className="text-xs text-slate-400">{s.specialist}</p>
              <div className="flex gap-2 pt-2 border-t border-[#233446]">
                <button onClick={() => setEditing(s)} className="flex-1 py-2 rounded-xl bg-[#233446] text-slate-200 text-xs font-bold">تعديل</button>
                <button onClick={() => handleDelete(s.id)} className="p-2 rounded-xl bg-red-500/10 text-red-400"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminQuestionsManager() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [newQ, setNewQ] = useState({ text: '', category: 'anxiety', order: 17 });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ text: '', category: 'anxiety' });

  const load = async () => {
    try {
      const res = await apiRequest<{ questions: any[] }>('/admin/questions');
      setQuestions(res.questions || []);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQ.text.trim()) return;
    await apiRequest('/admin/questions', { method: 'POST', body: JSON.stringify(newQ) });
    setNewQ({ text: '', category: 'anxiety', order: questions.length + 2 });
    await load();
  };

  const handleUpdate = async (id: string) => {
    await apiRequest(`/admin/questions/${id}`, { method: 'PUT', body: JSON.stringify(editForm) });
    setEditingId(null);
    await load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('حذف هذا السؤال؟')) return;
    await apiRequest(`/admin/questions/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black text-white" style={{ fontFamily: 'Cairo' }}>إدارة أسئلة الاستبيان الطبي النفسي</h2>
        <p className="text-xs text-slate-400 mt-1">أضف أو عدّل الأسئلة التي تحدد التشخيص الأولي للزائر</p>
      </div>

      <form onSubmit={handleAdd} className="bg-[#16222e] border border-[#233446] rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <input required placeholder="نص السؤال الجديد..." value={newQ.text} onChange={e => setNewQ({ ...newQ, text: e.target.value })} className={`${DARK_INPUT} flex-1`} />
        <select value={newQ.category} onChange={e => setNewQ({ ...newQ, category: e.target.value })} className={`${DARK_INPUT} sm:w-44`}>
          <option value="anxiety">نفسي: قلق</option>
          <option value="depression">نفسي: اكتئاب</option>
          <option value="both">نفسي: مشترك</option>
          <option value="medical">طبي: أعراض جسدية</option>
        </select>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#4A8BB5] text-white text-xs font-bold whitespace-nowrap">
          + إضافة سؤال
        </button>
      </form>

      <div className="space-y-2">
        {questions.map((q, i) => (
          <div key={q.id} className="bg-[#16222e] border border-[#233446] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {editingId === q.id ? (
              <div className="flex-1 flex flex-col sm:flex-row gap-2">
                <input value={editForm.text} onChange={e => setEditForm({ ...editForm, text: e.target.value })} className={`${DARK_INPUT} flex-1`} />
                <select value={editForm.category} onChange={e => setEditForm({ ...editForm, category: e.target.value })} className={`${DARK_INPUT} sm:w-40`}>
                  <option value="anxiety">قلق</option>
                  <option value="depression">اكتئاب</option>
                  <option value="both">مشترك</option>
                  <option value="medical">طبي</option>
                </select>
                <button onClick={() => handleUpdate(q.id)} className="px-4 py-2 rounded-xl bg-[#7FB285] text-white text-xs font-bold">حفظ</button>
                <button onClick={() => setEditingId(null)} className="px-3 py-2 rounded-xl bg-[#233446] text-slate-300 text-xs">إلغاء</button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-500 w-6">{i + 1}.</span>
                  <span className="text-sm text-slate-200 font-semibold">{q.text}</span>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${
                    q.category === 'medical' ? 'bg-[#E8A87C]/15 text-[#E8A87C]' : 'bg-[#4A8BB5]/15 text-[#7FB5D4]'
                  }`}>
                    {q.category === 'medical' ? 'طبي' : q.category === 'depression' ? 'اكتئاب' : q.category === 'anxiety' ? 'قلق' : 'نفسي مشترك'}
                  </span>
                  <button onClick={() => { setEditingId(q.id); setEditForm({ text: q.text, category: q.category }); }}
                    className="p-2 rounded-lg bg-[#233446] text-slate-300 hover:text-white"><Edit3 size={13} /></button>
                  <button onClick={() => handleDelete(q.id)}
                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"><Trash2 size={13} /></button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
