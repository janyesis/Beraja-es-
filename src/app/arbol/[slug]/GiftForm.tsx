'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function GiftForm({
  treeId,
  bizumPhone,
}: {
  treeId: string;
  bizumPhone: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    sender_name: '',
    amount_eur: '',
    reference_last6: '',
    message: '',
    wrap_style: 'red-gold',
  });
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function copyBizum() {
    await navigator.clipboard.writeText(bizumPhone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/gifts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, tree_id: treeId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo registrar el regalo.');
      setSent(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-4">
      <div className="rounded-xl bg-slate-950 border border-emerald-700/50 p-4 space-y-2">
        <p className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
          1. Envía tu regalo por Bizum
        </p>
        <p className="text-sm text-slate-200">
          Móvil Bizum: <strong className="font-mono text-base">{bizumPhone}</strong>
        </p>
        <button
          type="button"
          onClick={copyBizum}
          className="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-3 py-1.5 text-xs"
        >
          {copied ? 'Móvil Bizum copiado' : 'Copiar Bizum'}
        </button>
      </div>

      {sent ? (
        <div className="rounded-xl bg-emerald-950/70 border border-emerald-700 p-4 text-center space-y-2">
          <p className="font-semibold text-emerald-200">¡Regalo guardado!</p>
          <p className="text-xs text-slate-300">
            Tu dedicatoria e importe quedarán cerrados hasta el día de la celebración.
          </p>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setForm({ sender_name: '', amount_eur: '', reference_last6: '', message: '', wrap_style: 'red-gold' });
            }}
            className="text-xs underline text-amber-300"
          >
            Enviar otro regalo
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
            2. Deja tu dedicatoria y comprobante
          </p>
          <input
            required
            placeholder="Tu nombre"
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
            value={form.sender_name}
            onChange={(e) => setForm({ ...form, sender_name: e.target.value })}
          />
          <div className="flex gap-2">
            <input
              required
              type="number"
              step="0.01"
              min="1"
              placeholder="Importe (€)"
              className="w-1/2 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              value={form.amount_eur}
              onChange={(e) => setForm({ ...form, amount_eur: e.target.value })}
            />
            <input
              required
              minLength={4}
              maxLength={12}
              placeholder="Concepto o ref. Bizum"
              className="w-1/2 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
              value={form.reference_last6}
              onChange={(e) => setForm({ ...form, reference_last6: e.target.value })}
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="Escribe tu mensaje o dedicatoria..."
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-semibold py-3 text-sm"
          >
            {loading ? 'Guardando regalo...' : 'Guardar regalo y dedicatoria'}
          </button>
        </div>
      )}
    </form>
  );
}
