'use client';

import { useState } from 'react';

type PrivateGift = {
  id: string;
  sender_name: string;
  amount_eur: number;
  reference_last6: string;
  message: string;
};

export default function OwnerGiftsPanel({ treeId }: { treeId: string }) {
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<{
    total_eur: number;
    count: number;
    gifts: PrivateGift[];
  } | null>(null);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/trees/owner-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tree_id: treeId, pin }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || 'No se pudo validar el PIN.');
      return;
    }
    setData(json);
  }

  if (!open) {
    return (
      <div className="text-center pt-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-xs text-slate-400 underline hover:text-amber-300"
        >
          Soy el organizador · Ver resumen privado con mi PIN
        </button>
      </div>
    );
  }

  return (
    <section className="rounded-2xl bg-slate-900 border border-amber-500/40 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-amber-300 text-sm">Vista privada del organizador</h2>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setData(null);
            setPin('');
            setError('');
          }}
          className="text-xs text-slate-400 hover:text-slate-200"
        >
          Cerrar
        </button>
      </div>

      {!data ? (
        <form onSubmit={handleUnlock} className="flex gap-2">
          <input
            required
            type="password"
            maxLength={6}
            placeholder="Tu PIN (4-6 dígitos)"
            className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-amber-400 text-slate-950 font-semibold px-4 py-2 text-sm"
          >
            {loading ? 'Validando...' : 'Ver'}
          </button>
        </form>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl bg-emerald-950/60 border border-emerald-700/60 p-3 flex justify-between items-center text-sm">
            <span>Total recibido ({data.count} regalos)</span>
            <strong className="text-emerald-300 text-base">
              {data.total_eur.toLocaleString('es-ES', { minimumFractionDigits: 2 })} €
            </strong>
          </div>

          {data.gifts.length === 0 ? (
            <p className="text-xs text-slate-400">Aún no tienes regalos registrados.</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {data.gifts.map((g) => (
                <div
                  key={g.id}
                  className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs space-y-1"
                >
                  <div className="flex justify-between font-semibold text-slate-100">
                    <span>{g.sender_name}</span>
                    <span className="text-amber-300">{g.amount_eur} €</span>
                  </div>
                  <p className="text-slate-400">Ref. Bizum: {g.reference_last6}</p>
                  <p className="text-slate-300 italic">“{g.message}”</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}
    </section>
  );
}
