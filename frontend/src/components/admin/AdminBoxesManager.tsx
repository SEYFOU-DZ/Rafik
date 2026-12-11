'use client';

import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api';
import { Package, Plus, Edit3, Trash2, Upload, FileText, Image as ImageIcon, CheckCircle, X } from 'lucide-react';

const DARK_INPUT = "w-full px-3.5 py-2.5 rounded-xl bg-[#0f1821] border border-[#2a3b4d] text-slate-100 text-sm outline-none focus:border-[#4A8BB5]";

export default function AdminBoxesManager() {
  const [boxes, setBoxes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBox, setEditingBox] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');

  const loadBoxes = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ boxes: any[] }>('/admin/boxes');
      setBoxes(res.boxes || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    loadBoxes();
  }, []);

  const uploadToCloudinary = async (file: File, folder: string) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      const res = await apiRequest<{ url: string }>('/admin/upload', {
        method: 'POST',
        body: formData,
      });
      return res.url;
    } catch (err: any) {
      alert(err.message || 'فشل رفع الملف');
      return '';
    } finally {
      setUploading(false);
    }
  };

  const handleSaveBox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBox) return;
    try {
      if (editingBox._isNew) {
        const { _isNew, ...payload } = editingBox;
        await apiRequest('/admin/boxes', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest(`/admin/boxes/${editingBox.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingBox),
        });
      }
      setMsg('تم حفظ الصندوق بنجاح');
      setEditingBox(null);
      await loadBoxes();
      setTimeout(() => setMsg(''), 3000);
    } catch (err: any) {
      alert(err.message || 'حدث خطأ');
    }
  };

  const handleDeleteBox = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الصندوق؟')) return;
    try {
      await apiRequest(`/admin/boxes/${id}`, { method: 'DELETE' });
      await loadBoxes();
    } catch {}
  };

  const openNewBox = () => {
    setEditingBox({
      _isNew: true,
      name: '',
      nameEn: '',
      price: 3500,
      currency: 'دج',
      description: '',
      shortDesc: '',
      targetSymptoms: [],
      color: '#4A8BB5',
      gradient: 'linear-gradient(135deg, #2D5F7E, #4A8BB5)',
      isActive: true,
      patientContent: { booklets: [], cards: [], worksheets: [] },
      specialistContent: { booklets: [], clinicalScales: [], assessments: [], protocols: [] },
    });
  };

  if (loading) return <div className="py-12 text-center text-slate-400 text-sm">جاري تحميل الصناديق...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white" style={{ fontFamily: 'Cairo' }}>إدارة الصناديق العلاجية</h2>
          <p className="text-xs text-slate-400 mt-1">إضافة وتعديل الصناديق، البطاقات المصورة، الكتب، والمقاييس</p>
        </div>
        <button
          onClick={openNewBox}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4A8BB5] hover:bg-[#3d7ca4] text-white text-xs font-bold transition-colors"
        >
          <Plus size={15} /> إضافة صندوق جديد
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-[#7FB285]/15 border border-[#7FB285]/30 text-[#7FB285] text-xs font-bold flex items-center gap-2">
          <CheckCircle size={15} /> {msg}
        </div>
      )}

      {!editingBox ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {boxes.map((box) => (
            <div key={box.id} className="bg-[#16222e] border border-[#233446] rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#4A8BB5]/15 text-[#7FB5D4]">
                    {box.price} {box.currency}
                  </span>
                  <span className="text-xs text-slate-400">{box.purchasesCount || 0} مبيعة</span>
                </div>
                <h3 className="text-base font-black text-white" style={{ fontFamily: 'Cairo' }}>{box.name}</h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{box.description}</p>
                <div className="flex flex-wrap gap-2 mt-3 text-[11px] text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-[#0f1821] border border-[#233446]">
                    {box.patientContent?.booklets?.length || 0} كتب
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#0f1821] border border-[#233446]">
                    {box.patientContent?.cards?.length || 0} بطاقة
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#0f1821] border border-[#233446]">
                    {box.specialistContent?.clinicalScales?.length || 0} مقاييس
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-[#233446]">
                <button
                  onClick={() => setEditingBox(JSON.parse(JSON.stringify(box)))}
                  className="flex-1 py-2 rounded-xl bg-[#233446] hover:bg-[#2d4257] text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Edit3 size={13} /> تعديل والمحتوى
                </button>
                <button
                  onClick={() => handleDeleteBox(box.id)}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={handleSaveBox} className="bg-[#16222e] border border-[#233446] rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[#233446] pb-4">
            <h3 className="text-lg font-black text-white" style={{ fontFamily: 'Cairo' }}>
              {editingBox._isNew ? 'إضافة صندوق جديد' : `تعديل: ${editingBox.name}`}
            </h3>
            <button type="button" onClick={() => setEditingBox(null)} className="text-slate-400 hover:text-white">
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">اسم الصندوق</label>
              <input required value={editingBox.name} onChange={e => setEditingBox({ ...editingBox, name: e.target.value })} className={DARK_INPUT} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">السعر (دج)</label>
              <input type="number" required value={editingBox.price} onChange={e => setEditingBox({ ...editingBox, price: Number(e.target.value) })} className={DARK_INPUT} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-400 mb-1">الوصف المختصر</label>
              <input value={editingBox.shortDesc} onChange={e => setEditingBox({ ...editingBox, shortDesc: e.target.value })} className={DARK_INPUT} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-400 mb-1">الوصف الكامل</label>
              <textarea rows={3} value={editingBox.description} onChange={e => setEditingBox({ ...editingBox, description: e.target.value })} className={DARK_INPUT} />
            </div>
          </div>

          {/* البطاقات */}
          <div className="space-y-3 pt-4 border-t border-[#233446]">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
                <ImageIcon size={16} className="text-[#E8A87C]" /> بطاقات الزائر ({editingBox.patientContent?.cards?.length || 0})
              </h4>
              <button
                type="button"
                onClick={() => {
                  const cards = [...(editingBox.patientContent?.cards || []), {
                    id: `c-${Date.now()}`, type: 'technique', title: '', subtitle: '', image: '', badge: 'بطاقة مساعدة', content: ''
                  }];
                  setEditingBox({ ...editingBox, patientContent: { ...editingBox.patientContent, cards } });
                }}
                className="px-3 py-1.5 rounded-lg bg-[#E8A87C]/20 text-[#E8A87C] text-xs font-bold"
              >
                + إضافة بطاقة
              </button>
            </div>

            <div className="space-y-3">
              {(editingBox.patientContent?.cards || []).map((card: any, idx: number) => (
                <div key={card.id || idx} className="p-4 rounded-xl bg-[#0f1821] border border-[#233446] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input placeholder="عنوان البطاقة" value={card.title}
                      onChange={e => {
                        const cards = [...editingBox.patientContent.cards];
                        cards[idx].title = e.target.value;
                        setEditingBox({ ...editingBox, patientContent: { ...editingBox.patientContent, cards } });
                      }} className={DARK_INPUT} />
                    <input placeholder="الوصف الفرعي" value={card.subtitle || ''}
                      onChange={e => {
                        const cards = [...editingBox.patientContent.cards];
                        cards[idx].subtitle = e.target.value;
                        setEditingBox({ ...editingBox, patientContent: { ...editingBox.patientContent, cards } });
                      }} className={DARK_INPUT} />
                    <div className="flex items-center gap-2">
                      <label className="flex-1 cursor-pointer flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#233446] hover:bg-[#2c4157] text-xs font-bold text-slate-200">
                        <Upload size={13} /> {card.image ? 'تغيير الصورة' : 'رفع صورة'}
                        <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await uploadToCloudinary(f, 'rafeeq/cards');
                          if (url) {
                            const cards = [...editingBox.patientContent.cards];
                            cards[idx].image = url;
                            setEditingBox({ ...editingBox, patientContent: { ...editingBox.patientContent, cards } });
                          }
                        }} />
                      </label>
                      <button type="button" onClick={() => {
                        const cards = editingBox.patientContent.cards.filter((_: any, i: number) => i !== idx);
                        setEditingBox({ ...editingBox, patientContent: { ...editingBox.patientContent, cards } });
                      }} className="p-2.5 rounded-xl bg-red-500/10 text-red-400">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  {card.image && <p className="text-[10px] text-[#7FB285] truncate" dir="ltr">{card.image}</p>}
                  <textarea rows={2} placeholder="محتوى البطاقة (يظهر عند القلب)" value={card.content}
                    onChange={e => {
                      const cards = [...editingBox.patientContent.cards];
                      cards[idx].content = e.target.value;
                      setEditingBox({ ...editingBox, patientContent: { ...editingBox.patientContent, cards } });
                    }} className={DARK_INPUT} />
                </div>
              ))}
            </div>
          </div>

          {/* الكتب (مشتركة أو للزائر) */}
          <div className="space-y-3 pt-4 border-t border-[#233446]">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
                <FileText size={16} className="text-[#4A8BB5]" /> الكتب والأدلة PDF ({editingBox.patientContent?.booklets?.length || 0})
              </h4>
              <button
                type="button"
                onClick={() => {
                  const booklets = [...(editingBox.patientContent?.booklets || []), {
                    id: `b-${Date.now()}`, title: '', subtitle: '', file: '', pages: 10, type: 'pdf'
                  }];
                  setEditingBox({
                    ...editingBox,
                    patientContent: { ...editingBox.patientContent, booklets },
                    specialistContent: { ...editingBox.specialistContent, booklets },
                  });
                }}
                className="px-3 py-1.5 rounded-lg bg-[#4A8BB5]/20 text-[#7FB5D4] text-xs font-bold"
              >
                + إضافة كتاب PDF
              </button>
            </div>

            {(editingBox.patientContent?.booklets || []).map((book: any, idx: number) => (
              <div key={book.id || idx} className="p-3.5 rounded-xl bg-[#0f1821] border border-[#233446] grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
                <input placeholder="عنوان الكتاب" value={book.title}
                  onChange={e => {
                    const booklets = [...editingBox.patientContent.booklets];
                    booklets[idx].title = e.target.value;
                    setEditingBox({
                      ...editingBox,
                      patientContent: { ...editingBox.patientContent, booklets },
                      specialistContent: { ...editingBox.specialistContent, booklets },
                    });
                  }} className={DARK_INPUT} />
                <input placeholder="وصف مختصر" value={book.subtitle || ''}
                  onChange={e => {
                    const booklets = [...editingBox.patientContent.booklets];
                    booklets[idx].subtitle = e.target.value;
                    setEditingBox({
                      ...editingBox,
                      patientContent: { ...editingBox.patientContent, booklets },
                      specialistContent: { ...editingBox.specialistContent, booklets },
                    });
                  }} className={DARK_INPUT} />
                <input type="number" placeholder="الصفحات" value={book.pages || 1}
                  onChange={e => {
                    const booklets = [...editingBox.patientContent.booklets];
                    booklets[idx].pages = Number(e.target.value);
                    setEditingBox({
                      ...editingBox,
                      patientContent: { ...editingBox.patientContent, booklets },
                      specialistContent: { ...editingBox.specialistContent, booklets },
                    });
                  }} className={DARK_INPUT} />
                <div className="flex items-center gap-2">
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#233446] hover:bg-[#2c4157] text-xs font-bold text-slate-200">
                    <Upload size={13} /> {book.file ? 'تحديث PDF' : 'رفع PDF'}
                    <input type="file" accept="application/pdf" className="hidden" onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadToCloudinary(f, 'rafeeq/books');
                      if (url) {
                        const booklets = [...editingBox.patientContent.booklets];
                        booklets[idx].file = url;
                        setEditingBox({
                          ...editingBox,
                          patientContent: { ...editingBox.patientContent, booklets },
                          specialistContent: { ...editingBox.specialistContent, booklets },
                        });
                      }
                    }} />
                  </label>
                  <button type="button" onClick={() => {
                    const booklets = editingBox.patientContent.booklets.filter((_: any, i: number) => i !== idx);
                    setEditingBox({
                      ...editingBox,
                      patientContent: { ...editingBox.patientContent, booklets },
                      specialistContent: { ...editingBox.specialistContent, booklets },
                    });
                  }} className="p-2.5 rounded-xl bg-red-500/10 text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* المقاييس النفسية للأخصائي */}
          <div className="space-y-3 pt-4 border-t border-[#233446]">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
                <Package size={16} className="text-[#7FB285]" /> المقاييس النفسية للأخصائي ({editingBox.specialistContent?.clinicalScales?.length || 0})
              </h4>
              <button
                type="button"
                onClick={() => {
                  const clinicalScales = [...(editingBox.specialistContent?.clinicalScales || []), {
                    id: `cs-${Date.now()}`, title: '', subtitle: '', file: '', pages: 2, type: 'pdf'
                  }];
                  setEditingBox({ ...editingBox, specialistContent: { ...editingBox.specialistContent, clinicalScales } });
                }}
                className="px-3 py-1.5 rounded-lg bg-[#7FB285]/20 text-[#7FB285] text-xs font-bold"
              >
                + إضافة مقياس
              </button>
            </div>

            {(editingBox.specialistContent?.clinicalScales || []).map((scale: any, idx: number) => (
              <div key={scale.id || idx} className="p-3.5 rounded-xl bg-[#0f1821] border border-[#233446] grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <input placeholder="اسم المقياس" value={scale.title}
                  onChange={e => {
                    const clinicalScales = [...editingBox.specialistContent.clinicalScales];
                    clinicalScales[idx].title = e.target.value;
                    setEditingBox({ ...editingBox, specialistContent: { ...editingBox.specialistContent, clinicalScales } });
                  }} className={DARK_INPUT} />
                <input placeholder="الوصف" value={scale.subtitle || ''}
                  onChange={e => {
                    const clinicalScales = [...editingBox.specialistContent.clinicalScales];
                    clinicalScales[idx].subtitle = e.target.value;
                    setEditingBox({ ...editingBox, specialistContent: { ...editingBox.specialistContent, clinicalScales } });
                  }} className={DARK_INPUT} />
                <div className="flex items-center gap-2">
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#233446] hover:bg-[#2c4157] text-xs font-bold text-slate-200">
                    <Upload size={13} /> {scale.file ? 'تحديث PDF' : 'رفع PDF'}
                    <input type="file" accept="application/pdf" className="hidden" onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadToCloudinary(f, 'rafeeq/measurements');
                      if (url) {
                        const clinicalScales = [...editingBox.specialistContent.clinicalScales];
                        clinicalScales[idx].file = url;
                        setEditingBox({ ...editingBox, specialistContent: { ...editingBox.specialistContent, clinicalScales } });
                      }
                    }} />
                  </label>
                  <button type="button" onClick={() => {
                    const clinicalScales = editingBox.specialistContent.clinicalScales.filter((_: any, i: number) => i !== idx);
                    setEditingBox({ ...editingBox, specialistContent: { ...editingBox.specialistContent, clinicalScales } });
                  }} className="p-2.5 rounded-xl bg-red-500/10 text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-4 border-t border-[#233446]">
            <button type="submit" disabled={uploading} className="px-6 py-3 rounded-xl bg-[#4A8BB5] hover:bg-[#3d7ca4] text-white text-sm font-bold">
              {uploading ? 'جاري رفع الملفات...' : 'حفظ التغييرات'}
            </button>
            <button type="button" onClick={() => setEditingBox(null)} className="px-6 py-3 rounded-xl bg-[#233446] text-slate-300 text-sm font-bold">
              إلغاء
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
