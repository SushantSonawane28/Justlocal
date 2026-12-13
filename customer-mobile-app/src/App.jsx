import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search, ShoppingBag, FileText, User, MapPin, Clock, CheckCircle2,
  AlertTriangle, Sparkles, Upload, LogOut, Truck, X, Info, HeartPulse, RefreshCw
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

const INITIAL_MEDICINES = [
  {
    id: 'MED-101', brandName: 'Augmentin 625 Duo Tablet',
    genericName: 'Amoxicillin (500mg) + Clavulanic Acid (125mg)',
    manufacturer: 'GlaxoSmithKline Pharmaceuticals', category: 'Antibiotic',
    brandPrice: 223.0, genericPrice: 89.0, packSize: '10 Tablets / Strip',
    requiresPrescription: true, allergenTag: 'Penicillin',
    indication: 'Treats bacterial infections of the respiratory tract, ear, sinus, skin, and urinary tract.',
    dosageGuidance: 'Usually taken twice daily with a meal to reduce stomach upset.',
    sideEffects: 'Mild nausea, diarrhea, or skin rash.'
  },
  {
    id: 'MED-102', brandName: 'Pan-D Capsule PR',
    genericName: 'Pantoprazole (40mg) + Domperidone (30mg)',
    manufacturer: 'Alkem Laboratories', category: 'Gastrointestinal',
    brandPrice: 199.0, genericPrice: 64.0, packSize: '15 Capsules / Strip',
    requiresPrescription: true, allergenTag: 'None',
    indication: 'Relieves acid reflux (GERD), heartburn, gastritis, and nausea.',
    dosageGuidance: 'Swallow whole 30–45 minutes before breakfast on an empty stomach.',
    sideEffects: 'Dry mouth, mild headache, or dizziness.'
  },
  {
    id: 'MED-103', brandName: 'Dolo 650 Tablet',
    genericName: 'Paracetamol (650mg)',
    manufacturer: 'Micro Labs Ltd', category: 'Analgesic & Antipyretic',
    brandPrice: 33.5, genericPrice: 14.0, packSize: '15 Tablets / Strip',
    requiresPrescription: false, allergenTag: 'None',
    indication: 'Reduces fever and relieves mild-to-moderate pain.',
    dosageGuidance: 'Maintain at least 4–6 hours between doses.',
    sideEffects: 'Generally well tolerated when taken within recommended limits.'
  },
  {
    id: 'MED-104', brandName: 'Telma 40 Tablet',
    genericName: 'Telmisartan (40mg)',
    manufacturer: 'Glenmark Pharmaceuticals', category: 'Cardiovascular / Antihypertensive',
    brandPrice: 245.0, genericPrice: 72.0, packSize: '15 Tablets / Strip',
    requiresPrescription: true, allergenTag: 'None',
    indication: 'Controls high blood pressure (hypertension).',
    dosageGuidance: 'Take once daily at the same time each day.',
    sideEffects: 'Dizziness when standing up quickly, mild back pain.'
  }
];

