import React, { useState, useEffect } from 'react';
import { Wallet, Search, Trophy, Users, BarChart3, Zap, Share2, Copy, CheckCircle2, ChevronRight, Shield } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';

// --- НАСТРОЙКА FIREBASE (Вставь свои данные) ---
// 1. Зайди на [https://console.firebase.google.com/](https://console.firebase.google.com/)
// 2. Создай проект -> Web App -> Скопируй конфиг сюда:
const firebaseConfig = {
  apiKey: "AIzaSy...", 
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.firebasestorage.app",
  messagingSenderId: "123...",
  appId: "1:123..."
};

// Инициализация (с проверкой, чтобы не упало если конфиг пустой)
let app, auth, db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (e) {
  console.warn("Firebase not configured yet.");
}

const appId = 'base-persona-app';

export default function App() {
  const [user, setUser] = useState(null);
  const [dbData, setDbData] = useState({ points: 0, rank: 'Newbie', score: 0, referrals: 0 });
  const [isConnected, setIsConnected] = useState(false);
  const [step, setStep] = useState('welcome');
  const [activeTab, setActiveTab] = useState('main');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // 1. Авторизация
  useEffect(() => {
    if (!auth) { setLoading(false); return; }
    signInAnonymously(auth).catch(console.error);
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) setLoading(false);
    });
  }, []);

  // 2. Синхронизация данных
  useEffect(() => {
    if (!user || !db) return;
    const userRef = doc(db, 'users', user.uid);
    
    const unsub = onSnapshot(userRef, (snap) => {
      if (snap.exists()) {
        setDbData(snap.data());
      } else {
        setDoc(userRef, { points: 0, rank: 'Newbie', score: 0, referrals: 0 });
      }
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  // 3. Telegram Init
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
      window.Telegram.WebApp.setHeaderColor('#0052FF');
    }
  }, []);

  const startAnalysis = () => {
    setStep('scanning');
    setTimeout(async () => {
      if (user && db) {
        await updateDoc(doc(db, 'users', user.uid), {
          points: (dbData.points || 0) + 500,
          rank: 'Base OG',
          score: 850
        });
      }
      setStep('result');
    }, 2500);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(`https://t.me/base_bot?start=${user?.uid}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // --- RENDERERS ---

  const renderWelcome = () => (
    <div className="flex flex-col items-center text-center px-6 pt-12 animate-in">
      <div className="w-24 h-24 bg-[#0052FF] rounded-[24px] flex items-center justify-center shadow-xl rotate-6 mb-10">
        <Wallet size={40} className="text-white" />
      </div>
      <h1 className="text-4xl font-black mb-4 italic tracking-tighter uppercase">
        Base <span className="text-[#0052FF]">Persona</span>
      </h1>
      <p className="text-slate-500 mb-10 font-medium">
        Твой ончейн-паспорт в сети Base. Узнай свой ранг.
      </p>
      <button 
        onClick={() => setIsConnected(true)}
        className="w-full bg-[#0052FF] text-white py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
      >
        {!isConnected ? <><Wallet /> Connect Wallet</> : 'Wallet Connected'}
      </button>
      {isConnected && (
        <button onClick={startAnalysis} className="mt-4 w-full bg-slate-900 text-white py-4 rounded-2xl font-bold active:scale-95 transition-transform">
          Start Analysis
        </button>
      )}
    </div>
  );

  const renderScanning = () => (
    <div className="flex flex-col items-center justify-center py-24 animate-in">
      <div className="relative w-24 h-24 mb-8">
        <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-[#0052FF] rounded-full border-t-transparent animate-spin"></div>
        <BarChart3 className="absolute inset-0 m-auto text-[#0052FF]" />
      </div>
      <h2 className="text-2xl font-bold">Indexing Base...</h2>
    </div>
  );

  const renderMain = () => (
    <div className="p-4 space-y-4 animate-in pb-24">
      <div className="bg-[#0052FF] text-white p-6 rounded-[32px] shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <span className="bg-white/20 text-[10px] font-black px-2 py-1 rounded uppercase">{dbData.rank}</span>
          <h2 className="text-5xl font-black italic mt-2 uppercase">Master</h2>
        </div>
        <Trophy className="absolute top-6 right-6 text-white/20" size={64} />
      </div>
      
      <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex justify-between items-center">
        <div>
          <p className="font-bold text-slate-900">Base Points</p>
          <p className="text-xs text-slate-400 uppercase font-bold">Balance</p>
        </div>
        <p className="text-3xl font-black text-[#0052FF]">{dbData.points}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm font-bold text-sm flex flex-col items-center gap-2">
          <Share2 className="text-blue-500" /> Share
        </button>
        <button className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm font-bold text-sm flex flex-col items-center gap-2">
          <Users className="text-purple-500" /> Friends
        </button>
      </div>
    </div>
  );

  const renderFriends = () => (
    <div className="p-4 animate-in">
      <div className="bg-white p-6 rounded-[32px] border border-slate-100 text-center mb-4">
        <Users size={48} className="mx-auto text-purple-500 mb-4" />
        <h3 className="text-xl font-bold">Invite Friends</h3>
        <p className="text-slate-400 text-sm mb-4">Get 10% from their mining.</p>
        <button onClick={copyLink} className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold flex justify-center gap-2">
          {copied ? <CheckCircle2 /> : <Copy />} Copy Link
        </button>
      </div>
    </div>
  );

  if (loading) return <div className="h-screen flex items-center justify-center font-bold text-[#0052FF]">LOADING...</div>;

  return (
    <div className="min-h-screen font-sans flex flex-col items-center max-w-md mx-auto bg-[#F8FAFC]">
      <header className="w-full p-6 flex justify-between items-center">
        <span className="font-black italic text-lg tracking-tighter">BASE</span>
        {isConnected && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>}
      </header>

      <main className="w-full flex-1">
        {step === 'welcome' && renderWelcome()}
        {step === 'scanning' && renderScanning()}
        {step === 'result' && activeTab === 'main' && renderMain()}
        {activeTab === 'friends' && renderFriends()}
      </main>

      {step === 'result' && (
        <nav className="fixed bottom-6 w-[90%] max-w-md bg-white/90 backdrop-blur border border-white/20 rounded-[32px] p-2 flex justify-around shadow-2xl z-50">
          <button onClick={() => setActiveTab('main')} className={`p-4 rounded-[24px] ${activeTab === 'main' ? 'bg-[#0052FF] text-white' : 'text-slate-300'}`}><BarChart3 /></button>
          <button onClick={() => setActiveTab('friends')} className={`p-4 rounded-[24px] ${activeTab === 'friends' ? 'bg-[#0052FF] text-white' : 'text-slate-300'}`}><Users /></button>
          <button onClick={() => setActiveTab('earn')} className={`p-4 rounded-[24px] ${activeTab === 'earn' ? 'bg-[#0052FF] text-white' : 'text-slate-300'}`}><Zap /></button>
        </nav>
      )}
    </div>
  );
}
