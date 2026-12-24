function GalleryModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('24 Des 2026');
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);

  const CLOUD_NAME = 'jb67fgcm';
  const UPLOAD_PRESET = 'senggreng_pesset';

  const items = Array.isArray(appData?.galeri) ? appData.galeri : [];

  const compressImage = (file, maxWidth = 1000, quality = 0.8) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_error'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => resolve(ev.target.result);
        img.onload = () => {
          try {
            const scale = Math.min(1, maxWidth / (img.width || maxWidth));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round((img.width || maxWidth) * scale));
            canvas.height = Math.max(1, Math.round((img.height || maxWidth) * scale));
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', quality));
          } catch {
            resolve(ev.target.result);
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

  const uploadToCloudinary = async (dataUrl) => {
    const formData = new FormData();
    formData.append('file', dataUrl);
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('folder', 'senggreng_galeri');

    const response = await fetch(
      `https://cloudinary.com{CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData?.error?.message || 'Gagal upload ke Cloudinary');
    }

    const result = await response.json();
    return result.secure_url.replace('/upload/', '/upload/q_auto,f_auto/');
  };

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    try {
      const compressed = await Promise.all(files.map((f) => compressImage(f)));
      const valid = compressed.filter((s) => typeof s === 'string' && s.startsWith('data:image'));
      setPhotos(valid);
      notify?.(valid.length ? `${valid.length} foto siap diunggah` : 'Format foto tidak didukung');
    } catch {
      notify?.('Gagal memproses foto');
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!isAdmin) return notify?.('Login Admin untuk mengunggah');
    if (uploading) return notify?.('Tunggu proses foto selesai');
    if (!photos.length) return notify?.('Pilih minimal 1 foto dulu');

    setUploading(true);
    try {
      notify?.('Mengunggah foto ke Cloudinary...');
      const uploadedUrls = await Promise.all(
        photos.map((photoDataUrl) => uploadToCloudinary(photoDataUrl))
      );

      const newPost = {
        id: `gal-${Date.now()}`,
        title: title.trim() || 'Kegiatan Warga',
        date: date.trim() || '24 Des 2026',
        photos: uploadedUrls,
        image: uploadedUrls[0],
      };

      const current = Array.isArray(appData?.galeri) ? appData.galeri : [];
      const nextList = [newPost, ...current];
      const res = updateAppData?.((prev) => ({
        ...(prev || appData || {}),
        galeri: [newPost, ...(Array.isArray(prev?.galeri) ? prev.galeri : current)],
      }));

      if (res && typeof res.then === 'function') {
        await res;
      } else if (typeof updateAppData === 'function' && (!appData || appData.galeri === current)) {
        updateAppData({ ...(appData || {}), galeri: nextList });
      }

      setTitle('');
      setPhotos([]);
      notify?.('Kegiatan berhasil diunggah');
    } catch (err) {
      notify?.(err?.message ? `Gagal: ${err.message}` : 'Gagal mengunggah foto');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return notify?.('Login Admin untuk menghapus');
    await updateAppData?.((prev) => ({
      ...prev,
      galeri: (Array.isArray(prev?.galeri) ? prev.galeri : []).filter((x) => x.id !== id),
    }));
    notify?.('Foto kegiatan dihapus');
  };

  return (
    <ModuleShell title="Galeri Kegiatan" subtitle="Upload Langsung • Slide 4 Foto" onBack={onBack}>
      {isAdmin && (
        <form onSubmit={handleUpload} className="sg-pill rounded-3xl p-4 space-y-2.5">
          <p className="text-xs font-extrabold text-[#3D4648]">Admin: Upload Foto (Maks. 4 Foto)</p>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul kegiatan"
            className="w-full rounded-2xl bg-white/85 px-3.5 py-2.5 text-xs outline-none"
          />
          <input
            type="text"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-2xl bg-white/85 px-3.5 py-2.5 text-xs text-center font-semibold outline-none"
          />
          <label className="block w-full text-center sg-btn rounded-2xl py-2.5 text-xs font-bold text-[#3D4648] cursor-pointer">
            {uploading ? 'Memproses / Mengunggah...' : photos.length ? `${photos.length} Foto Terpilih` : 'Pilih Foto (1-4)'}
            <input type="file" accept="image/*" multiple onChange={handleFiles} disabled={uploading} className="hidden" />
          </label>
          <button
            type="submit"
            disabled={uploading}
            className="w-full sg-card-sky text-white rounded-2xl py-2.5 text-xs font-extrabold disabled:opacity-60"
          >
            {uploading ? 'Sedang Mengunggah...' : '+ Unggah Kegiatan'}
          </button>
        </form>
      )}

      {items.length === 0 ? (
        <div className="sg-pill rounded-3xl p-6 text-center text-xs text-[#6B7678]">
          Belum ada foto kegiatan.
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((post) => {
            const list = Array.isArray(post.photos) && post.photos.length ? post.photos : [post.image].filter(Boolean);
            return (
              <div key={post.id} className="sg-pill rounded-3xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#2E3638] truncate">{post.title}</p>
                    <p className="text-[10px] text-[#6B7678]">{post.date} • {list.length} foto</p>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDelete(post.id)}
                      className="px-2.5 py-1 rounded-full bg-[#FCE7E7] text-[#C85C5C] text-[10px] font-bold shrink-0"
                    >
                      Hapus
                    </button>
                  )}
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {list.map((src, i) => (
                    <img key={i} src={src} alt={post.title} className="w-28 h-20 object-cover rounded-2xl shrink-0" />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ModuleShell>
  );
}

function PengurusModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({ name: '', role: '', phone: '', photo: '' });
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: '', role: '', phone: '', photo: '' });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1500000) {
      notify('Ukuran foto maksimal 1.5 MB agar aplikasi tetap ringan');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, photo: reader.result }));
      notify('Foto berhasil dimuat');
    };
    reader.readAsDataURL(file);
  };

  return (
    <ModuleShell title="Struktur Pengurus" subtitle="RT 01 / RW 02 Desa Mijen" onBack={onBack}>
      {isAdmin && (
        <form onSubmit={(e) => {
          e.preventDefault();
          if (editingId) {
            updateAppData((p) => ({ ...p, pengurus: p.pengurus.map((item) => (item.id === editingId ? { ...item, ...form } : item)) }));
            resetForm();
            notify('Data pengurus diperbarui');
            return;
          }
          updateAppData((p) => ({ ...p, pengurus: [...p.pengurus, { id: Date.now(), ...form }] }));
          resetForm();
          notify('Pengurus ditambahkan');
        }} className="sg-pill rounded-2xl p-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
            <input required placeholder="Jabatan" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-2 items-center">
            <input required placeholder="No. WA" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
            <label className="sg-btn rounded-xl px-3 py-1.5 text-center text-[11px] font-bold text-[#4E9690] cursor-pointer truncate">
              {form.photo ? 'Ganti Foto' : 'Upload Foto'}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          {form.photo && (
            <div className="flex items-center gap-2 pt-1">
              <img src={form.photo} alt="Preview" className="w-10 h-10 rounded-full object-cover border border-black/10" />
              <button type="button" onClick={() => setForm((prev) => ({ ...prev, photo: '' }))} className="text-[10px] font-bold text-[#C85C5C]">Hapus foto</button>
            </div>
          )}
          <div className="flex gap-2">
            <button type="submit" className="flex-1 sg-card-sky text-white py-2 rounded-full text-xs font-bold">{editingId ? 'Simpan Perubahan' : '+ Simpan Pengurus'}</button>
            {editingId && <button type="button" onClick={resetForm} className="sg-btn px-3.5 py-2 rounded-full text-xs font-bold">Batal</button>}
          </div>
        </form>
      )}
      {appData.pengurus.length === 0 ? <p className="text-xs text-center text-[#6B7678] py-4">Belum ada data pengurus.</p> : appData.pengurus.map((p) => (
        <div key={p.id} className="sg-pill rounded-2xl p-3 flex justify-between items-center gap-2 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            {p.photo ? (
              <img src={p.photo} alt={p.name} className="w-10 h-10 rounded-full object-cover shrink-0 border border-black/5" />
            ) : (
              <div className="w-10 h-10 rounded-full sg-card-sky text-white font-extrabold flex items-center justify-center shrink-0 text-sm">
                {(p.name || '?').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0"><p className="font-extrabold truncate">{p.name}</p><p className="text-[10px] text-[#639AB8] truncate">{p.role}</p></div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <a href={`https://wa.me/${toWaPhone(p.phone)}`} target="_blank" rel="noreferrer" className="sg-btn px-3 py-1.5 rounded-full font-bold text-[#4E9690] flex items-center gap-1"><Phone className="w-3 h-3" /> WA</a>
            {isAdmin && (
              <>
                <button type="button" onClick={() => { setEditingId(p.id); setForm({ name: p.name || '', role: p.role || '', phone: p.phone || '', photo: p.photo || '' }); }} className="sg-btn w-7 h-7 rounded-full flex items-center justify-center text-[#639AB8]" aria-label="Edit pengurus"><Edit3 className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => { updateAppData((prev) => ({ ...prev, pengurus: prev.pengurus.filter((x) => x.id !== p.id) })); if (editingId === p.id) resetForm(); notify('Pengurus dihapus'); }} className="w-7 h-7 rounded-full bg-[#FCE7E7] text-[#C85C5C] flex items-center justify-center" aria-label="Hapus pengurus"><Trash2 className="w-3.5 h-3.5" /></button>
              </>
            )}
          </div>
        </div>
      ))}
    </ModuleShell>
  );
}
function PanicModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [selectedType, setSelectedType] = useState('Kebakaran');
  const types = ['Kebakaran', 'Pencurian', 'Keributan', 'Bencana'];
  return (
    <ModuleShell title="Panic Button" subtitle="Darurat RT 01 / RW 02 Mijen" onBack={onBack}>
      <div className="grid grid-cols-2 gap-2">
        {types.map((t) => (
          <button key={t} type="button" onClick={() => setSelectedType(t)} className={`py-2 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${selectedType === t ? 'bg-[#C85C5C] text-white' : 'sg-btn'}`}><ShieldAlert className="w-3.5 h-3.5" /> {t}</button>
        ))}
      </div>
      {appData.emergencyContacts.map((c) => (
        <div key={c.id} className="sg-pill rounded-2xl p-3 flex justify-between items-center gap-2 text-xs">
          <div className="min-w-0 flex-1">
            <p className="font-extrabold truncate">{c.label}</p>
            {isAdmin ? (
              <input value={c.phone} onChange={(e) => updateAppData((p) => ({ ...p, emergencyContacts: p.emergencyContacts.map((x) => (x.id === c.id ? { ...x, phone: e.target.value } : x)) }))} className="sg-pill rounded-lg px-2 py-0.5 text-[11px] mt-1 w-full outline-none" />
            ) : <p className="text-[10px] text-[#6B7678]">{c.phone || 'Belum diisi'}</p>}
          </div>
          <button type="button" onClick={() => { const p = toWaPhone(c.phone); if (!p) return notify(`Nomor ${c.label} belum diisi`); window.open(`https://wa.me/${p}?text=${encodeURIComponent(`DARURAT *${selectedType}* di Jl. Senggreng RT 01/RW 02 Desa Mijen, Kebonagung, Demak.`)}`, '_blank'); }} className="shrink-0 bg-[#C85C5C] text-white px-3 py-2 rounded-full text-[11px] font-extrabold">Hubungi</button>
        </div>
      ))}
    </ModuleShell>
  );
}
