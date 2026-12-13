import React, { useState, useEffect } from 'react';
import { Store, ClipboardList, Package, Truck, LogOut, ShieldCheck, CheckCircle2, HeartPulse, X } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

const INITIAL_INVENTORY = [
  { id: 'INV-01', name: 'Augmentin 625 Duo Tablet', generic: 'Amoxicillin 500mg + Clavulanic Acid 125mg', batch: 'AUG-26B', expiry: '11/2027', genericPrice: 89.0, stockCount: 42, inStock: true },
  { id: 'INV-02', name: 'Pan-D Capsule PR', generic: 'Pantoprazole 40mg + Domperidone 30mg', batch: 'PND-88A', expiry: '08/2027', genericPrice: 64.0, stockCount: 65, inStock: true },
  { id: 'INV-03', name: 'Dolo 650 Tablet', generic: 'Paracetamol 650mg', batch: 'DLO-419', expiry: '03/2028', genericPrice: 14.0, stockCount: 120, inStock: true }
];

const getInitials = (fullName) => {
  if (!fullName || !fullName.trim()) return 'PH';
  const parts = fullName.trim().split(/\s+/);
  return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function App() {
  const [toast, setToast] = useState(null);
  const notify = (title, message) => { setToast({ title, message }); setTimeout(() => setToast(null), 4000); };

  const [pharmUser, setPharmUser] = useState(null);
  const [pharmLoginForm, setPharmLoginForm] = useState({ pharmacyName: '', pharmacistName: '', licenseId: '', email: '', password: '' });
  const [pharmTab, setPharmTab] = useState('REQUESTS');
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [quoteDrafts, setQuoteDrafts] = useState({});

  const syncFromBackend = async () => {
    try {
      const [reqRes, ordRes] = await Promise.all([fetch(`${API_BASE_URL}/requests`), fetch(`${API_BASE_URL}/orders`)]);
      if (reqRes.ok) {
        const rawReqs = await reqRes.json();
        setRequests(rawReqs.map(({ request, offers }) => ({
          id: `REQ-${request.id}`, backendId: request.id, patientName: request.patientName,
          patientPhone: request.patientPhone, ocrSummary: request.ocrSummary || 'Direct medicine request',
          items: [{ name: request.itemsSummary, qty: 1 }], status: request.status, offers: offers || []
        })));
      }
      if (ordRes.ok) {
        const rawOrds = await ordRes.json();
        setOrders(rawOrds.map((o) => ({
          id: `ORD-${o.id}`, patientName: o.patientName, patientPhone: o.patientPhone,
          deliveryAddress: o.deliveryAddress, items: [o.itemsSummary], totalAmount: o.totalAmount, status: o.status
        })));
      }
    } catch {}
  };

  useEffect(() => {
    if (!pharmUser) return;
    syncFromBackend();
    const interval = setInterval(syncFromBackend, 3000);
    return () => clearInterval(interval);
  }, [pharmUser]);

  const handlePharmacistLogin = (e) => {
    e.preventDefault();
    setPharmUser({
      pharmacyName: pharmLoginForm.pharmacyName.trim() || 'Sanjeevani Chemist & Druggist',
      pharmacistName: pharmLoginForm.pharmacistName.trim() || 'Dr. Rajesh Deshmukh',
      licenseId: pharmLoginForm.licenseId.trim().toUpperCase() || 'MH-MZ2-419820',
      email: pharmLoginForm.email.trim()
    });
  };

  const handleSendPharmacyQuote = async (req) => {
    const draft = quoteDrafts[req.id] || {};
    const price = parseFloat(draft.price);
    const eta = parseInt(draft.eta, 10) || 20;
    if (!price || price <= 0) return;
    try {
      const res = await fetch(`${API_BASE_URL}/pharmacist/requests/${req.backendId}/offers`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pharmacyName: pharmUser.pharmacyName, licenseId: pharmUser.licenseId, totalPrice: price, etaMinutes: eta })
      });
      if (res.ok) {
        await syncFromBackend();
        notify('Quote Sent', `Offer of ₹${price.toFixed(2)} sent to ${req.patientName}.`);
      }
    } catch {}
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <div className="text-xs"><p className="font-bold">{toast.title}</p><p className="text-slate-300">{toast.message}</p></div>
          <button onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center"><HeartPulse className="w-5 h-5" /></div>
        <span className="text-lg font-extrabold">Just<span className="text-indigo-600">Local</span> Pharmacist Web Portal</span>
      </header>

      {!pharmUser ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-8 space-y-5">
            <h1 className="text-xl font-extrabold">Partner Pharmacy Sign In</h1>
            <form onSubmit={handlePharmacistLogin} className="space-y-3.5">
              <input type="text" required placeholder="Pharmacy Store Name" value={pharmLoginForm.pharmacyName} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, pharmacyName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="text" required placeholder="State Drug License ID (MH-MZ2-XXXXXX)" value={pharmLoginForm.licenseId} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, licenseId: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="text" required placeholder="Registered Pharmacist Full Name" value={pharmLoginForm.pharmacistName} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, pharmacistName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="email" required placeholder="Partner Email" value={pharmLoginForm.email} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="password" required placeholder="Password" value={pharmLoginForm.password} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm">Sign In to Pharmacy Dashboard</button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-3 space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
              <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center justify-center">{getInitials(pharmUser.pharmacyName)}</div>
              <p className="text-sm font-extrabold">{pharmUser.pharmacyName}</p>
              <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> {pharmUser.licenseId}</p>
            </div>
            <div className="bg-white p-2 rounded-2xl border border-slate-200 space-y-1">
              <button onClick={() => setPharmTab('REQUESTS')} className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold ${pharmTab === 'REQUESTS' ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}><span className="flex items-center gap-2"><ClipboardList className="w-4 h-4" /> Patient Requests ({requests.length})</span></button>
              <button onClick={() => setPharmTab('INVENTORY')} className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold ${pharmTab === 'INVENTORY' ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}><span className="flex items-center gap-2"><Package className="w-4 h-4" /> Carry List ({inventory.length})</span></button>
              <button onClick={() => setPharmTab('ORDERS')} className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold ${pharmTab === 'ORDERS' ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}><span className="flex items-center gap-2"><Truck className="w-4 h-4" /> Active Orders ({orders.length})</span></button>
              <button onClick={() => setPharmUser(null)} className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600"><LogOut className="w-4 h-4" /> Sign Out</button>
            </div>
          </aside>

          <section className="lg:col-span-9 space-y-4">
            {pharmTab === 'REQUESTS' && requests.map((req) => {
              const draft = quoteDrafts[req.id] || { price: '', eta: '20' };
              return (
                <div key={req.id} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-extrabold">{req.patientName} ({req.patientPhone}) • {req.id}</span>
                    <span className="text-xs font-bold text-indigo-700">{req.status}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700">{req.items.map((i) => i.name).join(', ')}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input type="number" placeholder="Total Quote Price (₹)" value={draft.price} onChange={(e) => setQuoteDrafts({ ...quoteDrafts, [req.id]: { ...draft, price: e.target.value } })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold" />
                    <input type="number" placeholder="ETA (Mins)" value={draft.eta} onChange={(e) => setQuoteDrafts({ ...quoteDrafts, [req.id]: { ...draft, eta: e.target.value } })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold" />
                    <button onClick={() => handleSendPharmacyQuote(req)} className="py-2 px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold">Send Confirmed Quote</button>
                  </div>
                </div>
              );
            })}

            {pharmTab === 'INVENTORY' && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b"><tr><th className="p-3">Medicine</th><th className="p-3">Batch</th><th className="p-3">Generic Price</th><th className="p-3">Stock</th></tr></thead>
                  <tbody className="divide-y">
                    {inventory.map((it) => (
                      <tr key={it.id}><td className="p-3 font-bold">{it.name}</td><td className="p-3">{it.batch}</td><td className="p-3 font-bold text-emerald-700">₹{it.genericPrice}</td><td className="p-3">{it.stockCount} strips</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {pharmTab === 'ORDERS' && orders.map((ord) => (
              <div key={ord.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex justify-between items-center">
                <div>
                  <p className="text-sm font-extrabold">{ord.id} • {ord.patientName}</p>
                  <p className="text-xs text-slate-600">{ord.items.join(', ')}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">{ord.status}</span>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
