import React, { useState, useEffect } from 'react';
import { Truck, LogOut, CheckCircle2, X } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

const getInitials = (fullName) => {
  if (!fullName || !fullName.trim()) return 'RD';
  const parts = fullName.trim().split(/\s+/);
  return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function App() {
  const [toast, setToast] = useState(null);
  const notify = (title, message) => { setToast({ title, message }); setTimeout(() => setToast(null), 4000); };

  const [riderUser, setRiderUser] = useState(null);
  const [riderLoginForm, setRiderLoginForm] = useState({ name: '', phone: '', vehicleNo: '' });
  const [riderOnline, setRiderOnline] = useState(true);
  const [riderTab, setRiderTab] = useState('ACTIVE');
  const [orders, setOrders] = useState([]);

  const syncOrders = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/orders`);
      if (res.ok) {
        const rawOrds = await res.json();
        setOrders(rawOrds.map((o) => ({
          id: `ORD-${o.id}`, backendId: o.id, patientName: o.patientName, patientPhone: o.patientPhone,
          deliveryAddress: o.deliveryAddress, pharmacyName: o.pharmacyName,
          items: [o.itemsSummary], totalAmount: o.totalAmount || 0, payout: 40.0, status: o.status
        })));
      }
    } catch {}
  };

  useEffect(() => {
    if (!riderUser) return;
    syncOrders();
    const interval = setInterval(syncOrders, 3000);
    return () => clearInterval(interval);
  }, [riderUser]);

  const handleRiderLogin = (e) => {
    e.preventDefault();
    setRiderUser({
      name: riderLoginForm.name.trim() || 'Vikram Mane',
      phone: riderLoginForm.phone.trim(),
      vehicleNo: riderLoginForm.vehicleNo.trim() || 'MH-46-BK-4821'
    });
  };

  const handleAdvanceDelivery = async (ord, nextStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/rider/orders/${ord.backendId}/status`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, riderName: riderUser.name, riderVehicleNo: riderUser.vehicleNo })
      });
      if (res.ok) {
        await syncOrders();
        notify('Status Updated', `Order ${ord.id} marked as ${nextStatus}.`);
      }
    } catch {}
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-amber-50/40 text-slate-900 font-sans flex items-center justify-center py-6 px-3">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <div className="text-xs"><p className="font-bold">{toast.title}</p><p className="text-slate-300">{toast.message}</p></div>
          <button onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="w-full max-w-[430px] bg-white rounded-[2.5rem] shadow-2xl border-[8px] border-slate-900 overflow-hidden flex flex-col min-h-[760px] max-h-[840px]">
        <div className="bg-slate-900 text-white px-6 py-2 flex items-center justify-between text-[11px] font-semibold">
          <span>9:41 AM</span>
          <div className="w-20 h-4 bg-black rounded-full" />
          <span>5G • 94%</span>
        </div>

        {!riderUser ? (
          <div className="flex-1 p-6 flex flex-col justify-center">
            <div className="text-center mb-6">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-lg mb-3"><Truck className="w-8 h-8" /></div>
              <h1 className="text-2xl font-extrabold">Just<span className="text-amber-600">Local</span> Rider App</h1>
            </div>
            <form onSubmit={handleRiderLogin} className="space-y-3.5">
              <input type="text" required placeholder="Rider Full Name" value={riderLoginForm.name} onChange={(e) => setRiderLoginForm({ ...riderLoginForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="tel" required placeholder="Mobile Number" value={riderLoginForm.phone} onChange={(e) => setRiderLoginForm({ ...riderLoginForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="text" required placeholder="Vehicle Registration No. (MH-46-BK-4821)" value={riderLoginForm.vehicleNo} onChange={(e) => setRiderLoginForm({ ...riderLoginForm, vehicleNo: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-xl bg-amber-600 text-white font-bold text-sm">Go Online &amp; Start Shifts</button>
            </form>
          </div>
        ) : (
          <>
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center">{getInitials(riderUser.name)}</div>
                <div><p className="text-xs font-bold">{riderUser.name}</p><p className="text-[10px] text-slate-300">{riderUser.vehicleNo}</p></div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setRiderOnline(!riderOnline)} className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${riderOnline ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'}`}>{riderOnline ? '● ON DUTY' : '○ OFFLINE'}</button>
                <button onClick={() => setRiderUser(null)} className="p-1.5 rounded-lg bg-slate-800"><LogOut className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="grid grid-cols-2 bg-white border-b">
              <button onClick={() => setRiderTab('ACTIVE')} className={`py-2.5 text-xs font-extrabold border-b-2 ${riderTab === 'ACTIVE' ? 'border-amber-600 text-amber-700' : 'border-transparent text-slate-500'}`}>Active Tasks ({orders.filter((o) => o.status !== 'DELIVERED').length})</button>
              <button onClick={() => setRiderTab('HISTORY')} className={`py-2.5 text-xs font-extrabold border-b-2 ${riderTab === 'HISTORY' ? 'border-amber-600 text-amber-700' : 'border-transparent text-slate-500'}`}>Completed ({orders.filter((o) => o.status === 'DELIVERED').length})</button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
              {orders.filter((o) => (riderTab === 'ACTIVE' ? o.status !== 'DELIVERED' : o.status === 'DELIVERED')).map((ord) => (
                <div key={ord.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex justify-between text-xs font-extrabold"><span>{ord.id}</span><span className="text-amber-700">Earn ₹{ord.payout}</span></div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border text-xs"><p className="font-bold">Pickup: {ord.pharmacyName}</p></div>
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs"><p className="font-bold">Drop: {ord.patientName} ({ord.patientPhone})</p><p className="text-[11px]">{ord.deliveryAddress}</p></div>
                  {ord.status === 'READY_FOR_PICKUP' && (
                    <button onClick={() => handleAdvanceDelivery(ord, 'OUT_FOR_DELIVERY')} className="w-full py-2.5 rounded-xl bg-amber-600 text-white font-bold text-xs">Confirm Pickup from Pharmacy</button>
                  )}
                  {ord.status === 'OUT_FOR_DELIVERY' && (
                    <button onClick={() => handleAdvanceDelivery(ord, 'DELIVERED')} className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs">Mark Medicine Delivered</button>
                  )}
                  {ord.status === 'DELIVERED' && <div className="text-center text-xs font-extrabold text-emerald-700">✓ Delivered</div>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
