'use client';

import { useState } from 'react';

type PendingPayment = {
  id: string;
  tree_id: string;
  amount_eur: number;
  payer_phone: string;
  reference_last6: string;
  created_at: string;
  trees: { slug: string; owner_name: string } | null;
};

export default function AdminPage() {
  const [secret, setSecret] = useState('');
  const [items, setItems] = useState<PendingPayment[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadPending(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/admin/approve', {
      headers: { 'x-admin-secret': secret },
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Clave incorrecta.');
      return;
    }
    setItems(data);
  }

  async function handleAction(treeId: string, approve: boolean) {
    await fetch('/api/admin/approve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-secret': secret,
      },
      body: JSON.stringify({ tree_id: treeId, approve }),
    });
    loadPending();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10">
      <div className="max-w-xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-amber-300">Panel Bizum · Beraja España</h1>

        {!items ? (
          <form onSubmit={loadPending} className="space-y-3 rounded-2xl bg-slate-900 border border-slate-800 p-5">
            <input
              required
              type="password"
              placeholder="ADMIN_SECRET"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-amber-400 text-slate-950 font-semibold py-2.5 text-sm"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            {items.length === 0 ? (
              <p className="text-sm text-slate-400">No hay Bizums pendientes por aprobar.</p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex items-center justify-between gap-3"
                >
                  <div className="text-xs space-y-1">
                    <p className="text-sm font-bold text-white">
                      {item.trees?.owner_name} ({item.trees?.slug})
                    </p>
                    <p className="text-slate-300">
                      Móvil: <strong>{item.payer_phone}</strong> · Ref: <strong>{item.reference_last6}</strong>
                    </p>
                    <p className="text-emerald-300 font-semibold">{item.amount_eur} €</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAction(item.tree_id, true)}
                      className="rounded-lg bg-emerald-500 text-slate-950 font-semibold px-3 py-1.5 text-xs"
                    >
                      Aprobar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(item.tree_id, false)}
                      className="rounded-lg bg-red-500/80 text-white font-semibold px-3 py-1.5 text-xs"
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
