import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { getFirestore, doc, onSnapshot, setDoc } from 'firebase/firestore';
import {
  Users,
  Wallet,
  BookOpen,
  FileText,
  UtensilsCrossed,
  Calendar,
  MessageSquareWarning,
  Package,
  Camera,
  UserCheck,
  AlertTriangle,
  ShieldCheck,
  Home,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  Send,
  Search,
  Settings,
  CheckCircle2,
  Phone,
  Sparkles,
  Lock,
  LogOut,
  X,
  Share2,
  Printer,
  Check,
  Edit3,
  Archive,
  BarChart3,
  Store,
  Image as ImageIcon,
  ShieldAlert,
  Volume2,
} from 'lucide-react';

// ==========================================
// KONFIGURASI FIREBASE (ENV VERCEL)
// ==========================================
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const isFirebaseReady = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
const firebaseApp = isFirebaseReady ? initializeApp(firebaseConfig) : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;

const DOC_COLLECTION = 'apps';
const DOC_ID = 'senggreng_go_v1';
const ALLOWED_ADMIN_EMAILS = ['admin@senggreng.id'];
const WEEKS_IN_MONTH = ['M1', 'M2', 'M3', 'M4'];

const PEMDES_MIJEN_LOGO_URL =
  '/logo-pemdes.PNG';

const SEED_KK_HEADS = [
  'Bpk. Anto',
  'Bpk. Yoga',
  'Bpk. Alhadi',
  'Ibu. Surati',
  'Bpk. Sasmito',
  'Bpk. Baidi',
  'Bpk. Wakhid',
  'Bpk. Suprapto',
  'Bpk. Jasmani',
  'Bpk. Yusman',
  'Bpk. Syakir',
  'Bpk. H. Mukhid',
  'Bpk. Syaeful',
  'Bpk. Abdul Azis',
  'Bpk. Siswoyo',
  "Bpk. Dya'ul",
  'Bpk. Nur Ikhsan',
  'Bpk. Sunoto',
  'Bpk. Swarso',
  'Bpk. Ulinuha',
  'Bpk. Mahfudhon',
  'Bpk. Kapri',
  'Bpk. Ardi',
  'Bpk. Rudi',
  'Bpk. Suyatno',
  'Bpk. Hadiprayitno',
  'Bpk. Farkhan',
  'Bpk. Supriyono',
  'Bpk. Nasirun',
  'Bpk. Kaeroni',
  'Bpk. Edi',
  'Bpk. Ali Murtadho',
  'Bpk. Surohadi',
  'Bpk. Hartono',
  'Bpk. Abdul Mukhid',
  'Bpk. Sarno',
  'Bpk. Joko Susilo',
  'Ibu. Narsih',
  'Bpk. Sapto',
  'Bpk. Sadiman',
  'Bpk. Didik Stiyawan',
  'Bpk. Slamet',
  'Bpk. Warjo',
  'Bpk. Ali Mahmudi',
  'Bpk. Rifai',
  'Ibu. Hj. Lismuati',
  'Bpk. H. Rohadi',
  'Bpk. Sofyan',
  'Bpk. Sulkhan',
  'Bpk. Luki',
  'Bpk. Ridwan',
  'Bpk. Fandi',
  'Bpk. Taslim',
  'Bpk. Rokim',
  'Bpk. Suprapto2',
  'Bpk. Ali Makabul',
  'Bpk. Bagus',
];

const INITIAL_SEED_KK_LIST = SEED_KK_HEADS.map((head, idx) => ({
  id: `seed-kk-${idx + 1}`,
  head,
  kkNumber: '',
  block: 'RT 01 / RW 02',
  members: 1,
  memberNames: [],
  phone: '',
}));

const INITIAL_SEED_JIMPITAN_RECORDS = INITIAL_SEED_KK_LIST.map((kk, idx) => ({
  id: `seed-j-${idx + 1}`,
  kkId: kk.id,
  head: kk.head,
  kkNumber: '',
  block: kk.block,
  phone: '',
  checks: [false, false, false, false],
}));

const compressImageFile = (file, maxWidth = 900, quality = 0.72) =>
  new Promise((resolve, reject) => {
    if (!file) return reject(new Error('File kosong'));
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const FEATURE_ICONS = {
  kk: Users,
  jimpitan: Wallet,
  kas: BookOpen,
  surat: FileText,
  mfood: UtensilsCrossed,
  ronda: Calendar,
  aduan: MessageSquareWarning,
  assets: Package,
  gallery: Camera,
  pengurus: UserCheck,
  panic: AlertTriangle,
  privasi: ShieldCheck,
};

const idr = (num) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(Number(num || 0));

const toWaPhone = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
};

// ==========================================
// DATA AWAL (DIKOSONGKAN SESUAI INSTRUKSI)
// ==========================================
const INITIAL_STORES = []; // Kosong — diisi Admin sendiri

const INITIAL_DATA = {
  kkTarget: 100,
  kkList: INITIAL_SEED_KK_LIST,
  jimpitanMonth: new Date().toISOString().slice(0, 7),
  jimpitanNominal: 5000,
  jimpitanRecords: INITIAL_SEED_JIMPITAN_RECORDS,
  kasCorrection: 0,
  kasCorrectionNote: '',
  kasTransactions: [], // Kosong (Saldo Rp0) — diisi Admin sendiri
  suratList: [],
  aduanList: [],
  rondaPublished: false,
  rondaSchedule: [],
  assets: [], // Kosong — diisi Admin sendiri
  assetLoans: [],
  gallery: [],
  pengurus: [],
  emergencyContacts: [
    { id: 'ec-1', label: 'Ketua RT', phone: '' },
    { id: 'ec-2', label: 'Pemadam Kebakaran', phone: '113' },
    { id: 'ec-3', label: 'Puskesmas Kebonagung', phone: '0291690118' },
    { id: 'ec-4', label: 'Polsek Kebonagung', phone: '0291690110' },
  ],
  panicLogs: [],
};

// ==========================================
// GAYA SOFT PASTEL 3D / GELOMBANG ORGANIK
// ==========================================
const softStyles = `
  @keyframes logoWave {
    0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
    25% { transform: translateY(-7px) rotate(-1.5deg) scale(1.02); }
    50% { transform: translateY(2px) rotate(0deg) scale(0.99); }
    75% { transform: translateY(-5px) rotate(1.5deg) scale(1.015); }
  }
  .splash-logo-wave {
    animation: logoWave 3s ease-in-out infinite;
    will-change: transform;
  }
  .sg-bg {
    background: linear-gradient(155deg, #F4ECE4 0%, #E7EEEB 46%, #BDD0CE 100%);
  }
  .sg-card {
    background: rgba(252, 250, 247, 0.94);
    box-shadow: 10px 12px 26px rgba(112, 134, 132, 0.18), -7px -7px 18px rgba(255, 255, 255, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.85);
  }
  .sg-card-sky {
    background: linear-gradient(145deg, #9AC5DE 0%, #639AB8 100%);
    box-shadow: 8px 10px 22px rgba(99, 154, 184, 0.34), -4px -4px 12px rgba(255, 255, 255, 0.5);
  }
  .sg-card-mint {
    background: linear-gradient(145deg, #B5E0D6 0%, #73B8B2 100%);
    box-shadow: 8px 10px 20px rgba(115, 184, 178, 0.28), -5px -5px 14px rgba(255, 255, 255, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.65);
  }
  .sg-card-peach {
    background: linear-gradient(145deg, #F9EAE0 0%, #EED0BA 100%);
    box-shadow: 8px 10px 20px rgba(196, 162, 138, 0.24), -5px -5px 14px rgba(255, 255, 255, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.72);
  }
  .sg-pill {
    background: #FBF9F6;
    box-shadow: inset 2px 2px 5px rgba(170, 182, 180, 0.22), inset -2px -2px 5px rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(220, 228, 226, 0.8);
  }
  .sg-btn {
    background: linear-gradient(145deg, #FFFFFF 0%, #EEF3F1 100%);
    box-shadow: 5px 5px 12px rgba(140, 158, 156, 0.22), -4px -4px 10px rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.85);
    transition: transform 0.14s ease;
  }
  .sg-btn:active {
    transform: scale(0.96);
  }
  .scroll-x-smooth {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .scroll-x-smooth::-webkit-scrollbar { display: none; }
  input, select, textarea { font-size: 16px !important; }
  @media print {
    .no-print { display: none !important; }
    body { background: #fff !important; }
  }
`;

// ==========================================
// ERROR BOUNDARY
// ==========================================
class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Terjadi kesalahan tampilan.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen sg-bg flex items-center justify-center p-6">
          <div className="sg-card rounded-3xl p-6 max-w-sm text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-[#C85C5C] mx-auto" />
            <h2 className="text-base font-extrabold text-[#3D4648]">Pemulihan Aplikasi</h2>
            <p className="text-xs text-[#6B7678]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="sg-card-sky text-white px-4 py-2 rounded-full text-xs font-bold"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SenggrengGoApp />
    </AppErrorBoundary>
  );
}