const getInitials = (fullName) => {
  if (!fullName || !fullName.trim()) return 'U';
  const parts = fullName.trim().split(/\s+/);
  return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function App() {
  const [toast, setToast] = useState(null);
  const notify = (title, message, type = 'success') => {
    setToast({ title, message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const [custUser, setCustUser] = useState(null);
  const [custAuthMode, setCustAuthMode] = useState('LOGIN');
  const [custLoginForm, setCustLoginForm] = useState({
    name: '', phone: '', password: '', address: 'Flat 304, Neelkanth Heights, Sector 12, Kalamboli, Panvel'
  });
  const [custTab, setCustTab] = useState('DISCOVER');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedMedicineModal, setSelectedMedicineModal] = useState(null);
  const [cart, setCart] = useState([]);
  const [familyProfiles] = useState([
    { id: 'SELF', label: 'Self (Primary)', allergy: 'None' },
    { id: 'DAD', label: 'Father (62 yrs)', allergy: 'Penicillin' },
  ]);
  const [selectedProfileId, setSelectedProfileId] = useState('SELF');
  const fileInputRef = useRef(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [rxConsent, setRxConsent] = useState(false);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrExtractedItems, setOcrExtractedItems] = useState([]);
  const [ocrDoctorNote, setOcrDoctorNote] = useState('');
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);

  const syncFromBackend = async () => {
    try {
      const [reqRes, ordRes] = await Promise.all([
        fetch(`${API_BASE_URL}/requests`),
        fetch(`${API_BASE_URL}/orders`),
      ]);
      if (reqRes.ok) {
        const rawReqs = await reqRes.json();
        setRequests(rawReqs.map(({ request, offers }) => ({
          id: `REQ-${request.id}`, backendId: request.id, patientName: request.patientName,
          patientPhone: request.patientPhone, createdAt: 'Live',
          items: [{ name: request.itemsSummary, qty: 1 }], status: request.status,
          offers: (offers || []).map((o) => ({
            id: o.id, pharmacyName: o.pharmacyName, licenseId: o.licenseId || 'MH-MZ2-419820',
            distance: '0.6 km', totalPrice: o.totalPrice, etaMinutes: o.etaMinutes
          }))
        })));
      }
      if (ordRes.ok) {
        const rawOrds = await ordRes.json();
        setOrders(rawOrds.map((o) => ({
          id: `ORD-${o.id}`, backendId: o.id, patientName: o.patientName,
          deliveryAddress: o.deliveryAddress, pharmacyName: o.pharmacyName,
          items: [o.itemsSummary], totalAmount: o.totalAmount, status: o.status,
          etaMinutes: o.etaMinutes ?? 15, riderName: o.riderName, riderVehicleNo: o.riderVehicleNo
        })));
      }
    } catch {}
  };

  useEffect(() => {
    if (!custUser) return;
    syncFromBackend();
    const timer = setInterval(syncFromBackend, 3000);
    return () => clearInterval(timer);
  }, [custUser]);

  const filteredMedicines = useMemo(() => {
    return INITIAL_MEDICINES.filter((m) => {
      const matchesCat = selectedCategory === 'ALL' || m.category === selectedCategory;
      const q = appliedSearch.trim().toLowerCase();
      if (!q) return matchesCat;
      return matchesCat && (m.brandName.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q));
    });
  }, [appliedSearch, selectedCategory]);

  const handleCustomerAuth = async (e) => {
    e.preventDefault();
    if (!custLoginForm.phone.trim()) return;
    const resolvedName = custLoginForm.name.trim() || `User (${custLoginForm.phone.slice(-4)})`;
    const payload = {
      fullName: resolvedName, phone: custLoginForm.phone.trim(),
      passwordHash: custLoginForm.password, role: 'CUSTOMER',
      address: custLoginForm.address.trim() || 'Kalamboli, Panvel'
    };
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login-or-register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (res.ok) {
        const saved = await res.json();
        setCustUser({ name: saved.fullName, phone: saved.phone, address: saved.address || payload.address });
        notify('Welcome to JustLocal', `Signed in as ${saved.fullName}`);
        return;
      }
    } catch {}
    setCustUser({ name: resolvedName, phone: payload.phone, address: payload.address });
    notify('Welcome to JustLocal', `Signed in as ${resolvedName}`);
  };

  const postRequestToSpringBoot = async (itemsSummary, ocrSummary, consentFlag) => {
    const body = {
      patientName: custUser.name, patientPhone: custUser.phone, deliveryAddress: custUser.address,
      itemsSummary, ocrSummary, prescriptionConsent: consentFlag
    };
    try {
      const res = await fetch(`${API_BASE_URL}/customer/requests`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      if (res.ok) {
        const saved = await res.json();
        await syncFromBackend();
        return `REQ-${saved.id}`;
      }
    } catch {}
    return 'REQ-LOCAL';
  };

  const handleDirectOrderMedicine = async (med, preferGeneric = true) => {
    const activeProfile = familyProfiles.find((p) => p.id === selectedProfileId);
    if (activeProfile && activeProfile.allergy !== 'None' && med.allergenTag === activeProfile.allergy) {
      notify('Allergy Alert', `${activeProfile.label} has a recorded ${activeProfile.allergy} allergy.`, 'error');
      return;
    }
    const itemName = preferGeneric ? `${med.genericName} (Generic for ${med.brandName}) (x1)` : `${med.brandName} (x1)`;
    const reqId = await postRequestToSpringBoot(itemName, 'Direct medicine order', true);
    setCustTab('ORDERS');
    notify(`Request ${reqId} Sent`, 'Sent to 5 nearby verified pharmacies.');
  };

  const handleAcceptOffer = async (req, offer) => {
    try {
      const res = await fetch(`${API_BASE_URL}/customer/offers/${offer.id}/accept`, { method: 'POST' });
      if (res.ok) {
        const savedOrder = await res.json();
        await syncFromBackend();
        notify(`Order ORD-${savedOrder.id} Confirmed`, `${offer.pharmacyName} is packing your medicines.`);
      }
    } catch {}
  };

  const handleRunOcrExtraction = (fileName = 'Prescription_Scan.jpg') => {
    setUploadedFileName(fileName);
    setOcrScanning(true);
    setTimeout(() => {
      setOcrScanning(false);
      setOcrDoctorNote('Dr. Sneha Patil (Reg: MMC-2019/04812) • Verified Rx');
      setOcrExtractedItems([
        { id: 'OCR-1', name: 'Amoxicillin (500mg) + Clavulanic Acid (125mg) [Generic for Augmentin 625]', qty: 1, unitPrice: 89.0, mrp: 223.0 },
        { id: 'OCR-2', name: 'Pantoprazole (40mg) + Domperidone (30mg) [Generic for Pan-D]', qty: 1, unitPrice: 64.0, mrp: 199.0 }
      ]);
      notify('Prescription Extracted', '2 medicines identified.');
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-teal-50/40 text-slate-900 font-sans flex items-center justify-center py-6 px-3">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-start gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5" />
          <div className="flex-1 text-xs">
            <p className="font-bold text-sm">{toast.title}</p>
            <p className="text-slate-300 mt-0.5">{toast.message}</p>
          </div>
          <button onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="w-full max-w-[430px] bg-white rounded-[2.5rem] shadow-2xl border-[8px] border-slate-900 overflow-hidden flex flex-col min-h-[760px] max-h-[840px]">
        <div className="bg-slate-900 text-white px-6 py-2 flex items-center justify-between text-[11px] font-semibold">
          <span>9:41 AM</span>
          <div className="w-20 h-4 bg-black rounded-full" />
          <span>5G • 100%</span>
        </div>

        {!custUser ? (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center">
            <div className="text-center mb-6">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-lg mb-3">
                <HeartPulse className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">Just<span className="text-teal-600">Local</span></h1>
            </div>
            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-5">
              <button type="button" onClick={() => setCustAuthMode('LOGIN')} className={`py-2 text-xs font-bold rounded-lg ${custAuthMode === 'LOGIN' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'}`}>Login</button>
              <button type="button" onClick={() => setCustAuthMode('REGISTER')} className={`py-2 text-xs font-bold rounded-lg ${custAuthMode === 'REGISTER' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'}`}>New Registration</button>
            </div>
            <form onSubmit={handleCustomerAuth} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name {custAuthMode === 'REGISTER' ? '*' : '(Optional for Login)'}</label>
                <input type="text" required={custAuthMode === 'REGISTER'} placeholder="Enter your full name" value={custLoginForm.name} onChange={(e) => setCustLoginForm({ ...custLoginForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                <input type="tel" required placeholder="+91 98XXX XXXXX" value={custLoginForm.phone} onChange={(e) => setCustLoginForm({ ...custLoginForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                <input type="password" required placeholder="Enter your password" value={custLoginForm.password} onChange={(e) => setCustLoginForm({ ...custLoginForm, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md">
                {custAuthMode === 'LOGIN' ? 'Sign In to App' : 'Create Account'}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="px-4 py-3 bg-gradient-to-r from-teal-700 to-emerald-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white/20 border border-white/40 flex items-center justify-center font-extrabold text-sm">{getInitials(custUser.name)}</div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{custUser.name}</p>
                  <p className="text-[10px] text-teal-100 truncate">{custUser.phone} • Kalamboli, Panvel</p>
                </div>
              </div>
              <button onClick={() => setCustUser(null)} className="p-2 rounded-xl bg-white/10"><LogOut className="w-4 h-4" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {custTab === 'DISCOVER' && (
                <>
                  <form onSubmit={(e) => { e.preventDefault(); setAppliedSearch(searchInput); }} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search medicine or salt (e.g. Pan-D, Dolo)..." className="flex-1 px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs" />
                      <button type="submit" className="px-4 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold">Search</button>
                    </div>
                    <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200">
                      <span className="text-[11px] font-semibold text-slate-600">Ordering For:</span>
                      <select value={selectedProfileId} onChange={(e) => setSelectedProfileId(e.target.value)} className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-1 rounded-lg">
                        {familyProfiles.map((p) => (<option key={p.id} value={p.id}>{p.label}</option>))}
                      </select>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {filteredMedicines.map((med) => (
                      <div key={med.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-sm font-extrabold text-slate-900">{med.brandName}</h3>
                            <p className="text-[11px] font-semibold text-teal-700">{med.genericName}</p>
                            <p className="text-[10px] font-bold text-emerald-700 flex items-center gap-1 mt-1"><Clock className="w-3 h-3" /> Fast Local Delivery in 15–25 mins</p>
                          </div>
                          <button onClick={() => setSelectedMedicineModal(med)} className="p-1.5 rounded-lg bg-slate-100"><Info className="w-4 h-4" /></button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                            <p className="text-[10px] text-slate-500">Branded MRP</p>
                            <p className="text-sm font-bold line-through">₹{med.brandPrice.toFixed(2)}</p>
                          </div>
                          <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                            <p className="text-[10px] font-bold text-emerald-800">Generic Eq.</p>
                            <p className="text-sm font-extrabold text-emerald-900">₹{med.genericPrice.toFixed(2)}</p>
                            <button onClick={() => handleDirectOrderMedicine(med, true)} className="mt-1.5 w-full py-1 rounded-lg bg-teal-600 text-white text-[10px] font-bold">Order Now</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {custTab === 'UPLOAD_RX' && (
                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                    <h2 className="text-sm font-extrabold">Upload Prescription (OCR)</h2>
                    <input ref={fileInputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => e.target.files?.[0] && handleRunOcrExtraction(e.target.files[0].name)} />
                    <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-teal-300 bg-teal-50/40 rounded-2xl p-5 text-center cursor-pointer">
                      <Upload className="w-7 h-7 text-teal-600 mx-auto mb-2" />
                      <p className="text-xs font-bold">{uploadedFileName || 'Tap to upload Prescription'}</p>
                    </div>
                    <button type="button" onClick={() => handleRunOcrExtraction('Sample_Rx.jpg')} className="w-full py-2 rounded-xl bg-slate-100 text-xs font-bold">Scan Sample Prescription with OCR</button>
                    <label className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px]">
                      <input type="checkbox" checked={rxConsent} onChange={(e) => setRxConsent(e.target.checked)} className="mt-0.5" />
                      <span>I consent to share this prescription with up to 5 nearby verified pharmacies.</span>
                    </label>
                  </div>
                  {ocrScanning && <p className="text-center text-xs font-bold">Scanning Prescription...</p>}
                  {!ocrScanning && ocrExtractedItems.length > 0 && (
                    <div className="bg-white p-4 rounded-2xl border border-emerald-200 space-y-3">
                      <p className="text-xs font-extrabold text-emerald-800">{ocrDoctorNote}</p>
                      {ocrExtractedItems.map((it) => (<p key={it.id} className="text-xs font-bold">• {it.name}</p>))}
                      <button onClick={async () => {
                        if (!rxConsent) return notify('Consent Required', 'Please check consent box.', 'error');
                        const summary = ocrExtractedItems.map((i) => i.name).join(', ');
                        await postRequestToSpringBoot(summary, ocrDoctorNote, true);
                        setCustTab('ORDERS');
                      }} className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold">Send Prescription Request</button>
                    </div>
                  )}
                </div>
              )}

              {custTab === 'ORDERS' && (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div key={ord.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
                      <div className="flex justify-between">
                        <span className="text-xs font-extrabold">{ord.id} • {ord.pharmacyName}</span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">{ord.status}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-teal-600 text-white flex justify-between items-center">
                        <div>
                          <p className="text-[10px] uppercase">Estimated Arrival</p>
                          <p className="text-lg font-extrabold">{ord.etaMinutes} mins</p>
                        </div>
                        <Truck className="w-6 h-6" />
                      </div>
                      <p className="text-xs text-slate-600">{ord.items.join(', ')}</p>
                      <p className="text-xs font-extrabold">Payable (COD): ₹{Number(ord.totalAmount || 0).toFixed(2)}</p>
                    </div>
                  ))}

                  {requests.map((req) => (
                    <div key={req.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
                      <p className="text-xs font-extrabold">{req.id}</p>
                      <p className="text-[11px] text-slate-600">{req.items.map((i) => i.name).join(', ')}</p>
                      {req.offers.length === 0 ? (
                        <p className="text-[11px] font-bold text-teal-700">Sent to 5 Verified Pharmacies • Reviewing...</p>
                      ) : (
                        req.offers.map((offer) => (
                          <div key={offer.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                            <div className="flex justify-between text-xs font-extrabold">
                              <span>{offer.pharmacyName}</span>
                              <span>₹{Number(offer.totalPrice).toFixed(2)} ({offer.etaMinutes} mins)</span>
                            </div>
                            {req.status !== 'ORDERED' && (
                              <button onClick={() => handleAcceptOffer(req, offer)} className="w-full py-1.5 rounded-lg bg-teal-600 text-white text-[11px] font-bold">Accept Quote &amp; Order</button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  ))}
                </div>
              )}

              {custTab === 'PROFILE' && (
                <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-teal-600 text-white font-extrabold text-xl flex items-center justify-center mx-auto">{getInitials(custUser.name)}</div>
                  <h2 className="text-base font-extrabold">{custUser.name}</h2>
                  <p className="text-xs text-slate-600">{custUser.phone}</p>
                  <button onClick={() => setCustUser(null)} className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">Logout</button>
                </div>
              )}
            </div>

            <div className="bg-white border-t border-slate-200 px-2 py-2 grid grid-cols-4 gap-1">
              {[
                { id: 'DISCOVER', label: 'Search', icon: Search },
                { id: 'UPLOAD_RX', label: 'Upload Rx', icon: Upload },
                { id: 'ORDERS', label: 'Orders', icon: ShoppingBag },
                { id: 'PROFILE', label: 'Profile', icon: User }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => setCustTab(item.id)} className={`flex flex-col items-center py-1.5 rounded-xl text-[10px] font-bold ${custTab === item.id ? 'text-teal-700 bg-teal-50' : 'text-slate-500'}`}>
                    <Icon className="w-4 h-4 mb-0.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
