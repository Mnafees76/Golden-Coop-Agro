import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  PieChart,
  Bird,
  ShoppingBasket,
  Wheat,
  Syringe,
  IdCard,
  Users, // Workers List tab ke liye icon
  QrCode,
  ClipboardCheck,
  Coins,
  Printer,
  CalendarDays,
  Menu,
  X,
  Camera,
  Trash2,
  FileSpreadsheet,
  Volume2,
  Flashlight,
  Lock,
  Unlock,
} from 'lucide-react';
import QRCodeLib from 'qrcode';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';

const FIXED_SHIFT = '08:00 AM - 05:00 PM';
const SHIFT_OUT_HOUR = 17; // 05:00 PM (24-hour format)
const STORAGE_KEY = 'golden_coop_agro_v1';
const LOGO_URL =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbXX-DfGL6Rp1XsO9XkhDx7vlhkgNN0LVJlkLWo1Omfw&s=10';

const EMPTY_DB = {
  flock: [],
  eggs: [],
  feeds: [],
  healthLogs: [],
  vaccinations: [],
  workers: [],
  attendance: [],
  finance: [],
};

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function formatDayName(isoDate) {
  if (!isoDate) return '--';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '--';
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

function makeAvatar(name = 'W') {
  const letter = encodeURIComponent((name.trim()[0] || 'W').toUpperCase());
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="140"><rect width="100%" height="100%" fill="%23d1fae5"/><text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-size="52" font-family="sans-serif" fill="%23065f46">${letter}</text></svg>`;
}

function WhiteHenLogo() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="w-12 h-12 text-white" // Fallback murghi logo ka size
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Farm Hen Logo"
    >
      <path
        d="M36 11c0-2.5 2-4.5 4.2-4.5 1.5 0 2.8.8 3.5 2 .7-1.2 2-2 3.5-2 2.2 0 4 1.8 4 4 0 1.4-.7 2.6-1.8 3.4l-13.4-2.9z"
        fill="#f87171"
      />
      <path d="M51 17l7 3-7 3.5V17z" fill="#fbbf24" />
      <path d="M51 23.5c0 2.5-1.5 4.2-3.2 4.2-1.2 0-2-.8-2-1.8 0-1.2 1.2-2.4 5.2-2.4z" fill="#ef4444" />
      <path
        d="M44 12c4.2 0 7.5 3.2 7.5 7.5 0 2.2-.8 4.1-2.2 5.5 2.4 3.4 3.7 7.6 3.7 12.2 0 8.8-6.4 13.8-15.2 13.8h-1.8v5.5h3.5v2.5H27v-2.5h3.5V51H26c-4.8 0-8.6-1.6-11.5-4.4-2.5-2.4-4-5.2-6.5-6.6-1.8-1-2.5-2.4-1.5-3.8 1.5-2.2 4.4-3.3 5.5-5.6 1.5-3.1 2.2-6.6 3.4-9.8 1.1-3 3.4-4.2 5.5-2.4 1.4 1.2 2.3 2.5 3.6 2.1 2.3-.7 4.4-3.3 6.8-5.4C37.2 13.4 40.4 12 44 12z"
        fill="currentColor"
      />
      <path
        d="M25 34c4.5-2.8 11.5-2.6 16.5.8-2.4 5.2-8.2 8.2-14.2 7.4-2.6-.3-4.2-2.2-2.3-8.2z"
        fill="#065f46"
        fillOpacity="0.28"
      />
      <circle cx="46.5" cy="18.2" r="1.6" fill="#022c22" />
    </svg>
  );
}

function drawRoundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function playScanBeep(type = 'success', enabled = true) {
  if (!enabled) return;
  if (type === 'already') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const beep = (freq, start, duration, gainVal = 0.12) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(gainVal, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.015);
    };

    if (type === 'success') {
      beep(1250, now, 0.085, 0.13);
    } else if (type === 'out') {
      beep(1250, now, 0.07, 0.12);
      beep(1450, now + 0.1, 0.07, 0.12);
    } else {
      beep(320, now, 0.14, 0.12);
    }

    setTimeout(() => ctx.close().catch(() => {}), 400);
  } catch (_) {}
}

function WorkerQrCanvas({ value, canvasRef }) {
  const localRef = useRef(null);
  const targetRef = canvasRef || localRef;

  useEffect(() => {
    if (!targetRef.current || !value) return;
    QRCodeLib.toCanvas(
      targetRef.current,
      String(value).trim().toUpperCase(),
      {
        width: 240,
        margin: 4,
        errorCorrectionLevel: 'M',
        color: { dark: '#000000', light: '#ffffff' },
      },
      () => {}
    );
  }, [value, targetRef]);

  return <canvas ref={targetRef} className="block w-20 h-20 sm:w-24 sm:h-24" />;
}

function loadEmptyFirstDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_DB };
    const p = JSON.parse(raw);
    return {
      flock: Array.isArray(p.flock) ? p.flock : [],
      eggs: Array.isArray(p.eggs) ? p.eggs : [],
      feeds: Array.isArray(p.feeds) ? p.feeds : [],
      healthLogs: Array.isArray(p.healthLogs) ? p.healthLogs : [],
      vaccinations: Array.isArray(p.vaccinations) ? p.vaccinations : [],
      workers: Array.isArray(p.workers) ? p.workers : [],
      attendance: Array.isArray(p.attendance) ? p.attendance : [],
      finance: Array.isArray(p.finance) ? p.finance : [],
    };
  } catch (_) {
    return { ...EMPTY_DB };
  }
}

export default function App() {
  const [db, setDb] = useState(loadEmptyFirstDB);
  const [tab, setTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [allowEarlyOut, setAllowEarlyOut] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [toast, setToast] = useState('');
  const [printMode, setPrintMode] = useState(null);
  const [reportModal, setReportModal] = useState({ open: false, mode: 'daily', value: todayISO() });

  const [attFilterDate, setAttFilterDate] = useState('');
  const [attSearch, setAttSearch] = useState('');
  const [workerSearch, setWorkerSearch] = useState(''); // Workers List page par search ke liye

  const [flockForm, setFlockForm] = useState({ shed: '', breed: '', layers: '', other: '', otherType: 'Growers / Chicks' });
  const [eggForm, setEggForm] = useState({ date: todayISO(), shift: 'Morning', count: '', broken: '0' });
  const [feedForm, setFeedForm] = useState({ type: '', formula: '', qty: '', stockDays: '' });
  const [healthForm, setHealthForm] = useState({ shed: '', mortality: '', water: '', temp: '', humidity: '' });
  const [vacForm, setVacForm] = useState({ name: '', shed: '', nextDate: todayISO() });
  const [workerForm, setWorkerForm] = useState({ name: '', role: '', phone: '', nic: '', address: '', photo: '' });
  const [selectedCardId, setSelectedCardId] = useState('');
  const [scanInput, setScanInput] = useState('');
  const [scanFeedback, setScanFeedback] = useState(null);
  const [finForm, setFinForm] = useState({ type: 'income', desc: '', amount: '' });

  const scannerRef = useRef(null);
  const qrCanvasRef = useRef(null);
  const lastScanRef = useRef({ code: '', time: 0 });
  const processingScanRef = useRef(false);
  const scanResultRef = useRef(null);
  const allowEarlyOutRef = useRef(allowEarlyOut);
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    allowEarlyOutRef.current = allowEarlyOut;
  }, [allowEarlyOut]);

  const notify = (msg) => {
    setToast(msg);
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (_) {
      notify('Storage limit reached. Remove large photos or connect backend.');
    }
  }, [db]);

  useEffect(() => {
    if (!selectedCardId && db.workers.length > 0) {
      setSelectedCardId(db.workers[0].id);
    }
  }, [db.workers, selectedCardId]);

  useEffect(() => {
    const onAfterPrint = () => setPrintMode(null);
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch (_) {}
    }
    setTorchOn(false);
    setCameraActive(false);
  };

  const toggleTorch = async () => {
    if (!scannerRef.current || !cameraActive) return;
    try {
      const next = !torchOn;
      await scannerRef.current.applyVideoConstraints({
        advanced: [{ torch: next }],
      });
      setTorchOn(next);
    } catch (_) {
      notify('Flashlight is not supported on this camera.');
    }
  };

  useEffect(() => {
    if (tab !== 'attendance') stopScanner();
  }, [tab]);

  const today = todayISO();
  const monthPrefix = today.slice(0, 7);

  const stats = useMemo(() => {
    const todayEggsList = db.eggs.filter((e) => e.date === today);
    const morningEggs = todayEggsList.filter((e) => e.shift === 'Morning').reduce((s, e) => s + Number(e.count || 0), 0);
    const eveningEggs = todayEggsList.filter((e) => e.shift === 'Evening').reduce((s, e) => s + Number(e.count || 0), 0);
    const brokenEggs = todayEggsList.reduce((s, e) => s + Number(e.broken || 0), 0);
    const todayEggs = morningEggs + eveningEggs;
    const monthEggs = db.eggs.filter((e) => String(e.date || '').startsWith(monthPrefix)).reduce((s, e) => s + Number(e.count || 0), 0);

    const layers = db.flock.reduce((s, f) => s + Number(f.layers || 0), 0);
    const other = db.flock.reduce((s, f) => s + Number(f.other || 0), 0);
    const totalBirds = layers + other;
    const henDay = layers > 0 ? ((todayEggs / layers) * 100).toFixed(1) : '0.0';

    const todayMort = db.healthLogs.filter((h) => h.date === today).reduce((s, h) => s + Number(h.mortality || 0), 0);
    const mortRate = totalBirds > 0 ? ((todayMort / totalBirds) * 100).toFixed(2) : '0.00';

    const presentToday = new Set(db.attendance.filter((a) => a.date === today).map((a) => a.id)).size;
    const income = db.finance.filter((f) => f.type === 'income').reduce((s, f) => s + Number(f.amount || 0), 0);
    const expense = db.finance.filter((f) => f.type === 'expense').reduce((s, f) => s + Number(f.amount || 0), 0);
    const net = income - expense;
    const costPerEgg = monthEggs > 0 ? (expense / monthEggs).toFixed(1) : '0.0';

    return {
      morningEggs,
      eveningEggs,
      brokenEggs,
      todayEggs,
      monthEggs,
      layers,
      other,
      totalBirds,
      henDay,
      todayMort,
      mortRate,
      presentToday,
      income,
      expense,
      net,
      costPerEgg,
    };
  }, [db, today, monthPrefix]);

  const activeCardWorker = db.workers.find((w) => w.id === selectedCardId) || db.workers[0] || null;
  const activeCardAttendance = activeCardWorker
    ? db.attendance.find((a) => a.id === activeCardWorker.id && a.date === today)
    : null;

  const handleScanCode = (rawId) => {
    if (processingScanRef.current) return;
    processingScanRef.current = true;

    try {
      const id = String(rawId || '')
        .trim()
        .toUpperCase()
        .replace(/^ID:/, '');
      const worker = db.workers.find((w) => w.id === id);

      if (!worker) {
        playScanBeep('error', soundEnabled);
        setScanFeedback({ ok: false, tone: 'error', text: `Card "${id}" is not registered.` });
        return;
      }

      const nowMs = Date.now();
      if (lastScanRef.current.code === id && nowMs - lastScanRef.current.time < 8000) {
        return;
      }

      const now = new Date(nowMs);
      const timeLabel = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      const earlyOverride = allowEarlyOutRef.current;

      scanResultRef.current = null;

      setDb((prev) => {
        const idx = prev.attendance.findIndex((a) => a.id === id && a.date === today);

        if (idx === -1) {
          const entry = {
            id: worker.id,
            name: worker.name,
            date: today,
            shift: FIXED_SHIFT,
            morningIn: timeLabel,
            eveningOut: '',
          };
          scanResultRef.current = { type: 'in', timeLabel };
          return { ...prev, attendance: [entry, ...prev.attendance] };
        }

        const existing = prev.attendance[idx];
        if (!existing.eveningOut) {
          if (now.getHours() < SHIFT_OUT_HOUR && !earlyOverride) {
            scanResultRef.current = { type: 'early_out', timeLabel };
            return prev;
          }
          const next = [...prev.attendance];
          next[idx] = { ...existing, eveningOut: timeLabel };
          scanResultRef.current = { type: 'out', timeLabel, overrideUsed: earlyOverride };
          return { ...prev, attendance: next };
        }

        scanResultRef.current = { type: 'already', timeLabel: existing.eveningOut };
        return prev;
      });

      const res = scanResultRef.current;
      if (!res) return;

      lastScanRef.current = { code: id, time: nowMs };

      if (res.type === 'in') {
        playScanBeep('success', soundEnabled);
        setScanFeedback({
          ok: true,
          tone: 'ok',
          text: `Attendance marked for ${worker.name} (${worker.id}) — Morning In (${res.timeLabel}).`,
        });
      } else if (res.type === 'out') {
        if (res.overrideUsed) {
          allowEarlyOutRef.current = false;
          setAllowEarlyOut(false);
        }
        playScanBeep('out', soundEnabled);
        setScanFeedback({
          ok: true,
          tone: 'ok',
          text: `Attendance marked for ${worker.name} (${worker.id}) — Evening Out (${res.timeLabel})${res.overrideUsed ? ' [Early Exit Approved]' : ''}.`,
        });
      } else if (res.type === 'early_out') {
        playScanBeep('error', soundEnabled);
        setScanFeedback({
          ok: false,
          tone: 'warn',
          text: `Early exit blocked for ${worker.name} (${worker.id}). Turn on "Allow Early Out" before 05:00 PM.`,
        });
      } else {
        playScanBeep('already', soundEnabled);
        setScanFeedback({
          ok: true,
          tone: 'warn',
          text: `Today's attendance is already completed for ${worker.name} (${worker.id}).`,
        });
      }
    } finally {
      setTimeout(() => {
        processingScanRef.current = false;
      }, 250);
    }
  };

  const startCameraScanner = async () => {
    if (!window.isSecureContext && window.location.hostname !== 'localhost') {
      playScanBeep('error', soundEnabled);
      setScanFeedback({ ok: false, tone: 'error', text: 'HTTPS or localhost is required for camera scanning.' });
      return;
    }
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('qr-reader', {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          useBarCodeDetectorIfSupported: true,
          verbose: false,
        });
      }
      if (scannerRef.current.isScanning) return;
      await scannerRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 20,
          disableFlip: false,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
            const size = Math.max(200, Math.min(420, Math.floor(minEdge * 0.72)));
            return { width: size, height: size };
          },
          videoConstraints: {
            facingMode: 'environment',
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            focusMode: { ideal: 'continuous' },
          },
        },
        (decodedText) => {
          if (processingScanRef.current) return;
          handleScanCode(decodedText);
        },
        () => {}
      );
      setCameraActive(true);
      setScanFeedback({ ok: true, tone: 'ok', text: 'Fast camera active. Ready to scan QR codes quickly even from a distance.' });
    } catch (_) {
      playScanBeep('error', soundEnabled);
      setScanFeedback({ ok: false, tone: 'error', text: 'Camera permission denied or unavailable.' });
    }
  };

  const downloadCardPng = async () => {
    if (!activeCardWorker) return;
    const cw = 640;
    const ch = 404;
    const canvas = document.createElement('canvas');
    canvas.width = cw * 2 + 32;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const g1 = ctx.createLinearGradient(0, 0, cw, ch);
    g1.addColorStop(0, '#022c22');
    g1.addColorStop(1, '#065f46');
    ctx.fillStyle = g1;
    drawRoundRect(ctx, 0, 0, cw, ch, 24);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('GOLDEN COOP AGRO', 24, 42);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(activeCardWorker.id, cw - 130, 42);

    const photoSrc = activeCardWorker.photo || makeAvatar(activeCardWorker.name);
    const photoImg = new Image();
    if (!photoSrc.startsWith('data:')) photoImg.crossOrigin = 'anonymous';
    photoImg.src = photoSrc;
    await new Promise((res) => {
      photoImg.onload = res;
      photoImg.onerror = res;
    });

    ctx.save();
    drawRoundRect(ctx, 24, 72, 136, 176, 18);
    ctx.clip();
    if (photoImg.complete && photoImg.naturalWidth > 0) ctx.drawImage(photoImg, 24, 72, 136, 176);
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(activeCardWorker.name, 182, 108);
    ctx.fillStyle = '#fde68a';
    ctx.font = '18px sans-serif';
    ctx.fillText(activeCardWorker.role, 182, 140);
    ctx.fillStyle = '#d1fae5';
    ctx.font = '17px monospace';
    ctx.fillText(`Phone: ${activeCardWorker.phone}`, 182, 174);
    ctx.fillText(`NIC: ${activeCardWorker.nic || '--'}`, 182, 206);
    ctx.font = '15px sans-serif';
    ctx.fillText(`Address: ${activeCardWorker.address || '--'}`, 182, 238, cw - 206);

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '15px monospace';
    ctx.fillText(`${FIXED_SHIFT}  •  Malir, Karachi`, 24, ch - 24);

    const bx = cw + 32;
    const g2 = ctx.createLinearGradient(bx, 0, bx + cw, ch);
    g2.addColorStop(0, '#0f172a');
    g2.addColorStop(1, '#064e3b');
    ctx.fillStyle = g2;
    drawRoundRect(ctx, bx, 0, cw, ch, 24);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('ATTENDANCE QR • BACK', bx + 24, 44);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(activeCardWorker.name, bx + 24, 112);
    ctx.fillStyle = '#fde68a';
    ctx.font = '17px monospace';
    ctx.fillText(FIXED_SHIFT, bx + 24, 148);
    ctx.fillStyle = '#d1fae5';
    ctx.font = '16px monospace';
    ctx.fillText(
      `In: ${activeCardAttendance?.morningIn || '--:--'}  |  Out: ${activeCardAttendance?.eveningOut || '--:--'}`,
      bx + 24,
      182
    );

    if (qrCanvasRef.current) {
      ctx.fillStyle = '#ffffff';
      drawRoundRect(ctx, bx + cw - 224, 76, 196, 196, 18);
      ctx.fill();
      ctx.drawImage(qrCanvasRef.current, bx + cw - 212, 88, 172, 172);
    }

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '15px sans-serif';
    ctx.fillText('If found, please return to Golden Coop Agro.', bx + 24, ch - 24);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${activeCardWorker.id}-nic-card.png`;
    a.click();
    notify('NIC Card PNG downloaded.');
  };

  const addFlock = (e) => {
    e.preventDefault();
    const shed = flockForm.shed.trim();
    const item = {
      id: Date.now(),
      shed,
      breed: flockForm.breed.trim(),
      layers: Math.max(0, Number(flockForm.layers) || 0),
      other: Math.max(0, Number(flockForm.other) || 0),
      otherType: flockForm.otherType,
    };
    setDb((prev) => {
      const idx = prev.flock.findIndex((f) => f.shed.toLowerCase() === shed.toLowerCase());
      const nextFlock = [...prev.flock];
      if (idx >= 0) nextFlock[idx] = { ...nextFlock[idx], ...item };
      else nextFlock.push(item);
      return { ...prev, flock: nextFlock };
    });
    setFlockForm({ shed: '', breed: '', layers: '', other: '', otherType: 'Growers / Chicks' });
    notify('Shed saved.');
  };

  const addEgg = (e) => {
    e.preventDefault();
    setDb((prev) => ({
      ...prev,
      eggs: [
        {
          id: Date.now(),
          date: eggForm.date,
          shift: eggForm.shift,
          count: Math.max(0, Number(eggForm.count) || 0),
          broken: Math.max(0, Number(eggForm.broken) || 0),
        },
        ...prev.eggs,
      ],
    }));
    setEggForm((p) => ({ ...p, count: '', broken: '0' }));
    notify('Egg record saved.');
  };

  const addFeed = (e) => {
    e.preventDefault();
    setDb((prev) => ({
      ...prev,
      feeds: [
        {
          id: Date.now(),
          date: today,
          type: feedForm.type.trim(),
          formula: feedForm.formula.trim(),
          qty: feedForm.qty.trim(),
          stockDays: Math.max(0, Number(feedForm.stockDays) || 0),
        },
        ...prev.feeds,
      ],
    }));
    setFeedForm({ type: '', formula: '', qty: '', stockDays: '' });
    notify('Feed entry saved.');
  };

  const addHealth = (e) => {
    e.preventDefault();
    setDb((prev) => ({
      ...prev,
      healthLogs: [
        {
          id: Date.now(),
          date: today,
          shed: healthForm.shed.trim(),
          mortality: Math.max(0, Number(healthForm.mortality) || 0),
          water: Math.max(0, Number(healthForm.water) || 0),
          temp: healthForm.temp || '--',
          humidity: healthForm.humidity || '--',
        },
        ...prev.healthLogs,
      ],
    }));
    setHealthForm({ shed: '', mortality: '', water: '', temp: '', humidity: '' });
    notify('Health log saved.');
  };

  const addVaccine = (e) => {
    e.preventDefault();
    setDb((prev) => ({
      ...prev,
      vaccinations: [
        { id: Date.now(), name: vacForm.name.trim(), shed: vacForm.shed.trim(), nextDate: vacForm.nextDate },
        ...prev.vaccinations,
      ],
    }));
    setVacForm({ name: '', shed: '', nextDate: today });
    notify('Vaccination scheduled.');
  };

  const onPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      notify('Image must be under 1MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setWorkerForm((p) => ({ ...p, photo: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const addWorker = (e) => {
    e.preventDefault();
    const allIds = [...db.workers.map((w) => w.id), ...db.attendance.map((a) => a.id)];
    const maxNum = allIds.reduce((m, wid) => {
      const n = parseInt(String(wid).replace('EMP-', ''), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 100);
    const id = `EMP-${maxNum + 1}`;
    const name = workerForm.name.trim();
    const newWorker = {
      id,
      name,
      role: workerForm.role.trim(),
      phone: workerForm.phone.trim(),
      nic: workerForm.nic.trim(),
      address: workerForm.address.trim(),
      timing: FIXED_SHIFT,
      photo: workerForm.photo || makeAvatar(name),
    };
    setDb((prev) => ({ ...prev, workers: [...prev.workers, newWorker] }));
    setSelectedCardId(id);
    setWorkerForm({ name: '', role: '', phone: '', nic: '', address: '', photo: '' });
    notify(`Worker ${id} registered. List "Workers List" tab mein dekhein.`);
  };

  const addFinance = (e) => {
    e.preventDefault();
    setDb((prev) => ({
      ...prev,
      finance: [
        { id: Date.now(), date: today, type: finForm.type, desc: finForm.desc.trim(), amount: Math.max(0, Number(finForm.amount) || 0) },
        ...prev.finance,
      ],
    }));
    setFinForm({ type: 'income', desc: '', amount: '' });
    notify('Finance entry saved.');
  };

  const openReport = (mode) => {
    setReportModal({ open: true, mode, value: mode === 'daily' ? today : monthPrefix });
  };

  const triggerPrint = (mode) => {
    setPrintMode(mode);
    setTimeout(() => window.print(), 80);
  };

  const reportData = useMemo(() => {
    const match = (d) => (reportModal.mode === 'daily' ? d === reportModal.value : String(d || '').startsWith(reportModal.value));
    const eggs = db.eggs.filter((e) => match(e.date));
    const feeds = db.feeds.filter((f) => match(f.date));
    const health = db.healthLogs.filter((h) => match(h.date));
    const finance = db.finance.filter((f) => match(f.date));
    const goodEggs = eggs.reduce((s, e) => s + Number(e.count || 0), 0);
    const brokenEggs = eggs.reduce((s, e) => s + Number(e.broken || 0), 0);
    const mortality = health.reduce((s, h) => s + Number(h.mortality || 0), 0);
    const water = health.reduce((s, h) => s + Number(h.water || 0), 0);
    const income = finance.filter((f) => f.type === 'income').reduce((s, f) => s + Number(f.amount || 0), 0);
    const expense = finance.filter((f) => f.type === 'expense').reduce((s, f) => s + Number(f.amount || 0), 0);
    return { eggs, feeds, health, finance, goodEggs, brokenEggs, mortality, water, income, expense, net: income - expense };
  }, [db, reportModal]);

  const exportCSV = () => {
    const rows = [
      ['Section', 'Date', 'Label', 'Value1', 'Value2'],
      ...reportData.eggs.map((e) => ['Eggs', e.date, e.shift, e.count, e.broken || 0]),
      ...reportData.finance.map((f) => ['Finance', f.date, f.type, f.desc, f.amount]),
      ...reportData.health.map((h) => ['Health', h.date, h.shed, h.mortality, h.water]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `golden-coop-${reportModal.mode}-${reportModal.value}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('CSV downloaded.');
  };

  // Sidebar ke tabs ki list — Workers List alag tab ke tor par shamil hai
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: PieChart },
    { id: 'flock', label: 'Flock Data', icon: Bird },
    { id: 'eggs', label: 'Egg Records', icon: ShoppingBasket },
    { id: 'feed', label: 'Feed & Formula', icon: Wheat },
    { id: 'health', label: 'Health & Env', icon: Syringe },
    { id: 'workers', label: 'Workers & Cards', icon: IdCard },
    { id: 'workers_list', label: 'Workers List', icon: Users },
    { id: 'attendance', label: 'Scan & Attendance', icon: QrCode },
    { id: 'attendance_log', label: 'Attendance Log', icon: ClipboardCheck },
    { id: 'finance', label: 'Profit & Loss', icon: Coins },
  ];

  return (
    <div
      className={`min-h-dvh w-full flex overflow-x-hidden bg-slate-100 text-slate-800 ${
        printMode === 'card' ? 'print-card' : ''
      } ${printMode === 'daily' || printMode === 'monthly' ? 'print-report' : ''}`}
    >
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 10mm;
          }
          html, body, #root {
            height: auto !important;
            overflow: visible !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-card * {
            visibility: hidden !important;
          }
          .print-card #id-card-box,
          .print-card #id-card-box * {
            visibility: visible !important;
          }
          .print-card #id-card-box {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            box-shadow: none !important;
          }
          .print-report * {
            visibility: hidden !important;
          }
          .print-report #printable-report,
          .print-report #printable-report * {
            visibility: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-report #printable-report {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            box-shadow: none !important;
            border: none !important;
          }
          .print-report .no-print,
          .print-report aside,
          .print-report header {
            display: none !important;
          }
          .print-report .print-page-break {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/50 z-30 lg:hidden" />
      )}

      {/* SIDEBAR WIDTH (w): Desktop par lg:w-60 kar diya gaya hai (apne hisaab se w-56 ya w-64 karein) */}
      <aside
        className={`fixed lg:sticky lg:top-0 min-h-dvh w-[78vw] max-w-72 lg:w-60 shrink-0 bg-emerald-950 text-white flex flex-col transition-transform duration-200 z-40 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="p-3.5 sm:p-4 text-center border-b border-emerald-800/80 relative">
              <button
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                className="lg:hidden absolute top-3 right-3 text-emerald-300 p-1"
              >
                <X className="w-5 h-5" />
              </button>
              {/* SIDEBAR LOGO SIZE: w-20 h-20 bara kar diya gaya hai (apne hisaab se w-16 h-16 ya w-24 h-24 karein) */}
              <div className="w-20 h-20 rounded-2xl bg-emerald-900 border-2 border-amber-300/80 flex items-center justify-center mx-auto mb-2 overflow-hidden shadow-md">
                <img
                  src={LOGO_URL}
                  alt="Golden Coop Agro Logo"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.nextElementSibling;
                    if (fallback) fallback.classList.remove('hidden');
                  }}
                />
                <div className="hidden">
                  <WhiteHenLogo />
                </div>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-yellow-300">Golden Coop Agro</h1>
            </div>
            <nav className="mt-2 px-2 pb-3 space-y-0.5 text-sm">
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    setTab(id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition text-left ${
                    tab === id ? 'bg-emerald-600 text-white font-semibold' : 'text-emerald-100 hover:bg-emerald-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-3 sm:px-6 py-3 flex flex-col xl:flex-row xl:justify-between xl:items-center gap-3 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden shrink-0 p-2.5 rounded-xl border border-slate-200 active:scale-95"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-emerald-950 truncate">
                {navItems.find((n) => n.id === tab)?.label}
              </h2>
              <p className="text-[11px] text-slate-500">{today}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0 -mx-1 px-1">
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              className={`shrink-0 whitespace-nowrap text-xs px-3 py-2 rounded-lg border font-medium flex items-center gap-1.5 ${
                soundEnabled
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" /> {soundEnabled ? 'Beep On' : 'Beep Off'}
            </button>
            <button
              onClick={() => openReport('daily')}
              className="shrink-0 whitespace-nowrap text-xs bg-amber-500 hover:bg-amber-600 text-white font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Daily Report
            </button>
            <button
              onClick={() => openReport('monthly')}
              className="shrink-0 whitespace-nowrap text-xs bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5"
            >
              <CalendarDays className="w-3.5 h-3.5" /> Monthly Report
            </button>
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl text-center sm:text-left no-print">
            {toast}
          </div>
        )}

        <div className="p-3 sm:p-5 lg:p-6 space-y-5 sm:space-y-6 w-full max-w-[1600px] mx-auto">
          {tab === 'dashboard' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                <KPI
                  title="Today's Eggs"
                  value={stats.todayEggs}
                  sub={`AM ${stats.morningEggs} | PM ${stats.eveningEggs} | Broken ${stats.brokenEggs}`}
                />
                <KPI title="Monthly Eggs" value={stats.monthEggs} sub={`Crates (30): ${(stats.monthEggs / 30).toFixed(1)}`} />
                <KPI title="Present Staff" value={stats.presentToday} sub={`Registered: ${db.workers.length}`} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200">
                  <h3 className="font-bold text-slate-800 mb-2">Latest Feed Formula</h3>
                  {db.feeds[0] ? (
                    <div className="text-sm space-y-1">
                      <p className="font-semibold text-emerald-900">{db.feeds[0].type}</p>
                      <p className="text-slate-600 text-xs break-words">{db.feeds[0].formula}</p>
                      <p className="text-slate-500 text-xs">
                        {db.feeds[0].qty} | Stock: {db.feeds[0].stockDays} days
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No feed data entered yet.</p>
                  )}
                </div>
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200">
                  <h3 className="font-bold text-slate-800 mb-2">Health & Next Vaccine</h3>
                  <p className="text-xs text-slate-600 break-words">
                    Env:{' '}
                    {db.healthLogs[0]
                      ? `${db.healthLogs[0].temp}C / ${db.healthLogs[0].humidity}% RH | Water ${db.healthLogs[0].water}L`
                      : 'No health log yet.'}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 break-words">
                    Vaccine:{' '}
                    {db.vaccinations[0]
                      ? `${db.vaccinations[0].name} (${db.vaccinations[0].shed} - ${db.vaccinations[0].nextDate})`
                      : 'No vaccine scheduled.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'flock' && (
            <div className="space-y-5 sm:space-y-6">
              <form
                onSubmit={addFlock}
                className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4"
              >
                <input
                  required
                  placeholder="Shed (e.g. Shed A)"
                  value={flockForm.shed}
                  onChange={(e) => setFlockForm({ ...flockForm, shed: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <input
                  required
                  placeholder="Breed"
                  value={flockForm.breed}
                  onChange={(e) => setFlockForm({ ...flockForm, breed: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Layers"
                  value={flockForm.layers}
                  onChange={(e) => setFlockForm({ ...flockForm, layers: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Other birds"
                  value={flockForm.other}
                  onChange={(e) => setFlockForm({ ...flockForm, other: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <select
                  value={flockForm.otherType}
                  onChange={(e) => setFlockForm({ ...flockForm, otherType: e.target.value })}
                  className="border rounded-xl p-3 text-sm bg-white"
                >
                  <option>Growers / Chicks</option>
                  <option>Resting / Molting</option>
                  <option>Sick / Isolated</option>
                  <option>Cull</option>
                </select>
                <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl py-3 text-sm">
                  Save Shed
                </button>
              </form>
              <DataTable
                headers={['Shed', 'Breed', 'Layers', 'Other', 'Category', 'Total', 'Action']}
                emptyText="No flock entries. Add your first shed above."
                rows={db.flock.map((f) => [
                  f.shed,
                  f.breed,
                  f.layers,
                  f.other,
                  f.otherType,
                  Number(f.layers) + Number(f.other),
                  <DelBtn key={f.id} onClick={() => setDb((p) => ({ ...p, flock: p.flock.filter((x) => x.id !== f.id) }))} />,
                ])}
              />
            </div>
          )}

          {tab === 'eggs' && (
            <div className="space-y-5 sm:space-y-6">
              <form
                onSubmit={addEgg}
                className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4"
              >
                <input
                  required
                  type="date"
                  value={eggForm.date}
                  onChange={(e) => setEggForm({ ...eggForm, date: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <select
                  value={eggForm.shift}
                  onChange={(e) => setEggForm({ ...eggForm, shift: e.target.value })}
                  className="border rounded-xl p-3 text-sm bg-white"
                >
                  <option>Morning</option>
                  <option>Evening</option>
                </select>
                <input
                  required
                  type="number"
                  min="1"
                  placeholder="Good eggs"
                  value={eggForm.count}
                  onChange={(e) => setEggForm({ ...eggForm, count: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Broken"
                  value={eggForm.broken}
                  onChange={(e) => setEggForm({ ...eggForm, broken: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl py-3 text-sm">
                  Save Eggs
                </button>
              </form>
              <DataTable
                headers={['Date', 'Shift', 'Good', 'Crates (30)', 'Broken', 'Action']}
                emptyText="No egg records yet."
                rows={db.eggs.map((e) => [
                  e.date,
                  e.shift,
                  e.count,
                  (Number(e.count) / 30).toFixed(1),
                  e.broken,
                  <DelBtn key={e.id} onClick={() => setDb((p) => ({ ...p, eggs: p.eggs.filter((x) => x.id !== e.id) }))} />,
                ])}
              />
            </div>
          )}

          {tab === 'feed' && (
            <div className="space-y-5 sm:space-y-6">
              <form
                onSubmit={addFeed}
                className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4"
              >
                <input
                  required
                  placeholder="Feed type"
                  value={feedForm.type}
                  onChange={(e) => setFeedForm({ ...feedForm, type: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <input
                  required
                  placeholder="Formula"
                  value={feedForm.formula}
                  onChange={(e) => setFeedForm({ ...feedForm, formula: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <input
                  required
                  placeholder="Quantity"
                  value={feedForm.qty}
                  onChange={(e) => setFeedForm({ ...feedForm, qty: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Stock days"
                  value={feedForm.stockDays}
                  onChange={(e) => setFeedForm({ ...feedForm, stockDays: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl py-3 text-sm">
                  Add Feed
                </button>
              </form>
              <DataTable
                headers={['Date', 'Feed', 'Formula', 'Qty', 'Cover', 'Action']}
                emptyText="No feed entries yet."
                rows={db.feeds.map((f) => [
                  f.date,
                  f.type,
                  f.formula,
                  f.qty,
                  `${f.stockDays}d`,
                  <DelBtn key={f.id} onClick={() => setDb((p) => ({ ...p, feeds: p.feeds.filter((x) => x.id !== f.id) }))} />,
                ])}
              />
            </div>
          )}

          {tab === 'health' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                <form
                  onSubmit={addHealth}
                  className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4"
                >
                  <input
                    required
                    placeholder="Shed"
                    value={healthForm.shed}
                    onChange={(e) => setHealthForm({ ...healthForm, shed: e.target.value })}
                    className="border rounded-xl p-3 text-sm"
                  />
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="Mortality"
                    value={healthForm.mortality}
                    onChange={(e) => setHealthForm({ ...healthForm, mortality: e.target.value })}
                    className="border rounded-xl p-3 text-sm"
                  />
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="Water (L)"
                    value={healthForm.water}
                    onChange={(e) => setHealthForm({ ...healthForm, water: e.target.value })}
                    className="border rounded-xl p-3 text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Temp (C)"
                    value={healthForm.temp}
                    onChange={(e) => setHealthForm({ ...healthForm, temp: e.target.value })}
                    className="border rounded-xl p-3 text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Humidity (%)"
                    value={healthForm.humidity}
                    onChange={(e) => setHealthForm({ ...healthForm, humidity: e.target.value })}
                    className="border rounded-xl p-3 text-sm"
                  />
                  <button className="bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl py-3 text-sm">
                    Save Log
                  </button>
                </form>
                <form
                  onSubmit={addVaccine}
                  className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4"
                >
                  <input
                    required
                    placeholder="Vaccine name"
                    value={vacForm.name}
                    onChange={(e) => setVacForm({ ...vacForm, name: e.target.value })}
                    className="border rounded-xl p-3 text-sm"
                  />
                  <input
                    required
                    placeholder="Shed"
                    value={vacForm.shed}
                    onChange={(e) => setVacForm({ ...vacForm, shed: e.target.value })}
                    className="border rounded-xl p-3 text-sm"
                  />
                  <input
                    required
                    type="date"
                    value={vacForm.nextDate}
                    onChange={(e) => setVacForm({ ...vacForm, nextDate: e.target.value })}
                    className="border rounded-xl p-3 text-sm"
                  />
                  <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl py-3 text-sm">
                    Add Vaccine
                  </button>
                </form>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                <DataTable
                  headers={['Date', 'Shed', 'Mort.', 'Water', 'C/%', 'Del']}
                  emptyText="No health logs."
                  rows={db.healthLogs.map((h) => [
                    h.date,
                    h.shed,
                    h.mortality,
                    h.water,
                    `${h.temp}/${h.humidity}`,
                    <DelBtn key={h.id} onClick={() => setDb((p) => ({ ...p, healthLogs: p.healthLogs.filter((x) => x.id !== h.id) }))} />,
                  ])}
                />
                <DataTable
                  headers={['Vaccine', 'Shed', 'Next Date', 'Del']}
                  emptyText="No vaccine schedule."
                  rows={db.vaccinations.map((v) => [
                    v.name,
                    v.shed,
                    v.nextDate,
                    <DelBtn key={v.id} onClick={() => setDb((p) => ({ ...p, vaccinations: p.vaccinations.filter((x) => x.id !== v.id) }))} />,
                  ])}
                />
              </div>
            </div>
          )}

          {/* WORKERS & CARDS PAGE: Sirf form aur NIC card preview, table yahan se hata di gayi hai */}
          {tab === 'workers' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
                <form
                  onSubmit={addWorker}
                  className="xl:col-span-5 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-4"
                >
                  <h3 className="font-bold text-emerald-950">Register Worker</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <input
                      required
                      placeholder="Full Name"
                      value={workerForm.name}
                      onChange={(e) => setWorkerForm({ ...workerForm, name: e.target.value })}
                      className="border rounded-xl p-3 text-sm"
                    />
                    <input
                      required
                      placeholder="Role"
                      value={workerForm.role}
                      onChange={(e) => setWorkerForm({ ...workerForm, role: e.target.value })}
                      className="border rounded-xl p-3 text-sm"
                    />
                    <input
                      required
                      placeholder="Phone"
                      value={workerForm.phone}
                      onChange={(e) => setWorkerForm({ ...workerForm, phone: e.target.value })}
                      className="border rounded-xl p-3 text-sm"
                    />
                    <input
                      required
                      placeholder="NIC / CNIC (e.g. 42501-1234567-1)"
                      value={workerForm.nic}
                      onChange={(e) => setWorkerForm({ ...workerForm, nic: e.target.value })}
                      className="border rounded-xl p-3 text-sm"
                    />
                    <input
                      required
                      placeholder="Address"
                      value={workerForm.address}
                      onChange={(e) => setWorkerForm({ ...workerForm, address: e.target.value })}
                      className="border rounded-xl p-3 text-sm sm:col-span-2"
                    />
                  </div>
                  <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer">
                    <Camera className="w-4 h-4" /> Upload Photo (Max 1MB)
                    <input type="file" accept="image/*" onChange={onPhotoChange} className="hidden" />
                  </label>
                  <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl text-sm">
                    Register & Generate NIC Card
                  </button>
                </form>

                <div className="xl:col-span-7 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 flex flex-col items-center">
                  {activeCardWorker ? (
                    <>
                      <div id="id-card-box" className="w-full max-w-[440px] space-y-4">
                        <div className="aspect-[1.586/1] w-full rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-900 to-emerald-800 text-white shadow-lg border border-emerald-700/70 flex flex-col justify-between">
                          <div className="px-3.5 py-2 bg-black/25 flex justify-between items-center border-b border-white/10">
                            <div>
                              <div className="text-[11px] sm:text-xs font-extrabold tracking-wide text-yellow-300 leading-tight">
                                Golden Coop Agro
                              </div>
                              <div className="text-[9px] text-emerald-200 leading-tight">Employee NIC Card • Front</div>
                            </div>
                            <span className="text-[9px] bg-amber-400 text-emerald-950 font-bold px-2 py-0.5 rounded-full">
                              {activeCardWorker.id}
                            </span>
                          </div>

                          <div className="px-3.5 py-2 flex items-center gap-3 flex-1 min-h-0">
                            <img
                              src={activeCardWorker.photo || makeAvatar(activeCardWorker.name)}
                              alt={activeCardWorker.name}
                              className="w-16 h-20 sm:w-20 sm:h-24 rounded-lg object-cover border-2 border-amber-300 shrink-0 bg-emerald-900"
                            />
                            <div className="min-w-0 flex-1 text-[10px] sm:text-[11px] leading-snug space-y-0.5">
                              <div className="font-bold text-xs sm:text-sm text-white truncate">{activeCardWorker.name}</div>
                              <div className="text-amber-200 font-medium truncate">{activeCardWorker.role}</div>
                              <div className="text-emerald-100 font-mono truncate">Ph: {activeCardWorker.phone}</div>
                              <div className="text-emerald-100 font-mono truncate">NIC: {activeCardWorker.nic || '--'}</div>
                              <div className="text-emerald-200 line-clamp-2">Addr: {activeCardWorker.address || '--'}</div>
                            </div>
                          </div>

                          <div className="px-3.5 py-1.5 bg-black/20 text-[9px] text-emerald-200 flex justify-between">
                            <span>{FIXED_SHIFT}</span>
                            <span>Malir, Karachi</span>
                          </div>
                        </div>

                        <div className="aspect-[1.586/1] w-full rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white shadow-lg border border-emerald-700/70 flex flex-col justify-between">
                          <div className="px-3.5 py-2 bg-black/30 flex justify-between items-center border-b border-white/10">
                            <span className="text-[10px] font-bold text-yellow-300">Attendance QR • Back</span>
                            <span className="text-[9px] font-mono text-emerald-200">{activeCardWorker.id}</span>
                          </div>

                          <div className="px-3.5 py-2 flex items-center justify-between gap-3 flex-1 min-h-0">
                            <div className="text-[10px] leading-relaxed space-y-1 text-emerald-100 min-w-0">
                              <p className="font-bold text-white truncate">{activeCardWorker.name}</p>
                              <p className="font-mono text-[9px] text-amber-200">{FIXED_SHIFT}</p>
                              <p className="font-mono text-[9px]">
                                In: {activeCardAttendance?.morningIn || '--:--'} | Out: {activeCardAttendance?.eveningOut || '--:--'}
                              </p>
                              <p className="text-[9px] text-emerald-300">Scan QR for daily attendance.</p>
                            </div>
                            <div className="bg-white p-1.5 rounded-xl shrink-0">
                              <WorkerQrCanvas value={activeCardWorker.id} canvasRef={qrCanvasRef} />
                            </div>
                          </div>

                          <div className="px-3.5 py-1.5 bg-black/25 text-[9px] text-emerald-300 text-center">
                            If found, please return to Golden Coop Agro.
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 w-full max-w-[440px] flex flex-col sm:flex-row justify-center gap-3">
                        <button
                          onClick={() => triggerPrint('card')}
                          className="w-full sm:w-auto bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl text-xs font-semibold"
                        >
                          Print NIC Card
                        </button>
                        <button
                          onClick={downloadCardPng}
                          className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-xl text-xs font-semibold"
                        >
                          Download Card PNG
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-slate-400 py-12">Register a worker to generate an NIC card.</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setTab('workers_list')}
                  className="bg-emerald-900 hover:bg-emerald-950 text-white px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2"
                >
                  <Users className="w-4 h-4" /> Open Workers List ({db.workers.length})
                </button>
              </div>
            </div>
          )}

          {/* ALAG PAGE: WORKERS LIST (ID, Name, Role, Phone, NIC, Actions) */}
          {tab === 'workers_list' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-bold text-emerald-950">Registered Workers</h3>
                  <p className="text-xs text-slate-500">Total: {db.workers.length}</p>
                </div>
                <input
                  value={workerSearch}
                  onChange={(e) => setWorkerSearch(e.target.value)}
                  placeholder="Search ID, Name, or NIC"
                  className="border rounded-xl px-3.5 py-2 text-sm w-full sm:w-64"
                />
              </div>

              {(() => {
                const q = workerSearch.trim().toLowerCase();
                const filteredWorkers = db.workers.filter(
                  (w) =>
                    !q ||
                    String(w.id || '').toLowerCase().includes(q) ||
                    String(w.name || '').toLowerCase().includes(q) ||
                    String(w.nic || '').toLowerCase().includes(q)
                );

                return (
                  <DataTable
                    headers={['ID', 'Name', 'Role', 'Phone', 'NIC', 'Actions']}
                    emptyText="No workers registered yet."
                    rows={filteredWorkers.map((w) => [
                      w.id,
                      w.name,
                      w.role,
                      w.phone,
                      w.nic || '--',
                      <div key={w.id} className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedCardId(w.id);
                            setTab('workers');
                          }}
                          className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded text-xs font-semibold"
                        >
                          Card
                        </button>
                        <DelBtn
                          onClick={() =>
                            setDb((p) => ({
                              ...p,
                              workers: p.workers.filter((x) => x.id !== w.id),
                              attendance: p.attendance.filter((a) => a.id !== w.id),
                            }))
                          }
                        />
                      </div>,
                    ])}
                  />
                );
              })()}
            </div>
          )}

          {tab === 'attendance' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 max-w-2xl mx-auto text-center space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-emerald-950">Fast Distance QR Scanner</h3>
                <p className="text-xs text-slate-500">
                  Only the worker&apos;s attendance confirmation message appears here. Full records are saved on the <strong>Attendance Log</strong> page.
                </p>
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl border bg-slate-50 text-left">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">Early Exit Control</p>
                    <p className="text-[11px] text-slate-500">
                      {allowEarlyOut
                        ? 'Unlocked: Next single scan before 05:00 PM will mark Evening Out, then auto-lock.'
                        : 'Locked: Evening Out is blocked before 05:00 PM unless you turn this on.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !allowEarlyOut;
                      allowEarlyOutRef.current = next;
                      setAllowEarlyOut(next);
                      notify(next ? 'Early exit unlocked for next scan.' : 'Early exit locked.');
                    }}
                    className={`shrink-0 whitespace-nowrap text-xs px-3.5 py-2 rounded-lg font-semibold flex items-center gap-1.5 border transition ${
                      allowEarlyOut
                        ? 'bg-amber-400 text-emerald-950 border-amber-500'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {allowEarlyOut ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    {allowEarlyOut ? 'Allow Early Out' : 'Early Out Locked'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    onClick={startCameraScanner}
                    disabled={cameraActive}
                    className="bg-emerald-600 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
                  >
                    Start Camera
                  </button>
                  <button
                    onClick={toggleTorch}
                    disabled={!cameraActive}
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50 ${
                      torchOn ? 'bg-amber-400 text-emerald-950' : 'bg-slate-800 text-white'
                    }`}
                  >
                    <Flashlight className="w-4 h-4" /> {torchOn ? 'Light On' : 'Light'}
                  </button>
                  <button onClick={stopScanner} className="bg-slate-200 text-slate-800 px-4 py-2.5 rounded-xl text-sm font-semibold">
                    Stop Camera
                  </button>
                </div>
                <div id="qr-reader" className="w-full max-w-lg mx-auto rounded-xl overflow-hidden border min-h-[220px] bg-slate-950/5" />
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleScanCode(scanInput);
                    setScanInput('');
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    value={scanInput}
                    onChange={(e) => setScanInput(e.target.value)}
                    placeholder="Manual ID (e.g. EMP-101)"
                    required
                    className="flex-1 border-2 border-emerald-500 rounded-xl p-3 text-center font-mono text-sm"
                  />
                  <button className="bg-emerald-900 text-white px-6 py-3 rounded-xl text-sm font-semibold">Scan</button>
                </form>
                {scanFeedback && (
                  <div
                    className={`p-4 rounded-xl text-sm font-bold ${
                      scanFeedback.tone === 'ok'
                        ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                        : scanFeedback.tone === 'warn'
                        ? 'bg-amber-100 text-amber-950 border border-amber-300'
                        : 'bg-rose-100 text-rose-900 border border-rose-300'
                    }`}
                  >
                    {scanFeedback.text}
                  </div>
                )}
              </div>

              <div className="max-w-2xl mx-auto flex justify-end">
                <button
                  type="button"
                  onClick={() => setTab('attendance_log')}
                  className="bg-emerald-900 hover:bg-emerald-950 text-white px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2"
                >
                  <ClipboardCheck className="w-4 h-4" /> View Attendance Log ({db.attendance.length})
                </button>
              </div>
            </div>
          )}

          {tab === 'attendance_log' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="date"
                    value={attFilterDate}
                    onChange={(e) => setAttFilterDate(e.target.value)}
                    className="border rounded-xl px-3 py-2 text-sm bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setAttFilterDate(today)}
                    className="text-xs px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 font-semibold"
                  >
                    Today
                  </button>
                  {attFilterDate && (
                    <button
                      type="button"
                      onClick={() => setAttFilterDate('')}
                      className="text-xs px-3 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                    >
                      All Dates
                    </button>
                  )}
                </div>
                <input
                  value={attSearch}
                  onChange={(e) => setAttSearch(e.target.value)}
                  placeholder="Search ID or Name (e.g. EMP-101)"
                  className="border rounded-xl px-3.5 py-2 text-sm w-full md:w-64"
                />
              </div>

              {(() => {
                const q = attSearch.trim().toLowerCase();
                const filtered = db.attendance.filter((a) => {
                  const dateOk = !attFilterDate || a.date === attFilterDate;
                  const textOk =
                    !q ||
                    String(a.id || '').toLowerCase().includes(q) ||
                    String(a.name || '').toLowerCase().includes(q);
                  return dateOk && textOk;
                });

                const completedCount = filtered.filter((a) => a.eveningOut).length;
                const pendingCount = filtered.length - completedCount;

                return (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                      <KPI title="Total Logs" value={filtered.length} sub={attFilterDate || 'All recorded dates'} />
                      <KPI title="Completed Out" value={completedCount} sub="Shift Out marked" />
                      <KPI title="Pending Out" value={pendingCount} sub="Morning In only" />
                    </div>

                    <DataTable
                      headers={['ID', 'Name', 'Date', 'Day', 'Shift', 'Morning In', 'Evening Out', 'Status', 'Action']}
                      emptyText="No attendance records match this filter."
                      rows={filtered.map((a) => {
                        const globalIdx = db.attendance.indexOf(a);
                        return [
                          a.id,
                          a.name,
                          a.date,
                          formatDayName(a.date),
                          a.shift || FIXED_SHIFT,
                          a.morningIn || '--',
                          a.eveningOut || 'Pending',
                          a.eveningOut ? (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                              Completed
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900">
                              In Shift
                            </span>
                          ),
                          <DelBtn
                            key={`${a.id}-${a.date}-${globalIdx}`}
                            onClick={() =>
                              setDb((p) => ({
                                ...p,
                                attendance: p.attendance.filter((_, i) => i !== globalIdx),
                              }))
                            }
                          />,
                        ];
                      })}
                    />
                  </>
                );
              })()}
            </div>
          )}

          {tab === 'finance' && (
            <div className="space-y-5 sm:space-y-6">
              <form
                onSubmit={addFinance}
                className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
              >
                <select
                  value={finForm.type}
                  onChange={(e) => setFinForm({ ...finForm, type: e.target.value })}
                  className="border rounded-xl p-3 text-sm bg-white"
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
                <input
                  required
                  placeholder="Description"
                  value={finForm.desc}
                  onChange={(e) => setFinForm({ ...finForm, desc: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <input
                  required
                  type="number"
                  min="1"
                  placeholder="Amount (Rs)"
                  value={finForm.amount}
                  onChange={(e) => setFinForm({ ...finForm, amount: e.target.value })}
                  className="border rounded-xl p-3 text-sm"
                />
                <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl py-3 text-sm">
                  Add Entry
                </button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <KPI title="Income" value={`${stats.income.toLocaleString()} Rs`} />
                <KPI title="Expense" value={`${stats.expense.toLocaleString()} Rs`} />
                <KPI title="Net" value={`${stats.net.toLocaleString()} Rs`} />
              </div>
              <DataTable
                headers={['Date', 'Type', 'Description', 'Amount', 'Action']}
                emptyText="No finance entries yet."
                rows={db.finance.map((f) => [
                  f.date,
                  f.type,
                  f.desc,
                  `${Number(f.amount).toLocaleString()} Rs`,
                  <DelBtn key={f.id} onClick={() => setDb((p) => ({ ...p, finance: p.finance.filter((x) => x.id !== f.id) }))} />,
                ])}
              />
            </div>
          )}
        </div>
      </main>

      {reportModal.open && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-2xl shadow-2xl border border-emerald-200">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 p-4 sm:px-6 border-b border-slate-200 bg-slate-50 rounded-t-2xl no-print sticky top-0 z-10">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-base sm:text-lg font-bold text-emerald-950">
                  {reportModal.mode === 'daily' ? 'Daily Report Preview' : 'Monthly Report Preview'}
                </h3>
                <input
                  type={reportModal.mode === 'daily' ? 'date' : 'month'}
                  value={reportModal.value}
                  onChange={(e) => setReportModal((p) => ({ ...p, value: e.target.value }))}
                  className="border border-emerald-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={exportCSV}
                  className="bg-white border border-slate-300 hover:bg-slate-100 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 text-slate-700"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Export CSV
                </button>
                <button
                  onClick={() => triggerPrint(reportModal.mode)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
                <button
                  onClick={() => setReportModal((p) => ({ ...p, open: false }))}
                  className="bg-slate-200 hover:bg-slate-300 px-3 py-2 rounded-lg text-xs font-semibold text-slate-800"
                >
                  Close
                </button>
              </div>
            </div>

            <div id="printable-report" className="bg-white p-4 sm:p-6 space-y-5 text-slate-800">
              <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-800 text-white p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-4 border-amber-400 print-page-break">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-900 border-2 border-amber-300 overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      src={LOGO_URL}
                      alt="Golden Coop Agro"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.nextElementSibling;
                        if (fallback) fallback.classList.remove('hidden');
                      }}
                    />
                    <div className="hidden">
                      <WhiteHenLogo />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold tracking-wide text-yellow-300">
                      Golden Coop Agro
                    </h2>
                    <p className="text-xs text-emerald-200 font-medium">
                      {reportModal.mode === 'daily'
                        ? 'Daily Operations & Performance Report'
                        : 'Monthly Summary & Financial Report'}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right bg-black/20 px-4 py-2.5 rounded-xl border border-white/15 shrink-0">
                  <span className="inline-block bg-amber-400 text-emerald-950 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full mb-1">
                    {reportModal.mode === 'daily' ? 'Daily Report' : 'Monthly Report'}
                  </span>
                  <p className="text-sm font-mono font-bold text-white">{reportModal.value}</p>
                  <p className="text-[10px] text-emerald-200">
                    Printed: {new Date().toLocaleDateString('en-GB')}{' '}
                    {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 print-page-break">
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 border-l-4 border-l-amber-500">
                  <p className="text-[10px] font-bold uppercase text-amber-800">Egg Production</p>
                  <p className="text-lg font-extrabold text-amber-950 mt-0.5">{reportData.goodEggs}</p>
                  <p className="text-[11px] text-amber-700">
                    Crates: {(reportData.goodEggs / 30).toFixed(1)} | Broken: {reportData.brokenEggs}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 border-l-4 border-l-rose-500">
                  <p className="text-[10px] font-bold uppercase text-rose-800">Health & Water</p>
                  <p className="text-lg font-extrabold text-rose-950 mt-0.5">{reportData.mortality} Mort.</p>
                  <p className="text-[11px] text-rose-700">Water Used: {reportData.water} L</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 border-l-4 border-l-emerald-600">
                  <p className="text-[10px] font-bold uppercase text-emerald-800">Cash Flow</p>
                  <p className="text-sm font-extrabold text-emerald-950 mt-0.5">
                    In: {reportData.income.toLocaleString()} Rs
                  </p>
                  <p className="text-[11px] text-rose-700 font-semibold">Out: {reportData.expense.toLocaleString()} Rs</p>
                </div>
                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 border-l-4 border-l-sky-600">
                  <p className="text-[10px] font-bold uppercase text-sky-800">Net Profit / Loss</p>
                  <p className="text-lg font-extrabold text-sky-950 mt-0.5">{reportData.net.toLocaleString()} Rs</p>
                  <p className="text-[11px] text-sky-700">
                    {reportData.net >= 0 ? 'Positive Balance' : 'Deficit'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="print-page-break">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-950 bg-emerald-100 border-l-4 border-emerald-700 px-3 py-1.5 rounded-r-lg mb-2">
                    1. Egg Production Records
                  </h4>
                  <DataTable
                    headers={['Date', 'Shift', 'Good Eggs', 'Crates (30)', 'Broken']}
                    emptyText="No egg records for this period."
                    rows={reportData.eggs.map((e) => [
                      e.date,
                      e.shift,
                      e.count,
                      (Number(e.count) / 30).toFixed(1),
                      e.broken || 0,
                    ])}
                  />
                </div>

                <div className="print-page-break">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-950 bg-emerald-100 border-l-4 border-emerald-700 px-3 py-1.5 rounded-r-lg mb-2">
                    2. Financial Transactions (Profit & Loss)
                  </h4>
                  <DataTable
                    headers={['Date', 'Type', 'Description', 'Amount (Rs)']}
                    emptyText="No finance entries for this period."
                    rows={reportData.finance.map((f) => [
                      f.date,
                      f.type.toUpperCase(),
                      f.desc,
                      `${Number(f.amount).toLocaleString()} Rs`,
                    ])}
                  />
                </div>

                <div className="print-page-break">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-950 bg-emerald-100 border-l-4 border-emerald-700 px-3 py-1.5 rounded-r-lg mb-2">
                    3. Health & Environment Logs
                  </h4>
                  <DataTable
                    headers={['Date', 'Shed', 'Mortality', 'Water (L)', 'Temp / Humidity']}
                    emptyText="No health logs for this period."
                    rows={reportData.health.map((h) => [
                      h.date,
                      h.shed,
                      h.mortality,
                      h.water,
                      `${h.temp}°C / ${h.humidity}%`,
                    ])}
                  />
                </div>
              </div>

              <div className="pt-4 mt-6 border-t-2 border-emerald-800/20 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-[11px] text-slate-500 print-page-break">
                <div>
                  <p className="font-bold text-emerald-950">Golden Coop Agro — Official System Report</p>
                  <p>Generated directly from Farm Management ERP • All figures reflect recorded entries.</p>
                </div>
                <div className="w-48 pt-6 border-t border-slate-400 text-center font-semibold text-slate-700">
                  Authorized Signature
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KPI({ title, value, sub }) {
  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm min-w-0">
      <p className="text-xs font-semibold uppercase text-slate-500">{title}</p>
      <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 break-words">{value}</h3>
      {sub && <p className="text-xs text-slate-500 mt-1 break-words">{sub}</p>}
    </div>
  );
}

function DelBtn({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-rose-600 hover:underline inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap"
    >
      <Trash2 className="w-3.5 h-3.5" /> Delete
    </button>
  );
}

function DataTable({ headers, rows, emptyText }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto max-w-full">
      <table className="w-full text-left border-collapse text-sm min-w-[540px]">
        <thead>
          <tr className="bg-slate-50 border-b text-slate-600 text-xs uppercase">
            {headers.map((h) => (
              <th key={h} className="p-3 whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.length ? (
            rows.map((cells, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50">
                {cells.map((c, cIdx) => (
                  <td key={cIdx} className="p-3 whitespace-nowrap">
                    {c}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={headers.length} className="p-5 text-center text-slate-400">
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}