// ==========================================
// KOMPONEN UTAMA SENGGRENG GO
// ==========================================
function SenggrengGoApp() {
  const [showSplash, setShowSplash] = useState(true);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [toast, setToast] = useState('');
  const [syncStatus, setSyncStatus] = useState(isFirebaseReady ? 'Sinkron...' : 'Lokal');
  const audioRef = useRef(null);

  // Modal Auth Admin (tanpa prefill kredensial)
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // State Utama (kosong di awal sesuai instruksi)
  const [stores, setStores] = useState(INITIAL_STORES);
  const [appData, setAppData] = useState(INITIAL_DATA);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  // Putar audio welcome.mp3 dengan fallback aman
  const playWelcomeAudio = () => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio('/welcome.mp3');
      }
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } catch {
      // Abaikan jika browser memblokir autoplay
    }
  };

  // Splash Screen 5 detik
  useEffect(() => {
    playWelcomeAudio();
    const start = Date.now();
    const duration = 5000;
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        setShowSplash(false);
      }
    }, 60);
    return () => clearInterval(timer);
  }, []);

  const isEmailAllowed = (email) => {
    if (!email) return false;
    return ALLOWED_ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(email.toLowerCase());
  };

  // Pantau sesi Firebase Auth
  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user && isEmailAllowed(user.email)) {
        setAdminUser(user);
        setIsAdmin(true);
      } else {
        setAdminUser(null);
        setIsAdmin(false);
      }
    });
    return () => unsub();
  }, []);

  // Realtime listener Firebase Firestore
  useEffect(() => {
    if (!db) {
      setSyncStatus('Lokal');
      return;
    }
    const ref = doc(db, DOC_COLLECTION, DOC_ID);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const payload = snap.data();
          if (Array.isArray(payload?.stores)) setStores(payload.stores);
          if (payload?.appData && typeof payload.appData === 'object') {
            setAppData((prev) => ({ ...prev, ...payload.appData }));
          }
        }
        setSyncStatus('Realtime');
      },
      (err) => {
        console.warn('Firestore listener error:', err?.message);
        setSyncStatus('Lokal');
      }
    );
    return () => unsub();
  }, []);

  const persistToFirestore = async (nextStores, nextAppData) => {
    if (!db) return;
    try {
      setSyncStatus('Menyimpan...');
      await setDoc(
        doc(db, DOC_COLLECTION, DOC_ID),
        {
          stores: nextStores,
          appData: nextAppData,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setSyncStatus('Realtime');
    } catch (err) {
      console.warn('Firestore write error:', err?.message);
      setSyncStatus('Lokal');
      notify('Gagal menyimpan ke Firebase');
    }
  };

  const updateStores = (updater) => {
    setStores((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistToFirestore(next, appData);
      return next;
    });
  };

  const updateAppData = (updater) => {
    setAppData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistToFirestore(stores, next);
      return next;
    });
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanEmail || !authPassword) {
      setAuthError('Email dan kata sandi wajib diisi.');
      return;
    }
    if (!isEmailAllowed(cleanEmail)) {
      setAuthError('Email ini tidak terdaftar sebagai Admin/Pengurus.');
      return;
    }
    if (!auth) {
      setAuthError('Firebase belum dikonfigurasi di Environment Variables Vercel.');
      return;
    }
    try {
      setAuthLoading(true);
      const res = await signInWithEmailAndPassword(auth, cleanEmail, authPassword);
      setAdminUser(res.user);
      setIsAdmin(true);
      setShowAuthModal(false);
      setAuthEmail('');
      setAuthPassword('');
      notify(`Login berhasil: ${res.user.email}`);
    } catch {
      setAuthError('Login gagal. Periksa email & kata sandi.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    if (auth) await signOut(auth);
    setAdminUser(null);
    setIsAdmin(false);
    notify('Keluar dari mode Admin');
  };

  const kkCount = appData.kkList.length;
  const totalMembers = useMemo(
    () => appData.kkList.reduce((sum, kk) => sum + Number(kk.members || 0), 0),
    [appData.kkList]
  );

  const kasTotal = useMemo(() => {
    const trxSum = appData.kasTransactions.reduce(
      (sum, t) => sum + (t.type === 'in' ? Number(t.amount || 0) : -Number(t.amount || 0)),
      0
    );
    return trxSum;
  }, [appData.kasTransactions]);

  const jimpitanChecklistCount = useMemo(
    () => appData.jimpitanRecords.reduce((sum, r) => sum + (r.checks || []).filter(Boolean).length, 0),
    [appData.jimpitanRecords]
  );
  const jimpitanTotal = jimpitanChecklistCount * Number(appData.jimpitanNominal || 0);
  const pendingSuratCount = appData.suratList.filter((s) => s.status !== 'Disetujui').length;
  const activeAduanCount = appData.aduanList.filter((a) => a.status !== 'Selesai').length;
  const todayRonda = appData.rondaSchedule[0];

  const tiles = [
    { id: 'kk', title: 'Data KK', stat: `${kkCount}/${appData.kkTarget}`, tone: 'sky' },
    { id: 'jimpitan', title: 'Jimpitan', stat: idr(jimpitanTotal), tone: 'mint' },
    { id: 'kas', title: 'Buku Kas', stat: 'Kas RT', tone: 'sky' },
    { id: 'surat', title: 'E-Surat', stat: `${pendingSuratCount} Tunggu`, tone: 'peach' },
    { id: 'mfood', title: 'Mega Food', stat: `${stores.length} Gerai`, tone: 'peach' },
    { id: 'ronda', title: 'Jaga Warga', stat: todayRonda?.regu || 'Kosong', tone: 'mint' },
    { id: 'aduan', title: 'Aduan', stat: `${activeAduanCount} Aktif`, tone: 'peach' },
    { id: 'assets', title: 'Aset RT', stat: `${appData.assets.length} Jenis`, tone: 'sky' },
    { id: 'gallery', title: 'Galeri', stat: `${appData.gallery.length} Foto`, tone: 'mint' },
    { id: 'pengurus', title: 'Pengurus', stat: `${appData.pengurus.length} Staf`, tone: 'peach' },
    { id: 'panic', title: 'Panic', stat: 'Darurat', tone: 'rose' },
    { id: 'privasi', title: 'Privasi', stat: 'Kebijakan', tone: 'sky' },
  ];

  // ==========================================
  // SPLASH SCREEN ("Sugeng Rawuh di SENGGRENG GO")
  // ==========================================
  if (showSplash) {
    return (
      <div
        onClick={playWelcomeAudio}
        className="min-h-screen sg-bg flex flex-col items-center justify-center px-5 py-10 relative overflow-hidden cursor-pointer select-none"
      >
        <style>{softStyles}</style>
        <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#9AC5DE]/40 blur-3xl" />
        <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#C8D69B]/40 blur-3xl" />

        <div className="sg-card rounded-[2.5rem] px-7 py-8 w-full max-w-[340px] flex flex-col items-center text-center relative z-10">
          <div className="w-20 h-20 rounded-full sg-card-mint flex items-center justify-center mb-5 splash-logo-wave shrink-0">
            <Sparkles className="w-9 h-9 text-white" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#639AB8]">
            Sugeng Rawuh di
          </p>
          <h1 className="text-2xl font-extrabold text-[#3D4648] tracking-tight mt-1 leading-tight">
            SENGGRENG GO
          </h1>
          <p className="text-xs text-[#6B7678] mt-1.5 mb-6 leading-relaxed">
            Jl. Senggreng RT 01 / RW 02 • Desa Mijen
          </p>
          <div className="w-full h-3 rounded-full sg-pill overflow-hidden p-0.5">
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #9AC5DE 0%, #73B8B2 55%, #C8D69B 100%)',
              }}
            />
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#639AB8] mt-3">
            <Volume2 className="w-3.5 h-3.5 shrink-0" />
            <span>Memuat... {progress}%</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen sg-bg text-[#3D4648] pb-28 w-full max-w-full overflow-x-hidden font-sans antialiased">
      <style>{softStyles}</style>

      {toast && (
        <div className="no-print fixed top-4 left-1/2 -translate-x-1/2 z-50 sg-card-sky text-white px-4 py-2.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-2 max-w-[90%]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* HEADER */}
      <header className="no-print sticky top-0 z-30 bg-[#F4ECE4]/85 backdrop-blur-md px-4 pt-3.5 pb-3 border-b border-white/60">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-[#6B7678] truncate">
              {isAdmin ? `Admin • ${adminUser?.email || 'Pengurus'}` : 'Jl. Senggreng RT 01 / RW 02 Mijen'}
            </p>
            <h1 className="text-lg font-extrabold text-[#3D4648] truncate leading-tight">
              SENGGRENG GO
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isAdmin) handleAdminLogout();
              else {
                setAuthError('');
                setShowAuthModal(true);
              }
            }}
            className={`shrink-0 px-3.5 py-2 rounded-full text-[11px] font-bold flex items-center gap-1.5 ${
              isAdmin ? 'sg-card-sky text-white' : 'sg-btn text-[#3D4648]'
            }`}
          >
            {isAdmin ? <LogOut className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-[#639AB8]" />}
            {isAdmin ? 'Keluar' : 'Admin'}
          </button>
        </div>
      </header>

      {/* MODAL LOGIN ADMIN (KREDENSIAL DISEMBUNYIKAN) */}
      {showAuthModal && (
        <div className="no-print fixed inset-0 z-50 bg-[#3D4648]/40 flex items-center justify-center p-4">
          <div className="sg-card rounded-[2rem] p-5 w-full max-w-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#639AB8]" />
                <h2 className="text-sm font-extrabold">Login Admin & Pengurus</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="sg-btn w-8 h-8 rounded-full flex items-center justify-center"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdminLogin} className="space-y-3" autoComplete="off">
              <input
                type="email"
                required
                placeholder="Email pengurus"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="sg-pill rounded-2xl px-3.5 py-2.5 w-full outline-none"
              />
              <input
                type="password"
                required
                placeholder="Kata sandi"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="sg-pill rounded-2xl px-3.5 py-2.5 w-full outline-none"
              />
              {authError && (
                <p className="text-[11px] font-bold text-[#C85C5C] bg-[#FCE7E7] rounded-xl px-3 py-2">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full sg-card-sky text-white py-2.5 rounded-full text-xs font-extrabold disabled:opacity-60"
              >
                {authLoading ? 'Memverifikasi...' : 'Masuk Mode Admin'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* KONTEN UTAMA */}
      <main className="px-4 pt-3.5 max-w-md mx-auto space-y-4">
        {activeTab === 'home' && (
          <>
            <div className="sg-card rounded-[2rem] p-5 relative overflow-hidden">
              <div
                className="pointer-events-none absolute -bottom-10 -right-8 w-40 h-32 rounded-tl-[3.5rem] opacity-80"
                style={{ background: 'linear-gradient(135deg, #9AC5DE 0%, #73B8B2 100%)' }}
              />
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EBF3F1] text-[#639AB8] text-[10px] font-bold mb-2">
                    RT 01 / RW 02 • {syncStatus}
                  </span>
                  <h2 className="text-2xl font-extrabold text-[#3D4648] tracking-tight">{idr(kasTotal)}</h2>
                  <p className="text-[11px] text-[#6B7678] mt-0.5">
                    Saldo Buku Kas • {totalMembers} Jiwa
                  </p>
                </div>
                <div className="w-16 h-16 rounded-full sg-card-peach flex flex-col items-center justify-center shrink-0">
                  <span className="text-base font-extrabold text-[#3D4648] leading-none">{kkCount}</span>
                  <span className="text-[9px] font-bold text-[#6B7678] mt-0.5">KK</span>
                </div>
              </div>
            </div>

            {appData.rondaPublished && todayRonda && (
              <div className="sg-card rounded-[1.75rem] p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase text-[#639AB8]">
                    Jaga Warga Terbit • {todayRonda.day} ({todayRonda.regu})
                  </p>
                  <p className="text-xs font-extrabold truncate mt-0.5">{todayRonda.members.join(', ')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('ronda')}
                  className="sg-btn px-3.5 py-1.5 rounded-full text-[10px] font-bold text-[#639AB8] shrink-0"
                >
                  Jadwal
                </button>
              </div>
            )}

      {/* Slider Galeri Kegiatan (Realtime dari appData.galeri) */}
      <div className="space-y-1.5 my-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B7678]">
            Galeri Kegiatan
          </span>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('galeri')}
                className="text-[10px] font-extrabold text-[#4E9690]"
              >
                + Upload
              </button>
            )}
            <span className="text-[10px] font-bold text-[#639AB8]">
              Geser →
            </span>
          </div>
        </div>

        {Array.isArray(appData?.galeri) && appData.galeri.length > 0 ? (
          <div className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory pb-1 no-scrollbar">
            {appData.galeri.map((item, idx) => {
              const cover = Array.isArray(item?.photos) && item.photos.length ? item.photos[0] : item?.image;
              const count = Array.isArray(item?.photos) ? item.photos.length : 1;
              return (
                <button
                  key={item?.id ?? idx}
                  type="button"
                  onClick={() => {
  const photos = Array.isArray(item?.photos) && item.photos.length ? item.photos : [item?.image].filter(Boolean);
  if (!photos.length) {
    try { setActiveTab('galeri'); } catch {}
    return;
  }
  const old = document.getElementById('sg-gallery-modal');
  if (old) old.remove();
  let idx = 0;
  const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const caption = item?.caption || item?.description || item?.desc || item?.note || '';

  const wrap = document.createElement('div');
  wrap.id = 'sg-gallery-modal';
  wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,28,.62);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;padding:16px;';

  const render = () => {
    const total = photos.length;
    wrap.innerHTML = `
      <div style="width:100%;max-width:420px;background:#ffffff;border-radius:24px;padding:16px;box-shadow:0 24px 60px rgba(0,0,0,.32);font-family:inherit;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px;">
          <div style="min-width:0;">
            <div style="font-size:15px;font-weight:800;color:#273135;line-height:1.25;">${esc(item?.title || 'Kegiatan Warga')}</div>
            <div style="font-size:12px;color:#6b7678;margin-top:2px;">${esc(item?.date || '')}</div>
          </div>
          <button id="sg-m-close" type="button" style="shrink:0;border:1px solid #d7e0e5;background:#fff;color:#273135;border-radius:12px;padding:6px 14px;font-size:12px;font-weight:700;cursor:pointer;">Tutup</button>
        </div>

        <div style="border-radius:16px;overflow:hidden;background:#eef2f4;">
          <img src="${esc(photos[idx])}" alt="${esc(item?.title || 'Foto kegiatan')}" style="width:100%;max-height:52vh;object-fit:cover;display:block;" />
        </div>

        ${caption ? `<div style="margin-top:10px;font-size:12.5px;line-height:1.45;color:#475256;">${esc(caption)}</div>` : ''}

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;">
          <button id="sg-m-prev" type="button" ${total <= 1 ? 'disabled' : ''} style="border:1px solid #d7e0e5;background:#fff;color:#273135;border-radius:12px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;opacity:${total <= 1 ? '.45' : '1'};">← Prev</button>
          <span style="font-size:12px;font-weight:700;color:#6b7678;">${idx + 1} / ${total}</span>
          <button id="sg-m-next" type="button" ${total <= 1 ? 'disabled' : ''} style="border:1px solid #d7e0e5;background:#fff;color:#273135;border-radius:12px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;opacity:${total <= 1 ? '.45' : '1'};">Next →</button>
        </div>
      </div>
    `;
    wrap.querySelector('#sg-m-close')?.addEventListener('click', () => wrap.remove());
    wrap.querySelector('#sg-m-prev')?.addEventListener('click', (e) => {
      e.stopPropagation();
      idx = (idx - 1 + total) % total;
      render();
    });
    wrap.querySelector('#sg-m-next')?.addEventListener('click', (e) => {
      e.stopPropagation();
      idx = (idx + 1) % total;
      render();
    });
  };

  wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.remove(); });
  render();
  document.body.appendChild(wrap);
}}
                  className="snap-start shrink-0 w-[82%] sm:w-[75%] relative h-32 rounded-3xl overflow-hidden sg-pill text-left"
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={item?.title || 'Kegiatan RT'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#DCE4E9] flex items-center justify-center text-[10px] text-[#6B7678]">
                      Foto tidak tersedia
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  {count > 1 && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/55 text-white text-[9px] font-bold">
                      1/{count}
                    </span>
                  )}
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <p className="text-[11px] font-extrabold leading-tight truncate">
                      {item?.title || 'Kegiatan Warga'}
                    </p>
                    <p className="text-[9.5px] text-white/80 truncate">
                      {item?.date || ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="sg-pill rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-[10.5px]">
            <span className="text-[#6B7678] font-medium">
              Belum ada foto kegiatan
            </span>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('galeri')}
                className="text-[#4E9690] font-extrabold shrink-0"
              >
                + Tambah Foto
              </button>
            )}
          </div>
        )}
      </div>

<div>
  <div className="flex items-center justify-between mb-2.5 px-1">
    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B7678]">
      Layanan Warga
    </h3>
    <span className="text-[10px] font-bold text-[#639AB8]">12 Modul</span>
  </div>
  <div className="grid grid-cols-4 gap-1.5">
    {tiles.map((t) => {
      const Icon = FEATURE_ICONS[t.id] || Home;
      const iconBg =
        t.tone === 'sky'
          ? 'bg-[#E5F0F6] text-[#639AB8]'
          : t.tone === 'mint'
          ? 'bg-[#E4F4F1] text-[#4E9690]'
          : t.tone === 'rose'
          ? 'bg-[#FCE7E7] text-[#C85C5C]'
          : 'bg-[#F9EAE0] text-[#B57B5A]';
      return (
        <button
          key={t.id}
          type="button"
          onClick={() => setActiveTab(t.id)}
          className="sg-card rounded-2xl px-1.5 py-2 flex flex-col items-center justify-center text-center min-w-0 overflow-hidden active:scale-95 transition"
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mb-1.5 ${iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-bold text-[#639AB8] w-full truncate">{t.stat}</span>
          <span className="text-[11px] font-extrabold text-[#3D4648] w-full truncate mt-0.5">{t.title}</span>
        </button>
      );
    })}
  </div>
</div>
</>
)}

        {activeTab === 'kk' && (
          <KkModule appData={appData} updateAppData={updateAppData} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'jimpitan' && (
          <JimpitanModule appData={appData} updateAppData={updateAppData} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'kas' && (
          <KasModule appData={appData} updateAppData={updateAppData} kasTotal={kasTotal} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'surat' && (
          <SuratModule appData={appData} updateAppData={updateAppData} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'mfood' && (
          <MegaFoodModule stores={stores} updateStores={updateStores} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'ronda' && (
          <RondaModule appData={appData} updateAppData={updateAppData} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'aduan' && (
          <AduanModule appData={appData} updateAppData={updateAppData} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'assets' && (
          <AssetsModule appData={appData} updateAppData={updateAppData} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'gallery' && (
          <GalleryModule appData={appData} updateAppData={updateAppData} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'pengurus' && (
          <PengurusModule appData={appData} updateAppData={updateAppData} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'panic' && (
          <PanicModule appData={appData} updateAppData={updateAppData} isAdmin={isAdmin} notify={notify} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'privasi' && (
          <ModuleShell title="Kebijakan Privasi" subtitle="SENGGRENG GO • RT 01 / RW 02 Mijen" onBack={() => setActiveTab('home')}>
            <div className="space-y-2.5 text-xs text-[#546062] leading-relaxed">
              <p className="font-extrabold text-[#3D4648]">
                Jl. Senggreng, RT 01 / RW 02, Desa Mijen, Kec. Kebonagung, Kab. Demak
              </p>
              <p>1. Data KK, Jimpitan, Buku Kas, E-Surat, dan Aduan digunakan khusus untuk administrasi lingkungan warga.</p>
              <p>2. Akses ubah data Admin dilindungi Firebase Authentication; kredensial tidak ditampilkan ke publik.</p>
              <p>3. Pemesanan Mega Food & panggilan Panic Button diteruskan langsung ke nomor WhatsApp/kontak resmi terkait.</p>
            </div>
          </ModuleShell>
        )}
      </main>

      {/* BOTTOM NAV */}
      <nav
        className="no-print fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm sg-card rounded-full px-2.5 py-2 flex items-center justify-around z-40"
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      >
        {[
          { id: 'home', label: 'Beranda', icon: Home },
          { id: 'mfood', label: 'Mega Food', icon: ShoppingBag },
          { id: 'kas', label: 'Kas RT', icon: BookOpen },
          { id: 'pengurus', label: 'Pengurus', icon: UserCheck },
        ].map((nav) => {
          const Icon = nav.icon;
          const active = activeTab === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveTab(nav.id)}
              className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-full transition ${
                active ? 'sg-card-sky text-white' : 'text-[#6B7678]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-bold mt-0.5">{nav.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function ModuleShell({ title, subtitle, onBack, children }) {
  return (
    <div className="space-y-3.5 w-full max-w-full overflow-x-hidden">
      <div className="no-print flex items-center gap-3">
        <button type="button" onClick={onBack} className="sg-btn w-10 h-10 rounded-full flex items-center justify-center shrink-0">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold truncate">{title}</h2>
          <p className="text-[11px] text-[#6B7678] truncate">{subtitle}</p>
        </div>
      </div>
      <div className="sg-card rounded-[1.75rem] p-4 space-y-3">{children}</div>
    </div>
  );
}

function KkModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({
    head: '',
    kkNumber: '',
    block: '',
    members: 3,
    memberNamesText: '',
    phone: '',
  });
  const [editingId, setEditingId] = useState(null);

  const filtered = appData.kkList.filter(
    (k) =>
      String(k.head || '').toLowerCase().includes(query.toLowerCase()) ||
      String(k.block || '').toLowerCase().includes(query.toLowerCase()) ||
      String(k.kkNumber || '').toLowerCase().includes(query.toLowerCase())
  );
  const totalJiwa = appData.kkList.reduce((s, k) => s + Number(k.members || 0), 0);

  const parseMemberNames = (raw) =>
    String(raw || '')
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      head: '',
      kkNumber: '',
      block: '',
      members: 3,
      memberNamesText: '',
      phone: '',
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const cleanHead = form.head.trim();
    const cleanKkNumber = form.kkNumber.trim();
    const cleanBlock = form.block.trim() || 'RT 01 / RW 02';
    const memberNames = parseMemberNames(form.memberNamesText);
    const cleanMembers = Math.max(1, Number(form.members || memberNames.length || 1));
    const cleanPhone = form.phone.trim();

    if (!cleanHead) return notify('Nama Kepala Keluarga wajib diisi');
    if (!cleanKkNumber) return notify('No. KK wajib diisi');

    if (editingId) {
      updateAppData((prev) => ({
        ...prev,
        kkList: prev.kkList.map((k) =>
          k.id === editingId
            ? {
                ...k,
                head: cleanHead,
                kkNumber: cleanKkNumber,
                block: cleanBlock,
                members: cleanMembers,
                memberNames,
                phone: cleanPhone,
              }
            : k
        ),
        jimpitanRecords: prev.jimpitanRecords.map((r) =>
          r.kkId === editingId || r.id === `j-${editingId}`
            ? {
                ...r,
                head: cleanHead,
                kkNumber: cleanKkNumber,
                block: cleanBlock,
                phone: cleanPhone,
              }
            : r
        ),
      }));
      resetForm();
      notify('Data KK & sinkronisasi jimpitan diperbarui');
    } else {
      const kkId = `kk-${Date.now()}`;
      const newKk = {
        id: kkId,
        head: cleanHead,
        kkNumber: cleanKkNumber,
        block: cleanBlock,
        members: cleanMembers,
        memberNames,
        phone: cleanPhone,
      };
      updateAppData((prev) => ({
        ...prev,
        kkList: [...prev.kkList, newKk],
        jimpitanRecords: [
          ...prev.jimpitanRecords,
          {
            id: `j-${Date.now()}`,
            kkId,
            head: newKk.head,
            kkNumber: newKk.kkNumber,
            block: newKk.block,
            phone: newKk.phone,
            checks: [false, false, false, false],
          },
        ],
      }));
      resetForm();
      notify('KK baru ditambahkan & tersinkron ke Jimpitan');
    }
  };

  const handleDelete = (kk) => {
    if (!isAdmin) return;
    updateAppData((prev) => ({
      ...prev,
      kkList: prev.kkList.filter((x) => x.id !== kk.id),
      jimpitanRecords: prev.jimpitanRecords.filter(
        (r) =>
          r.kkId !== kk.id &&
          r.id !== `j-${kk.id}` &&
          !(r.head === kk.head && r.block === kk.block)
      ),
    }));
    if (editingId === kk.id) resetForm();
    notify('Data KK dihapus');
  };

  return (
    <ModuleShell title="Data KK" subtitle={`${appData.kkList.length}/${appData.kkTarget} KK • ${totalJiwa} Jiwa`} onBack={onBack}>
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[#6B7678] absolute left-3.5 top-3" />
        <input
          placeholder="Cari nama, no. KK, atau blok..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="sg-pill rounded-2xl pl-9 pr-3 py-2 w-full outline-none"
        />
      </div>

      {isAdmin && (
        <form onSubmit={handleSave} className="sg-pill rounded-2xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span>Target KK: {appData.kkTarget}</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => updateAppData((p) => ({ ...p, kkTarget: Math.max(1, p.kkTarget - 5) }))}
                className="sg-btn px-2 py-0.5 rounded-full"
              >
                -5
              </button>
              <button
                type="button"
                onClick={() => updateAppData((p) => ({ ...p, kkTarget: p.kkTarget + 5 }))}
                className="sg-btn px-2 py-0.5 rounded-full"
              >
                +5
              </button>
            </div>
          </div>

          <input
            required
            placeholder="Nama Kepala Keluarga"
            value={form.head}
            onChange={(e) => setForm({ ...form, head: e.target.value })}
            className="sg-pill rounded-xl px-3 py-2 w-full outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              required
              inputMode="numeric"
              placeholder="No. KK (16 digit)"
              value={form.kkNumber}
              onChange={(e) => setForm({ ...form, kkNumber: e.target.value })}
              className="sg-pill rounded-xl px-3 py-2 w-full outline-none"
            />
            <input
              placeholder="Blok / No. Rumah (opsional)"
              value={form.block}
              onChange={(e) => setForm({ ...form, block: e.target.value })}
              className="sg-pill rounded-xl px-3 py-2 w-full outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              inputMode="tel"
              placeholder="No. WA (sinkron Jimpitan)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="sg-pill rounded-xl px-3 py-2 w-full outline-none"
            />
            <input
              type="number"
              min={1}
              required
              placeholder="Jumlah Anggota KK"
              value={form.members}
              onChange={(e) => setForm({ ...form, members: e.target.value })}
              className="sg-pill rounded-xl px-3 py-2 w-full outline-none"
            />
          </div>

          <textarea
            rows={2}
            placeholder="Daftar Anggota KK (pisahkan koma, opsional)"
            value={form.memberNamesText}
            onChange={(e) => setForm({ ...form, memberNamesText: e.target.value })}
            className="sg-pill rounded-xl px-3 py-2 w-full outline-none resize-none"
          />

          <div className="flex gap-2">
            <button type="submit" className="flex-1 sg-card-sky text-white py-2 rounded-full text-xs font-bold">
              {editingId ? 'Simpan Perubahan KK' : '+ Tambah KK'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="sg-btn px-3.5 py-2 rounded-full text-xs font-bold text-[#6B7678]">
                Batal
              </button>
            )}
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <p className="text-xs text-center text-[#6B7678] py-4">Data KK masih kosong. Silakan diisi oleh Admin.</p>
      ) : (
        <div className="space-y-2">
          {filtered.map((kk) => (
            <div key={kk.id} className="sg-pill rounded-2xl p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-extrabold truncate">{kk.head}</p>
                <p className="text-[10px] text-[#6B7678] truncate">
                  No. KK: {kk.kkNumber || '-'} • {kk.block || 'RT 01/RW 02'} • {kk.members} Jiwa
                </p>
                {kk.phone && <p className="text-[10px] text-[#4E9690] font-semibold truncate">WA Jimpitan: {kk.phone}</p>}
                {Array.isArray(kk.memberNames) && kk.memberNames.length > 0 && (
                  <p className="text-[10px] text-[#6B7678] truncate">Anggota: {kk.memberNames.join(', ')}</p>
                )}
              </div>
              {isAdmin && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateAppData((p) => ({
                        ...p,
                        kkList: p.kkList.map((x) => (x.id === kk.id ? { ...x, members: Math.max(1, x.members - 1) } : x)),
                      }))
                    }
                    className="sg-btn w-7 h-7 rounded-full flex items-center justify-center"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateAppData((p) => ({
                        ...p,
                        kkList: p.kkList.map((x) => (x.id === kk.id ? { ...x, members: x.members + 1 } : x)),
                      }))
                    }
                    className="sg-card-sky text-white w-7 h-7 rounded-full flex items-center justify-center"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(kk.id);
                      setForm({
                        head: kk.head || '',
                        kkNumber: kk.kkNumber || '',
                        block: kk.block || '',
                        members: kk.members || 1,
                        memberNamesText: Array.isArray(kk.memberNames) ? kk.memberNames.join(', ') : '',
                        phone: kk.phone || '',
                      });
                    }}
                    className="sg-btn w-7 h-7 rounded-full flex items-center justify-center text-[#639AB8]"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(kk)}
                    className="w-7 h-7 rounded-full bg-[#FCE7E7] text-[#C85C5C] flex items-center justify-center"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </ModuleShell>
  );
}

function JimpitanModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const nominal = Number(appData?.jimpitanNominal || 5000);
  const currentMonth = appData?.jimpitanMonth || '2026-12';
  const [selectedYear, setSelectedYear] = useState(() => (currentMonth.split('-')[0] || '2026'));
  const [tab, setTab] = useState('monthly'); // 'monthly' | 'yearly'
  const MONTHS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const yearOptions = ['2026', '2027', '2028', '2029'];

  const kkSource = [
    appData?.kkList,
    appData?.kkData,
    appData?.kkRecords,
    appData?.dataKK,
    appData?.households,
    appData?.wargaList,
    appData?.kk,
  ].find(Array.isArray) || [];

  const normKey = (v) => String(v ?? '').replace(/\D+/g, '').trim() || String(v ?? '').trim();

  const pickNameFromObj = (obj) => {
    if (!obj || typeof obj !== 'object') return '';
    const v =
      obj.name ||
      obj.nama ||
      obj.kkName ||
      obj.kepalaKeluarga ||
      obj.kepala_keluarga ||
      obj.headName ||
      obj.namaKk ||
      obj.nama_kk ||
      obj.kk?.kepalaKeluarga ||
      obj.kk?.nama ||
      obj.kk?.name ||
      '';
    return String(v).trim();
  };

  const getKkName = (rec, idx = -1) => {
    const direct = pickNameFromObj(rec);
    if (direct) return direct;

    const recKkKey = normKey(rec?.kkId || rec?.kk_id || rec?.noKk || rec?.no_kk || rec?.kkNo || rec?.kk);
    const matched = kkSource.find((k, kIdx) => {
      if (rec?.kkId && String(k?.id) === String(rec.kkId)) return true;
      if (rec?.kk_id && String(k?.id) === String(rec.kk_id)) return true;
      if (rec?.id && String(k?.id) === String(rec.id)) return true;
      const kKey = normKey(k?.noKk || k?.no_kk || k?.kkNo || k?.kkId || k?.id);
      if (recKkKey && kKey && recKkKey === kKey) return true;
      return typeof rec?.kkIndex === 'number' && rec.kkIndex === kIdx;
    });

    const fromKk = pickNameFromObj(matched);
    if (fromKk) return fromKk;

    if (idx >= 0 && kkSource[idx]) {
      const byIndex = pickNameFromObj(kkSource[idx]);
      if (byIndex) return byIndex;
    }

    if (typeof SEED_KK_HEADS !== 'undefined' && Array.isArray(SEED_KK_HEADS)) {
      const targetIdx = typeof rec?.kkIndex === 'number' ? rec.kkIndex : idx;
      if (targetIdx >= 0 && SEED_KK_HEADS[targetIdx]) {
        return SEED_KK_HEADS[targetIdx];
      }
    }

    const fallbackNo = rec?.noKk || rec?.no_kk || rec?.kkNo || matched?.noKk || matched?.no_kk;
    return fallbackNo ? `KK ${fallbackNo}` : `KK #${idx >= 0 ? idx + 1 : ''}`;
  };

  const records = Array.isArray(appData?.jimpitanRecords) ? appData.jimpitanRecords : [];
  const totalSaldo = records.reduce((s, r) => s + (r.checks || []).filter(Boolean).length, 0) * nominal;

  const getChecksForMonth = (rec, ym) => {
    if (rec?.yearlyChecks && Array.isArray(rec.yearlyChecks[ym])) return rec.yearlyChecks[ym];
    if (ym === currentMonth && Array.isArray(rec?.checks)) return rec.checks;
    return [false, false, false, false];
  };

  const getYearStats = (rec, year) => {
    let paidWeeks = 0;
    MONTHS.forEach((m) => {
      const ym = `${year}-${m}`;
      paidWeeks += getChecksForMonth(rec, ym).filter(Boolean).length;
    });
    const totalWeeks = 48;
    const paidAmount = paidWeeks * nominal;
    const targetAmount = totalWeeks * nominal;
    const remainWeeks = Math.max(0, totalWeeks - paidWeeks);
    return { paidWeeks, totalWeeks, paidAmount, targetAmount, remainWeeks, remainAmount: remainWeeks * nominal };
  };
const getPrevYearArrears = (rec, activeYear) => {
  const prevYear = String(Number(activeYear) - 1);
  // Cek apakah tahun sebelumnya memang punya catatan data
  const hasPrevData = Object.keys(rec?.yearlyChecks || {}).some((k) =>
    k.startsWith(`${prevYear}-`)
  );
  if (!hasPrevData) return { prevYear, remainWeeks: 0, remainAmount: 0 };

  const st = getYearStats(rec, prevYear);
  return {
    prevYear,
    remainWeeks: st.remainWeeks,
    remainAmount: st.remainAmount,
  };
};
const getCombinedArrears = (rec, activeYear) => {
  const prevYear = String(activeYear);
  const jimpitanArrears = getPrevYearArrears(rec, activeYear);
  const yearEndDue = Number(rec?.yearEndArrears?.[prevYear] || 0);
  const totalAmount = jimpitanArrears.remainAmount + yearEndDue;
  return {
    prevYear,
    jimpitanWeeks: jimpitanArrears.remainWeeks,
    jimpitanAmount: jimpitanArrears.remainAmount,
    yearEndDue,
    totalAmount,
  };
};

const setYearEndArrears = (recId, targetYear, nextAmount) => {
  if (!isAdmin) return notify?.('Login Admin untuk mengubah tunggakan');
  const cleaned = Math.max(0, Number(nextAmount) || 0);
  updateAppData?.((prev) => ({
    ...prev,
    jimpitanRecords: (prev?.jimpitanRecords || []).map((r) => {
      if (r.id !== recId) return r;
      const nextDue = { ...(r.yearEndArrears || {}) };
      if (cleaned === 0) delete nextDue[targetYear];
      else nextDue[targetYear] = cleaned;
      return { ...r, yearEndArrears: nextDue };
    }),
  }));
  notify?.(
    cleaned === 0
      ? `Tunggakan akhir tahun ${targetYear} dilunasi`
      : `Sisa akhir tahun ${targetYear} diperbarui: ${idr(cleaned)}`
  );
};

const editYearEndArrears = (rec, targetYear) => {
  if (!isAdmin) return notify?.('Login Admin untuk mengubah tunggakan');
  const currentVal = Number(rec?.yearEndArrears?.[targetYear] || 0);
  const input = window.prompt(
    `Sisa tunggakan akhir tahun ${targetYear} (${getKkName(rec)}):`,
    String(currentVal)
  );
  if (input === null) return;
  const digits = String(input).replace(/\D+/g, '');
  if (!digits) return notify?.('Nominal tidak valid');
  const parsed = Number(digits);
  if (Number.isNaN(parsed)) return notify?.('Nominal tidak valid');
  setYearEndArrears(rec.id, targetYear, parsed);
};
  const toggleWeek = (recId, idx) => {
    if (!isAdmin) return notify('Login Admin untuk mengubah ceklist');
    updateAppData((prev) => ({
      ...prev,
      jimpitanRecords: (prev.jimpitanRecords || []).map((r) => {
        if (r.id !== recId) return r;
        const c = [...(r.checks || [false, false, false, false])];
        c[idx] = !c[idx];
        const ym = prev.jimpitanMonth || currentMonth;
        return {
          ...r,
          checks: c,
          yearlyChecks: { ...(r.yearlyChecks || {}), [ym]: c },
        };
      }),
    }));
  };

  const addRapelWeeks = (recId, weeksToAdd) => {
    if (!isAdmin) return notify('Login Admin untuk mengubah data');
    updateAppData((prev) => ({
      ...prev,
      jimpitanRecords: (prev.jimpitanRecords || []).map((r) => {
        if (r.id !== recId) return r;
        const yc = { ...(r.yearlyChecks || {}) };
        let remaining = weeksToAdd;
        for (let i = 0; i < MONTHS.length && remaining > 0; i++) {
          const ym = `${selectedYear}-${MONTHS[i]}`;
          const arr = [...getChecksForMonth(r, ym)];
          for (let w = 0; w < 4 && remaining > 0; w++) {
            if (!arr[w]) {
              arr[w] = true;
              remaining--;
            }
          }
          yc[ym] = arr;
        }
        const activeChecks = yc[prev.jimpitanMonth || currentMonth] || r.checks || [false, false, false, false];
        return { ...r, yearlyChecks: yc, checks: activeChecks };
      }),
    }));
    notify(`Berhasil menambahkan ${weeksToAdd} minggu (${selectedYear})`);
  };

  const payFullYear = (recId) => {
    if (!isAdmin) return notify('Login Admin untuk melunasi 1 tahun');
    updateAppData((prev) => ({
      ...prev,
      jimpitanRecords: (prev.jimpitanRecords || []).map((r) => {
        if (r.id !== recId) return r;
        const yc = { ...(r.yearlyChecks || {}) };
        MONTHS.forEach((m) => {
          yc[`${selectedYear}-${m}`] = [true, true, true, true];
        });
        const activeYm = prev.jimpitanMonth || currentMonth;
        const activeChecks = activeYm.startsWith(selectedYear) ? [true, true, true, true] : r.checks;
        return { ...r, yearlyChecks: yc, checks: activeChecks };
      }),
    }));
    notify(`Lunas 1 tahun (${selectedYear}) tersimpan`);
  };

  const resetYear = (recId) => {
    if (!isAdmin) return notify('Login Admin untuk mereset data');
    updateAppData((prev) => ({
      ...prev,
      jimpitanRecords: (prev.jimpitanRecords || []).map((r) => {
        if (r.id !== recId) return r;
        const yc = { ...(r.yearlyChecks || {}) };
        MONTHS.forEach((m) => {
          yc[`${selectedYear}-${m}`] = [false, false, false, false];
        });
        const activeYm = prev.jimpitanMonth || currentMonth;
        const activeChecks = activeYm.startsWith(selectedYear) ? [false, false, false, false] : r.checks;
        return { ...r, yearlyChecks: yc, checks: activeChecks };
      }),
    }));
    notify(`Data tahun ${selectedYear} direset`);
  };

  const totalYearlySaldo = records.reduce((s, r) => s + getYearStats(r, selectedYear).paidAmount, 0);

  const formatMonthLabel = (ym) => {
    if (!ym || !ym.includes('-')) return ym || '-';
    const [year, month] = ym.split('-');
    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    const idx = Number(month) - 1;
    const label = monthNames[idx] || month;
    return `${label} ${year}`;
  };

  const shareWA = () => {
    const rtRwLabel = appData?.rtRwLabel || appData?.wilayah || 'RT 01 / RW 02';
    const salam = 'Assalamu’alaikum Wr. Wb. Bapak/Ibu warga, izin menyampaikan rekap jimpitan berikut:';
    const penutup = 'Matur nuwun atas guyub rukun & partisipasinya. Semoga berkah untuk kita semua.';

    if (tab === 'yearly') {
      const lines = records.map((r, i) => {
        const st = getYearStats(r, selectedYear);
        const status = st.remainWeeks === 0 ? 'Lunas' : `Kurang ${st.remainWeeks} mgg`;
        return `${i + 1}. *${getKkName(r, i)}*\n   ${st.paidWeeks}/48 mgg • ${idr(st.paidAmount)} (${status})`;
      });
      const text = encodeURIComponent(
        `${salam}\n\n*Rekap Jimpitan Tahunan ${selectedYear}*\n_${rtRwLabel}_\n\n${lines.join('\n')}\n\n*Total Terkumpul: ${idr(totalYearlySaldo)}*\n\n${penutup}`
      );
      window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
      return;
    }

    const lines = records.map((r, i) => {
      const checks = getChecksForMonth(r, currentMonth);
      const paid = checks.filter(Boolean).length * nominal;
      const marks = checks.map((ok, idx) => `${ok ? '✅' : '⬜'}M${idx + 1}`).join(' ');
            const due = getCombinedArrears(r, selectedYear);
      const arrearsLine =
        due.totalAmount > 0
          ? `\n   ⚠️ Tunggakan ${due.prevYear}: ${idr(due.totalAmount)}${due.yearEndDue > 0 ? ` (akhir thn ${idr(due.yearEndDue)})` : ''}`
          : '';
      return `${i + 1}. *${getKkName(r, i)}* — ${idr(paid)}\n   ${marks}${arrearsLine}`;
    });
    const text = encodeURIComponent(
      `${salam}\n\n*Rekap Jimpitan ${formatMonthLabel(currentMonth)}*\n_${rtRwLabel}_\n\n${lines.join('\n')}\n\n*Total Bulan Ini: ${idr(totalSaldo)}*\n\n${penutup}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <ModuleShell title="Jimpitan Warga" subtitle={`Bulan ini: ${idr(totalSaldo)}`} onBack={onBack}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setTab('monthly')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold ${tab === 'monthly' ? 'sg-card-sky text-white' : 'sg-btn text-[#3D4648]'}`}
          >
            Bulanan
          </button>
          <button
            type="button"
            onClick={() => setTab('yearly')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold ${tab === 'yearly' ? 'sg-card-sky text-white' : 'sg-btn text-[#3D4648]'}`}
          >
            Rekap {selectedYear}
          </button>
          <select
            aria-label="Pilih tahun jimpitan"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="sg-btn rounded-full px-2.5 py-1.5 text-[11px] font-bold text-[#3D4648] outline-none"
          >
            {yearOptions.map((yr) => (
              <option key={yr} value={yr}>{yr}</option>
            ))}
          </select>
        </div>
        <button type="button" onClick={shareWA} className="sg-btn px-3 py-1.5 rounded-full text-[11px] font-bold text-[#4E9690] shrink-0">
          Share WA
        </button>
      </div>

      {tab === 'monthly' ? (
        <div className="space-y-2">
          {records.map((r, idx) => {
            const checks = getChecksForMonth(r, currentMonth);
            const kkLabel = getKkName(r, idx);
               const due = getCombinedArrears(r, selectedYear);
          return (
              <div key={r.id ?? idx} className="sg-pill rounded-2xl p-3 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-[#2E3638] truncate">{kkLabel}</p>
                  <p className="text-[10px] text-[#6B7678]">{formatMonthLabel(currentMonth)}</p>
        {due.totalAmount > 0 && (
        <div className="mt-1 space-y-0.5">
          <span className="inline-block px-2 py-0.5 rounded-full bg-[#FCE7E7] text-[#C85C5C] text-[9px] font-bold">
            Total Tunggakan {due.prevYear}: {idr(due.totalAmount)}
          </span>
          {due.yearEndDue > 0 && (
            <p className="text-[8.5px] text-[#6B7678]">
              Termasuk akhir tahun: {idr(due.yearEndDue)}
            </p>
          )}
        </div>
      )}
    
                </div>
                <div className="flex gap-1 shrink-0">
                  {checks.map((ok, wIdx) => (
                    <button
                      key={wIdx}
                      type="button"
                      onClick={() => toggleWeek(r.id, wIdx)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold ${ok ? 'sg-card-sky text-white' : 'sg-btn text-[#6B7678]'}`}
                    >
                      M{wIdx + 1}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between sg-pill rounded-2xl px-3 py-2 text-xs">
            <span className="font-bold">Total {selectedYear}</span>
            <span className="font-extrabold text-[#4E9690]">{idr(totalYearlySaldo)}</span>
          </div>
          {records.map((r, idx) => {
            const st = getYearStats(r, selectedYear);
            const kkLabel = getKkName(r, idx);
            const due = getCombinedArrears(r, selectedYear);
          return (
              <div key={r.id ?? idx} className="sg-pill rounded-2xl p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#2E3638] truncate">{kkLabel}</span>
                  <span className="text-[10px] font-bold text-[#639AB8] shrink-0">{st.paidWeeks}/48 mgg</span>
                </div>
                {isAdmin && (
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => addRapelWeeks(r.id, 1)} className="sg-btn px-2.5 py-1 rounded-full text-[10px] font-bold">+1 Mgg</button>
                    <button type="button" onClick={() => addRapelWeeks(r.id, 4)} className="sg-btn px-2.5 py-1 rounded-full text-[10px] font-bold">+1 Bln</button>
                    <button type="button" onClick={() => payFullYear(r.id)} className="sg-card-sky text-white px-2.5 py-1 rounded-full text-[10px] font-bold">Lunasi 1 Thn</button>
                    <button type="button" onClick={() => resetYear(r.id)} className="px-2.5 py-1 rounded-full bg-[#FCE7E7] text-[#C85C5C] text-[10px] font-bold">Reset</button>
<button
type="button"
onClick={() => editYearEndArrears(r, due.prevYear)}
className="sg-btn px-2.5 py-1 rounded-full text-[10px] font-bold text-[#3D4648]"
>
Edit Akhir Thn
</button>
{due.yearEndDue > 0 && (
<button
type="button"
onClick={() => setYearEndArrears(r.id, due.prevYear, 0)}
className="px-2.5 py-1 rounded-full bg-[#DCF0E8] text-[#3F8A73] text-[10px] font-bold"
>
Lunasi Akhir Thn
</button>
)}
</div>
)}
    
        </div>
      );
    })}
  </div>
  )}
  </ModuleShell>
);
}
function KasModule({ appData, updateAppData, kasTotal, isAdmin, notify, onBack, syncKasRealtime }) {
  const [form, setForm] = useState({ title: '', type: 'in', category: 'Iuran', amount: '', date: new Date().toISOString().slice(0, 10) });
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const kasList = Array.isArray(appData.kasTransactions) ? appData.kasTransactions : [];
  const totalIn = kasList.filter((t) => t.type === 'in').reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalOut = kasList.filter((t) => t.type === 'out').reduce((s, t) => s + Number(t.amount || 0), 0);
  const computedSaldo = typeof kasTotal === 'number' ? kasTotal : totalIn - totalOut;
  const maxBar = Math.max(totalIn, totalOut, 1);

  const resetKasForm = () => {
    setEditingId(null);
    setForm({ title: '', type: 'in', category: 'Iuran', amount: '', date: new Date().toISOString().slice(0, 10) });
  };

  const persistKas = async (nextTransactions, message) => {
    setSaving(true);
    try {
      updateAppData((p) => ({
        ...p,
        kasTransactions: nextTransactions,
      }));
      if (typeof syncKasRealtime === 'function') {
        await syncKasRealtime(nextTransactions);
      }
      notify(message);
    } catch (err) {
      notify('Tersimpan lokal, gagal sinkron realtime');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveKas = async (e) => {
    e.preventDefault();
    if (!isAdmin || saving) return;
    const cleanTitle = form.title.trim();
    const cleanAmount = Math.abs(Number(form.amount || 0));
    if (!cleanTitle || cleanAmount <= 0) {
      notify('Isi uraian dan nominal lebih dari 0');
      return;
    }

    if (editingId) {
      const nextList = kasList.map((t) =>
        t.id === editingId
          ? { ...t, title: cleanTitle, type: form.type, category: form.category || 'Iuran', amount: cleanAmount, date: form.date, updatedAt: Date.now() }
          : t
      );
      resetKasForm();
      await persistKas(nextList, 'Transaksi kas diperbarui');
      return;
    }

    const newTrx = {
      id: Date.now(),
      title: cleanTitle,
      type: form.type,
      category: form.category || 'Iuran',
      amount: cleanAmount,
      date: form.date,
      createdAt: Date.now(),
    };
    const nextList = [newTrx, ...kasList];
    resetKasForm();
    await persistKas(nextList, 'Transaksi kas ditambahkan');
  };

  return (
    <ModuleShell title="Buku Kas RT" subtitle={`Saldo: ${idr(computedSaldo)}`} onBack={onBack}>
      <div className="sg-pill rounded-2xl p-3 space-y-2 text-[10px]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold"><BarChart3 className="w-3.5 h-3.5 text-[#639AB8]" /> Grafik Keuangan</div>
          <span className="text-[9px] font-bold text-[#4E9690]">{syncKasRealtime ? 'Realtime Aktif' : 'Lokal'}</span>
        </div>
        <div className="flex items-center gap-2"><span className="w-12 font-bold text-[#4E9690]">Masuk</span><div className="flex-1 h-2.5 bg-[#DDE6E4] rounded-full overflow-hidden"><div className="h-full bg-[#4E9690]" style={{ width: `${Math.round((totalIn / maxBar) * 100)}%` }} /></div><b>{idr(totalIn)}</b></div>
        <div className="flex items-center gap-2"><span className="w-12 font-bold text-[#C85C5C]">Keluar</span><div className="flex-1 h-2.5 bg-[#DDE6E4] rounded-full overflow-hidden"><div className="h-full bg-[#C85C5C]" style={{ width: `${Math.round((totalOut / maxBar) * 100)}%` }} /></div><b>{idr(totalOut)}</b></div>
      </div>

      {isAdmin && (
        <form onSubmit={handleSaveKas} className="sg-pill rounded-2xl p-3 space-y-2">
          <input required placeholder="Uraian transaksi" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sg-pill rounded-xl px-3 py-2 w-full outline-none" />
          <div className="grid grid-cols-3 gap-2">
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="sg-pill rounded-xl px-2 py-2 outline-none"><option value="in">Masuk</option><option value="out">Keluar</option></select>
            <input type="number" min="1" required placeholder="Nominal" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="sg-pill rounded-xl px-2 py-2 outline-none" />
            <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="sg-pill rounded-xl px-2 py-2 outline-none" />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="flex-1 sg-card-sky text-white py-2 rounded-full text-xs font-bold disabled:opacity-60">
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Transaksi'}
            </button>
            {editingId && (
              <button type="button" onClick={resetKasForm} className="sg-btn px-3.5 py-2 rounded-full text-xs font-bold">Batal</button>
            )}
          </div>
        </form>
      )}

      {kasList.length === 0 ? (
        <p className="text-xs text-center text-[#6B7678] py-4">Buku kas masih kosong (Saldo Rp0).</p>
      ) : (
        <div className="scroll-x-smooth">
          <table className="w-full text-left text-[11px]">
            <tbody>
              {kasList.map((trx) => (
                <tr key={trx.id} className="border-b border-[#E3EAE8]">
                  <td className="py-2 pr-2"><p className="font-bold">{trx.title}</p><p className="text-[9px] text-[#6B7678]">{trx.date}</p></td>
                  <td className={`py-2 text-right font-extrabold whitespace-nowrap ${trx.type === 'in' ? 'text-[#4E9690]' : 'text-[#C85C5C]'}`}>{trx.type === 'in' ? '+' : '-'}{idr(trx.amount)}</td>
                  {isAdmin && (
                    <td className="py-2 pl-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(trx.id);
                          setForm({ title: trx.title || '', type: trx.type || 'in', category: trx.category || 'Iuran', amount: String(trx.amount || ''), date: trx.date || new Date().toISOString().slice(0, 10) });
                        }}
                        className="sg-btn px-2 py-1 rounded-lg text-[10px] font-bold text-[#639AB8] mr-1"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={async () => {
                          const nextList = kasList.filter((x) => x.id !== trx.id);
                          if (editingId === trx.id) resetKasForm();
                          await persistKas(nextList, 'Transaksi dihapus');
                        }}
                        className="px-2 py-1 rounded-lg bg-[#FCE7E7] text-[#C85C5C] text-[10px] font-bold disabled:opacity-60"
                      >
                        Hapus
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ModuleShell>
  );
}

// Cukup isi nama Ketua RT di sini (tidak perlu upload gambar TTD lagi)
const NAMA_KETUA_RT = 'Bapak SULKAN Ketua RT';

function SuratModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({
    name: '',
    nik: '',
    ttl: '',
    job: '',
    religion: 'Islam',
    maritalStatus: 'Menikah',
    nationality: 'WNI',
    address: 'Jl. Senggreng, RT 01 / RW 02, Desa Mijen, Kec. Kebonagung, Kab. Demak',
    type: 'Surat Pengantar KTP',
    purpose: '',
  });
  
  const [printSurat, setPrintSurat] = useState(null);

  const handleOpenPreview = (suratItem) => {
    setPrintSurat(suratItem);
  };

  const handleDirectPrint = () => {
    try {
      window.print();
    } catch (error) {
      console.error('Gagal membuka dialog cetak:', error);
      if (notify) notify('Browser tidak mendukung cetak langsung');
    }
  };

  return (
    <ModuleShell title="E-Surat" subtitle="Pengajuan, Persetujuan, Arsip & Cetak" onBack={onBack}>
      {/* Form Pengajuan (Disembunyikan saat mencetak) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const newSurat = {
            id: Date.now(),
            ...form,
            status: 'Tunggu',
            archiveNumber: '',
            date: new Date().toISOString().slice(0, 10),
          };
          updateAppData((p) => ({ ...p, suratList: [newSurat, ...p.suratList] }));
          setForm({ ...form, name: '', nik: '', ttl: '', job: '', purpose: '' });
          notify('Pengajuan E-Surat terkirim');
        }}
        className="no-print print:hidden sg-pill rounded-2xl p-3 space-y-2"
      >
        <input
          required
          placeholder="Nama Pemohon"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="sg-pill rounded-xl px-3 py-2 w-full outline-none"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            required
            placeholder="NIK"
            value={form.nik}
            onChange={(e) => setForm({ ...form, nik: e.target.value })}
            className="sg-pill rounded-xl px-3 py-2 outline-none"
          />
          <input
            required
            placeholder="Tempat / Tanggal Lahir"
            value={form.ttl}
            onChange={(e) => setForm({ ...form, ttl: e.target.value })}
            className="sg-pill rounded-xl px-3 py-2 outline-none"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            required
            placeholder="Pekerjaan"
            value={form.job}
            onChange={(e) => setForm({ ...form, job: e.target.value })}
            className="sg-pill rounded-xl px-3 py-2 outline-none"
          />
          <select
            value={form.religion}
            onChange={(e) => setForm({ ...form, religion: e.target.value })}
            className="sg-pill rounded-xl px-3 py-2 outline-none"
          >
            <option>Islam</option>
            <option>Kristen</option>
            <option>Katolik</option>
            <option>Hindu</option>
            <option>Buddha</option>
            <option>Konghucu</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={form.maritalStatus}
            onChange={(e) => setForm({ ...form, maritalStatus: e.target.value })}
            className="sg-pill rounded-xl px-2.5 py-2 outline-none"
          >
            <option>Menikah</option>
            <option>Lajang</option>
            <option>Janda</option>
            <option>Duda</option>
          </select>
          <select
            value={form.nationality}
            onChange={(e) => setForm({ ...form, nationality: e.target.value })}
            className="sg-pill rounded-xl px-2.5 py-2 outline-none"
          >
            <option>WNI</option>
            <option>WNA</option>
          </select>
        </div>
        <input
          required
          placeholder="Alamat"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="sg-pill rounded-xl px-3 py-2 w-full outline-none"
        />
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="sg-pill rounded-xl px-3 py-2 w-full outline-none"
        >
          <option>Surat Pengantar KTP</option>
          <option>Surat Keterangan Domisili</option>
          <option>Surat Pengantar SKCK</option>
        </select>
        <input
          required
          placeholder="Maksud & Keperluan"
          value={form.purpose}
          onChange={(e) => setForm({ ...form, purpose: e.target.value })}
          className="sg-pill rounded-xl px-3 py-2 w-full outline-none"
        />
        <button type="submit" className="w-full sg-card-sky text-white py-2 rounded-full text-xs font-bold">
          Kirim Pengajuan
        </button>
      </form>

      {/* Daftar Surat (Disembunyikan saat mencetak) */}
      <div className="space-y-2 no-print print:hidden">
        {appData.suratList.map((s) => (
          <div key={s.id} className="sg-pill rounded-2xl p-3 text-xs space-y-1.5">
            <div className="flex justify-between gap-2">
              <b>{s.type}</b>
              <span className="font-bold text-[#639AB8]">{s.status}</span>
            </div>
            <p className="text-[10px] text-[#6B7678]">
              {s.name} • NIK {s.nik} • Arsip: {s.archiveNumber || '-'}
            </p>
            <div className="flex gap-1.5">
              {isAdmin && s.status !== 'Disetujui' && (
                <button
                  type="button"
                  onClick={() => {
                    const no = `RT01-RW02/${String(s.id).slice(-4)}`;
                    updateAppData((p) => ({
                      ...p,
                      suratList: p.suratList.map((x) =>
                        x.id === s.id ? { ...x, status: 'Disetujui', archiveNumber: no } : x
                      ),
                    }));
                    notify(`Disetujui & diarsipkan (${no})`);
                  }}
                  className="sg-card-sky text-white px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1"
                >
                  <Archive className="w-3 h-3" /> Setujui
                </button>
              )}
              <button
                type="button"
                onClick={() => handleOpenPreview(s)}
                className="sg-btn px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 active:scale-95 transition-transform"
              >
                <Printer className="w-3 h-3" /> Cetak
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Preview Surat & Area Cetak */}
      {printSurat && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 print:static print:bg-transparent print:p-0 print:block">
          <div className="bg-white text-black w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl print:shadow-none print:max-w-none print:max-h-none print:rounded-none">
            
            {/* Toolbar Atas Modal (Otomatis disembunyikan saat mencetak) */}
            <div className="sticky top-0 bg-gray-100 border-b px-4 py-3 flex items-center justify-between no-print print:hidden">
              <span className="text-xs font-bold text-gray-700">Preview Surat Pengantar</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDirectPrint}
                  className="bg-[#639AB8] text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPrintSurat(null)}
                  className="bg-gray-200 text-gray-700 p-1.5 rounded-full hover:bg-gray-300"
                  aria-label="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Konten Surat yang Akan Dicetak */}
            <div className="p-6 sm:p-8 font-serif">
              <div className="flex items-center gap-3 border-b-2 border-black pb-2.5 mb-4">
                <img
                  src={PEMDES_MIJEN_LOGO_URL}
                  alt="Logo PEMDES MIJEN"
                  className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0"
                />
                <div className="text-center flex-1 leading-tight">
                  <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wide">
                    Pemerintah Desa Mijen • Kec. Kebonagung • Kab. Demak
                  </p>
                  <h1 className="text-xs sm:text-sm font-bold uppercase mt-0.5">
                    Pengurus RT 01 / RW 02 Desa Mijen
                  </h1>
                  <p className="text-[9px] sm:text-[10px] mt-0.5">
                    Sekretariat: Jl. Senggreng, RT 01 / RW 02, Desa Mijen
                  </p>
                </div>
              </div>
              <h2 className="text-center text-sm font-bold underline uppercase">Surat Pengantar</h2>
              <p className="text-center text-xs mb-4">
                Nomor: {printSurat.archiveNumber || '.... / RT.01 / RW.02 / ....'}
              </p>
              <p className="text-xs mb-3">
                Yang bertanda tangan di bawah ini atas nama Ketua RT 01 / RW 02 Desa Mijen, menerangkan kepada:
              </p>
              <table className="w-full text-xs mb-4">
                <tbody>
                  <tr><td className="py-1 w-40">Nama</td><td>: {printSurat.name}</td></tr>
                  <tr><td className="py-1">NIK</td><td>: {printSurat.nik}</td></tr>
                  <tr><td className="py-1">Tempat / Tgl Lahir</td><td>: {printSurat.ttl || '-'}</td></tr>
                  <tr><td className="py-1">Pekerjaan</td><td>: {printSurat.job || '-'}</td></tr>
                  <tr><td className="py-1">Agama</td><td>: {printSurat.religion || 'Islam'}</td></tr>
                  <tr><td className="py-1">Status Pernikahan</td><td>: {printSurat.maritalStatus || 'Menikah'}</td></tr>
                  <tr><td className="py-1">Kewarganegaraan</td><td>: {printSurat.nationality || 'WNI'}</td></tr>
                  <tr><td className="py-1">Alamat</td><td>: {printSurat.address || '-'}</td></tr>
                  <tr><td className="py-1">Maksud & Keperluan</td><td>: {printSurat.purpose} ({printSurat.type})</td></tr>
                </tbody>
              </table>
              <p className="text-xs mb-8">
                Demikian surat pengantar ini kami berikan guna proses tindak lanjut ke tingkat selanjutnya.
              </p>

              {/* Bagian Tanda Tangan */}
              <div className="grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <p>Pengurus RW 02</p>
                  <div className="h-20" />
                  <p className="font-bold underline">Bapak Sofyan</p>
                </div>
                <div>
                  <p>Demak, {printSurat.date}</p>
                  <p>Ketua RT 01 / RW 02</p>
                  
                  {/* Area TTD Digital: Hanya muncul jika status surat sudah 'Disetujui' */}
                  <div className="h-16 flex flex-col items-center justify-center my-1 relative">
                    {printSurat.status === 'Disetujui' ? (
                      <>
                        {/* QR Code Verifikasi Digital Otomatis */}
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
                            `SAH - Surat ${printSurat.archiveNumber} a.n ${printSurat.name} (NIK: ${printSurat.nik}) disetujui oleh Ketua RT 01/RW 02 Desa Mijen pada ${printSurat.date}`
                          )}`}
                          alt="QR TTD Digital"
                          className="h-14 w-14 object-contain"
                        />
                        <span className="text-[7px] text-gray-500 mt-0.5 italic">
                          TTD Elektronik
                        </span>
                      </>
                    ) : (
                      <span className="text-[9px] text-gray-400 italic">
                        [Menunggu Persetujuan]
                      </span>
                    )}
                  </div>

                  <p className="font-bold underline">
                    {printSurat.status === 'Disetujui' ? NAMA_KETUA_RT : '(.................................)'}
                  </p>
                </div>
              </div>
              <p className="text-[10px] italic mt-6">*Coret yang tidak perlu</p>
            </div>
          </div>
        </div>
      )}
    </ModuleShell>
  );
}
function MegaFoodModule({ stores, updateStores, isAdmin, notify, onBack }) {
const [activeStoreId, setActiveStoreId] = useState(stores[0]?.id || null);
const [cart, setCart] = useState([]);
const [newStore, setNewStore] = useState({ name: '', wa: '', description: '' });
const [newProduct, setNewProduct] = useState({ name: '', price: '', photo: '' });
const [photoInputKey, setPhotoInputKey] = useState(0);
const [orderForm, setOrderForm] = useState({ customer: '', address: '', payment: 'Cash', delivery: 'Diantar' });
const activeStore = stores.find((s) => s.id === activeStoreId) || stores[0];
const cartTotal = cart.reduce((s, i) => s + Number(i.price || 0) * i.qty, 0);
const handlePhotoFileChange = (e) => {
const file = e.target.files?.[0];
if (!file) return;
if (!file.type.startsWith('image/')) {
notify('Pilih file gambar (JPG/PNG/WEBP)');
return;
}
const reader = new FileReader();
reader.onload = () => {
const img = new Image();
img.onload = () => {
try {
const maxSide = 640;
const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
const canvas = document.createElement('canvas');
canvas.width = Math.max(1, Math.round(img.width * scale));
canvas.height = Math.max(1, Math.round(img.height * scale));
const ctx = canvas.getContext('2d');
if (!ctx) return;
ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
const compressed = canvas.toDataURL('image/jpeg', 0.72);
setNewProduct((prev) => ({ ...prev, photo: compressed }));
} catch {
notify('Gagal memproses foto produk');
}
};
img.src = String(reader.result || '');
};
reader.readAsDataURL(file);
};
const handleDeleteStore = (storeId, storeName) => {
if (!isAdmin) return;
const remaining = stores.filter((s) => s.id !== storeId);
updateStores(remaining);
if (activeStoreId === storeId) {
setActiveStoreId(remaining[0]?.id || null);
setCart([]);
}
    notify(`Gerai "${storeName}" dihapus`);
};
return (
<ModuleShell title={activeStore?.name || 'Mega Food'} subtitle={activeStore?.description || 'UMKM Warga RT 01 / RW 02'} onBack={onBack}>
{isAdmin && (
<div className="sg-pill rounded-2xl p-3 space-y-2">
<form
onSubmit={(e) => {
e.preventDefault();
const st = {
id: 'st-' + Date.now(),
name: newStore.name.trim(),
wa: newStore.wa.trim(),
description: newStore.description.trim(),
products: [],
};
updateStores((p) => [...p, st]);
setActiveStoreId(st.id);
setNewStore({ name: '', wa: '', description: '' });
notify('Gerai UMKM ditambahkan');
}}
className="space-y-1.5"
>
<p className="text-[11px] font-extrabold">Admin: Tambah Gerai UMKM</p>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
<input required placeholder="Nama Gerai" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
<input required placeholder="No. WA Gerai" value={newStore.wa} onChange={(e) => setNewStore({ ...newStore, wa: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
</div>
<input placeholder="Deskripsi (info jual apa saja)" value={newStore.description} onChange={(e) => setNewStore({ ...newStore, description: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 w-full outline-none" />
<button type="submit" className="w-full sg-btn py-1.5 rounded-full text-[11px] font-bold text-[#639AB8]">+ Tambah Gerai</button>
</form>
{activeStore && (
<form
onSubmit={(e) => {
e.preventDefault();
const prod = {
id: 'p-' + Date.now(),
name: newProduct.name.trim(),
price: Number(newProduct.price || 0),
photo: newProduct.photo,
};
updateStores((p) => p.map((s) => (s.id === activeStore.id ? { ...s, products: [...s.products, prod] } : s)));
setNewProduct({ name: '', price: '', photo: '' });
setPhotoInputKey((k) => k + 1);
notify('Produk ditambahkan');
}}
className="space-y-1.5 pt-2 border-t border-[#DDE6E4]"
>
<p className="text-[11px] font-extrabold">Tambah Menu di {activeStore.name}</p>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
<input required placeholder="Nama Produk" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
<input type="number" required placeholder="Harga" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
</div>
<div className="sg-pill rounded-xl px-3 py-1.5 flex items-center justify-between gap-2">
<input key={photoInputKey} type="file" accept="image/*" onChange={handlePhotoFileChange} className="text-[11px] w-full outline-none" />
{newProduct.photo && (
<button
type="button"
onClick={() => {
setNewProduct((prev) => ({ ...prev, photo: '' }));
setPhotoInputKey((k) => k + 1);
}}
className="text-[10px] font-bold text-[#C85C5C] shrink-0"
>
Hapus
</button>
)}
</div>
{newProduct.photo && (
<img src={newProduct.photo} alt="Preview menu" className="w-16 h-16 rounded-xl object-cover border border-[#DDE6E4]" />
)}
<button type="submit" className="w-full sg-card-sky text-white py-1.5 rounded-full text-[11px] font-bold">+ Tambah Produk</button>
</form>
)}
</div>
)}
{stores.length === 0 ? (
<p className="text-xs text-center text-[#6B7678] py-4">Daftar gerai & menu masih kosong. Silakan diisi oleh Admin.</p>
) : (
<>
<div className="flex gap-2 scroll-x-smooth pb-1">
{stores.map((st) => (
<div key={st.id} className={'px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 flex items-center gap-1.5 ' + (st.id === activeStore?.id ? 'sg-card-sky text-white' : 'sg-btn')}>
<button type="button" onClick={() => { setActiveStoreId(st.id); setCart([]); }} className="flex items-center gap-1">
<Store className="w-3 h-3" /> {st.name}
</button>
{isAdmin && (
<button
type="button"
onClick={() => handleDeleteStore(st.id, st.name)}
aria-label={'Hapus gerai ' + st.name}
className={'rounded-full p-0.5 ' + (st.id === activeStore?.id ? 'hover:bg-white/20 text-white' : 'hover:bg-black/10 text-[#3D4648]')}
>
<Trash2 className="w-3 h-3" />
</button>
)}
</div>
))}
</div>
{activeStore?.description && (
<p className="text-[11px] text-[#546062] bg-white/70 rounded-xl px-3 py-2">{activeStore.description}</p>
)}
<div className="space-y-2">
{(activeStore?.products || []).map((p) => (
<div key={p.id} className="sg-pill rounded-2xl p-2.5 flex items-center gap-2.5">
{p.photo ? <img src={p.photo} alt={p.name} className="w-14 h-14 rounded-xl object-cover shrink-0" /> : <div className="w-14 h-14 rounded-xl bg-[#E5F0F6] shrink-0" />}
<div className="min-w-0 flex-1">
<p className="text-xs font-extrabold truncate">{p.name}</p>
<p className="text-[11px] font-bold text-[#639AB8]">{idr(p.price)}</p>
</div>
<div className="flex items-center gap-1.5 shrink-0">
<button
type="button"
onClick={() => {
setCart((prev) => {
const f = prev.find((i) => i.id === p.id);
return f ? prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i)) : [...prev, { ...p, qty: 1 }];
});
notify(p.name + ' masuk keranjang');
}}
className="sg-card-peach px-3 py-1.5 rounded-full text-[10px] font-extrabold"
>
+ Keranjang
</button>
{isAdmin && (
<button
type="button"
onClick={() => {
updateStores((prev) => prev.map((s) => (s.id === activeStore.id ? { ...s, products: s.products.filter((x) => x.id !== p.id) } : s)));
setCart((prev) => prev.filter((item) => item.id !== p.id));
notify('Produk dihapus');
}}
className="w-7 h-7 rounded-full bg-[#FCE7E7] text-[#C85C5C] flex items-center justify-center"
aria-label="Hapus produk"
>
<Trash2 className="w-3.5 h-3.5" />
</button>
)}
</div>
</div>
))}
</div>
<form
onSubmit={(e) => {
e.preventDefault();
if (!cart.length) return notify('Pilih minimal 1 produk');
if (!cart.length) return notify('Pilih minimal 1 produk');
const items = cart.map((i, idx) => (idx + 1) + '. ' + i.name + ' (' + i.qty + 'x) = ' + idr(i.price * i.qty)).join('\n');
const msg = 'Halo ' + activeStore.name + ',\nSaya mau pesan:\n' + items + '\nTotal: ' + idr(cartTotal) + '\nNama: ' + orderForm.customer + '\nAlamat: ' + orderForm.address + '\nPembayaran: ' + orderForm.payment + '\nPengambilan: ' + orderForm.delivery;
window.open('https://wa.me/' + toWaPhone(activeStore.wa) + '?text=' + encodeURIComponent(msg), '_blank');
}}
className="sg-pill rounded-2xl p-3 space-y-2"
>
<div className="flex justify-between text-xs font-extrabold">
<span>Keranjang ({cart.reduce((s, i) => s + i.qty, 0)})</span>
<button type="button" onClick={() => setCart([])} className="text-[#C85C5C] text-[10px]">Kosongkan</button>
</div>
{cart.map((c) => (
<div key={c.id} className="flex justify-between text-[11px] bg-white/75 rounded-xl px-2.5 py-1.5">
<span>{c.name} ({c.qty}x)</span>
<b>{idr(c.price * c.qty)}</b>
</div>
))}
<input required placeholder="Nama Pelanggan" value={orderForm.customer} onChange={(e) => setOrderForm({ ...orderForm, customer: e.target.value })} className="sg-pill rounded-xl px-3 py-2 w-full outline-none" />
<input required placeholder="Alamat / Lokasi" value={orderForm.address} onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })} className="sg-pill rounded-xl px-3 py-2 w-full outline-none" />
<div className="grid grid-cols-2 gap-2">
<select value={orderForm.payment} onChange={(e) => setOrderForm({ ...orderForm, payment: e.target.value })} className="sg-pill rounded-xl px-2.5 py-2 outline-none">
<option>Cash</option>
<option>Transfer</option>
</select>
<select value={orderForm.delivery} onChange={(e) => setOrderForm({ ...orderForm, delivery: e.target.value })} className="sg-pill rounded-xl px-2.5 py-2 outline-none">
<option>Diantar</option>
<option>Diambil di Gerai</option>
</select>
</div>
<button type="submit" className="w-full sg-card-sky text-white py-2.5 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5">
<Send className="w-3.5 h-3.5" /> Checkout WA ({idr(cartTotal)})
</button>
</form>
</>
)}
</ModuleShell>
);
}
function RondaModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({ day: '', regu: '', membersText: '' });
  const [editingId, setEditingId] = useState(null);

  const resetRondaForm = () => {
    setEditingId(null);
    setForm({ day: '', regu: '', membersText: '' });
  };

  return (
    <ModuleShell title="Jaga Warga" subtitle="Jadwal Ronda & Publikasi Beranda" onBack={onBack}>
      {isAdmin && (
        <div className="sg-pill rounded-2xl p-3 space-y-2">
          <div className="flex justify-between items-center text-[11px] font-bold">
            <span>Terbitkan ke Beranda</span>
            <button type="button" onClick={() => { updateAppData((p) => ({ ...p, rondaPublished: !p.rondaPublished })); notify('Status terbit diperbarui'); }} className={`px-3 py-1 rounded-full ${appData.rondaPublished ? 'sg-card-sky text-white' : 'sg-btn'}`}>{appData.rondaPublished ? 'Terbit' : 'Draft'}</button>
          </div>
          <form onSubmit={(e) => {
            e.preventDefault();
            const members = form.membersText.split(',').map((m) => m.trim()).filter(Boolean);
            if (editingId) {
              updateAppData((p) => ({ ...p, rondaSchedule: p.rondaSchedule.map((item) => (item.id === editingId ? { ...item, day: form.day.trim(), regu: form.regu.trim(), members } : item)) }));
              resetRondaForm();
              notify('Personil ronda diperbarui');
              return;
            }
            updateAppData((p) => ({ ...p, rondaSchedule: [...p.rondaSchedule, { id: `r-${Date.now()}`, day: form.day.trim(), regu: form.regu.trim(), members }] }));
            resetRondaForm();
            notify('Jadwal ronda disimpan');
          }} className="space-y-1.5">
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Hari" value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
              <input required placeholder="Regu" value={form.regu} onChange={(e) => setForm({ ...form, regu: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
            </div>
            <input required placeholder="Nama warga (pisahkan koma)" value={form.membersText} onChange={(e) => setForm({ ...form, membersText: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 w-full outline-none" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 sg-card-sky text-white py-2 rounded-full text-xs font-bold">{editingId ? 'Simpan Rotasi' : '+ Simpan Jadwal'}</button>
              {editingId && <button type="button" onClick={resetRondaForm} className="sg-btn px-3.5 py-2 rounded-full text-xs font-bold">Batal</button>}
            </div>
          </form>
        </div>
      )}
      {appData.rondaSchedule.length === 0 ? <p className="text-xs text-center text-[#6B7678] py-4">Jadwal ronda belum diisi.</p> : appData.rondaSchedule.map((r) => (
        <div key={r.id} className="sg-pill rounded-2xl p-3 text-xs flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-extrabold"><span>{r.day}</span><span className="text-[#639AB8]">{r.regu}</span></div>
            <p className="text-[11px] text-[#6B7678] mt-1">{r.members.join(' • ')}</p>
          </div>
          {isAdmin && (
            <div className="flex gap-1 shrink-0">
              <button type="button" onClick={() => { setEditingId(r.id); setForm({ day: r.day || '', regu: r.regu || '', membersText: (r.members || []).join(', ') }); }} className="sg-btn w-7 h-7 rounded-full flex items-center justify-center text-[#639AB8]" aria-label="Edit jadwal"><Edit3 className="w-3.5 h-3.5" /></button>
              <button type="button" onClick={() => { updateAppData((p) => ({ ...p, rondaSchedule: p.rondaSchedule.filter((x) => x.id !== r.id) })); if (editingId === r.id) resetRondaForm(); notify('Jadwal dihapus'); }} className="w-7 h-7 rounded-full bg-[#FCE7E7] text-[#C85C5C] flex items-center justify-center" aria-label="Hapus jadwal"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          )}
        </div>
      ))}
    </ModuleShell>
  );
}
function AduanModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({ title: '', category: 'Lampu PJU', photo: '' });
  const [replies, setReplies] = useState({});

  const handleCapturePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 800, 0.7);
      setForm((prev) => ({ ...prev, photo: compressed }));
      notify('Foto kamera siap dilampirkan');
    } catch {
      notify('Gagal memproses foto kamera');
    }
  };

  return (
    <ModuleShell title="Aduan Warga" subtitle="Lampu PJU • Kebersihan • Keamanan" onBack={onBack}>
      <form onSubmit={(e) => { e.preventDefault(); updateAppData((p) => ({ ...p, aduanList: [{ id: Date.now(), ...form, status: 'Aktif', reply: '' }, ...p.aduanList] })); setForm({ title: '', category: 'Lampu PJU', photo: '' }); notify('Aduan terkirim'); }} className="sg-pill rounded-2xl p-3 space-y-2">
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="sg-pill rounded-xl px-3 py-2 w-full outline-none"><option>Lampu PJU</option><option>Kebersihan</option><option>Keamanan Lingkungan</option></select>
        <input required placeholder="Detail aduan..." value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sg-pill rounded-xl px-3 py-2 w-full outline-none" />
        <label className="sg-btn rounded-xl px-3 py-2 w-full flex items-center justify-center gap-2 text-xs font-bold text-[#639AB8] cursor-pointer">
          <Camera className="w-4 h-4" />
          <span>{form.photo ? 'Ganti Foto Kamera' : 'Buka Kamera Realtime'}</span>
          <input type="file" accept="image/*" capture="environment" onChange={handleCapturePhoto} className="hidden" />
        </label>
        {form.photo && (
          <div className="relative rounded-xl overflow-hidden border border-white">
            <img src={form.photo} alt="Pratinjau aduan" className="w-full h-36 object-cover" />
            <button type="button" onClick={() => setForm((p) => ({ ...p, photo: '' }))} className="absolute top-2 right-2 bg-[#3D4648]/80 text-white px-2.5 py-1 rounded-full text-[10px] font-bold">Hapus Foto</button>
          </div>
        )}
        <button type="submit" className="w-full sg-card-sky text-white py-2 rounded-full text-xs font-bold">Kirim Aduan</button>
      </form>
      {appData.aduanList.map((a) => (
        <div key={a.id} className="sg-pill rounded-2xl p-3 text-xs space-y-1.5">
          <div className="flex justify-between"><span className="font-bold text-[#639AB8]">{a.category}</span><span className="font-bold">{a.status}</span></div>
          <p className="font-extrabold">{a.title}</p>
          {a.photo && <img src={a.photo} alt={a.title} className="w-full h-36 object-cover rounded-xl" />}
          {a.reply && <p className="bg-white/75 rounded-xl p-2 text-[11px]"><b>Admin:</b> {a.reply}</p>}
          {isAdmin && (
            <div className="flex gap-1.5">
              <input placeholder="Tanggapan..." value={replies[a.id] ?? a.reply ?? ''} onChange={(e) => setReplies((p) => ({ ...p, [a.id]: e.target.value }))} className="sg-pill rounded-xl px-2.5 py-1.5 flex-1 min-w-0 outline-none" />
              <button type="button" onClick={() => { updateAppData((p) => ({ ...p, aduanList: p.aduanList.map((x) => (x.id === a.id ? { ...x, reply: replies[a.id] || x.reply, status: 'Selesai' } : x)) })); notify('Tanggapan disimpan'); }} className="sg-card-sky text-white px-3 rounded-xl text-[10px] font-bold">Balas</button>
            </div>
          )}
        </div>
      ))}
    </ModuleShell>
  );
}

function AssetsModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [assetForm, setAssetForm] = useState({ name: '', qty: 1, condition: 'Baik' });
  const [editingAssetId, setEditingAssetId] = useState(null);
  const [loanForm, setLoanForm] = useState({ borrower: '', assetName: '', date: '' });

  const resetAssetForm = () => {
    setEditingAssetId(null);
    setAssetForm({ name: '', qty: 1, condition: 'Baik' });
  };

  const getKetuaRtWa = () => {
    const contact = appData.emergencyContacts?.find((c) => String(c.label || '').toLowerCase().includes('ketua rt'));
    if (contact?.phone) return toWaPhone(contact.phone);
    const pengurusRt = appData.pengurus?.find((p) => String(p.role || '').toLowerCase().includes('ketua rt'));
    return pengurusRt?.phone ? toWaPhone(pengurusRt.phone) : '';
  };

  return (
    <ModuleShell title="Aset RT" subtitle="Inventaris & Peminjaman" onBack={onBack}>
      {isAdmin && (
        <form onSubmit={(e) => {
          e.preventDefault();
          const cleanQty = Math.max(1, Number(assetForm.qty || 1));
          if (editingAssetId) {
            if (assetForm.condition === 'Rusak') {
              updateAppData((p) => ({ ...p, assets: p.assets.filter((x) => x.id !== editingAssetId) }));
              resetAssetForm();
              notify('Aset rusak dihapus dari data inventaris');
              return;
            }
            updateAppData((p) => ({ ...p, assets: p.assets.map((x) => (x.id === editingAssetId ? { ...x, name: assetForm.name.trim(), qty: cleanQty, condition: assetForm.condition } : x)) }));
            resetAssetForm();
            notify('Data aset diperbarui');
            return;
          }
          if (assetForm.condition === 'Rusak') {
            return notify('Aset berstatus Rusak tidak disimpan ke inventaris aktif');
          }
          updateAppData((p) => ({ ...p, assets: [...p.assets, { id: Date.now(), name: assetForm.name.trim(), qty: cleanQty, condition: assetForm.condition }] }));
          resetAssetForm();
          notify('Aset ditambahkan');
        }} className="sg-pill rounded-2xl p-3 space-y-2">
          <input required placeholder="Nama aset" value={assetForm.name} onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 w-full outline-none" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={1} value={assetForm.qty} onChange={(e) => setAssetForm({ ...assetForm, qty: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 outline-none" />
            <select value={assetForm.condition} onChange={(e) => setAssetForm({ ...assetForm, condition: e.target.value })} className="sg-pill rounded-xl px-2.5 py-1.5 outline-none"><option>Baik</option><option>Rusak</option></select>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 sg-card-sky text-white py-2 rounded-full text-xs font-bold">{editingAssetId ? 'Simpan Aset' : '+ Simpan Aset'}</button>
            {editingAssetId && <button type="button" onClick={resetAssetForm} className="sg-btn px-3.5 py-2 rounded-full text-xs font-bold">Batal</button>}
          </div>
        </form>
      )}
      {appData.assets.length === 0 ? <p className="text-xs text-center text-[#6B7678] py-4">Daftar aset RT masih kosong. Silakan diisi oleh Admin.</p> : appData.assets.map((a) => (
        <div key={a.id} className="sg-pill rounded-2xl p-3 flex justify-between items-center gap-2 text-xs">
          <div><b>{a.name}</b><p className="text-[10px] text-[#6B7678]">Jumlah: {a.qty}</p></div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold">{a.condition}</span>
            {isAdmin && (
              <button type="button" onClick={() => { setEditingAssetId(a.id); setAssetForm({ name: a.name || '', qty: a.qty || 1, condition: a.condition || 'Baik' }); }} className="sg-btn w-7 h-7 rounded-full flex items-center justify-center text-[#639AB8]" aria-label="Edit aset"><Edit3 className="w-3.5 h-3.5" /></button>
            )}
          </div>
        </div>
      ))}
      <form onSubmit={(e) => {
        e.preventDefault();
        const newLoan = { id: `ln-${Date.now()}`, ...loanForm, status: 'Tunggu' };
        updateAppData((p) => ({ ...p, assetLoans: [newLoan, ...p.assetLoans] }));
        const waPhone = `6285226896872`;
        const msg = `Halo Ketua RT 01 / RW 02 Mijen,\nPengajuan pinjaman aset:\n- Peminjam: ${loanForm.borrower}\n- Aset: ${loanForm.assetName}\n- Tanggal: ${loanForm.date}`;
        if (waPhone) {
          window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank');
        } else {
          notify('Pinjaman tercatat; nomor WA Ketua RT belum diisi');
        }
        setLoanForm({ borrower: '', assetName: '', date: '' });
      }} className="sg-pill rounded-2xl p-3 space-y-2">
        <p className="text-[11px] font-extrabold">Form Pengajuan Pinjaman Aset</p>
        <input required placeholder="Nama Peminjam" value={loanForm.borrower} onChange={(e) => setLoanForm({ ...loanForm, borrower: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 w-full outline-none" />
        <input required placeholder="Nama Aset yang dipinjam" value={loanForm.assetName} onChange={(e) => setLoanForm({ ...loanForm, assetName: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 w-full outline-none" />
        <input type="date" required value={loanForm.date} onChange={(e) => setLoanForm({ ...loanForm, date: e.target.value })} className="sg-pill rounded-xl px-3 py-1.5 w-full outline-none" />
        <button type="submit" className="w-full sg-btn py-2 rounded-full text-xs font-bold text-[#639AB8]">Ajukan Pinjaman ke WA Ketua RT</button>
      </form>
    </ModuleShell>
  );
}

function GalleryModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('24 Des 2026');
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);

  const CLOUD_NAME = 'jb67fgcm';
  const UPLOAD_PRESET = 'senggreng_presset';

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

    const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    });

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
          <p className="text-xs font-extrabold text-[#3D4648]">Admin: Upload Foto (Maks. 6 Foto)</p>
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
