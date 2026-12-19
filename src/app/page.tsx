'use client';

import { useState } from 'react';
import Link from 'next/link';
import ShareButtons from '@/components/ShareButtons';

const OCASIONES = [
  { value: 'cumpleanos', label: 'Cumpleaños', defaultDate: '2027-01-15', color: '#be185d' },
  { value: 'matrimonio', label: 'Boda', defaultDate: '2027-05-15', color: '#a16207' },
  { value: 'comunion', label: 'Comunión', defaultDate: '2027-05-09', color: '#0369a1' },
  { value: 'navidad', label: 'Navidad', defaultDate: '2026-12-25', color: '#166534' },
  { value: 'reyes-magos', label: 'Reyes Magos', defaultDate: '2027-01-06', color: '#6b21a8' },
  { value: 'fin-de-ano', label: 'Nochevieja', defaultDate: '2026-12-31', color: '#b45309' },
  { value: 'aniversario', label: 'Aniversario', defaultDate: '2027-02-14', color: '#be123c' },
  { value: 'dia-de-la-madre', label: 'Día de la Madre', defaultDate: '2027-05-02', color: '#be185d' },
  { value: 'dia-del-padre', label: 'Día del Padre', defaultDate: '2027-03-19', color: '#0f766e' },
  { value: 'baby-shower', label: 'Baby shower', defaultDate: '2027-03-10', color: '#0d9488' },
  { value: 'revelacion-de-sexo', label: 'Revelación de sexo', defaultDate: '2027-03-10', color: '#7e22ce' },
  { value: 'flores-amarillas', label: 'Flores amarillas', defaultDate: '2027-03-21', color: '#ca8a04' },
];

const FEE_EUR = process.env.NEXT_PUBLIC_TREE_FEE_EUR || '2.99';
const PLATFORM_BIZUM = process.env.NEXT_PUBLIC_PLATFORM_BIZUM_PHONE || '600000000';

export default function HomePage() {
  const [form, setForm] = useState({
    owner_name: '',
    slug: '',
    occasion: 'cumpleanos',
    unlock_date: '2027-01-15',
    accentColor: '#be185d',
    pin: '',
    phone: '',
    payer_phone: '',
    fee_reference: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdSlug, setCreatedSlug] = useState('');
  const [copiedFee, setCopiedFee] = useState(false);

  async function copyFeeBizum() {
    const text = `Bizum: ${PLATFORM_BIZUM}\nImporte: ${FEE_EUR} €\nConcepto: Beraja ${form.slug || ''}`;
    await navigator.clipboard.writeText(text);
    setCopiedFee(true);
    setTimeout(() => setCopiedFee(false), 2000);
  }

  function handleOccasionChange(value: string) {
    const found = OCASIONES.find((o) => o.value === value);
    setForm((prev) => ({
      ...prev,
      occasion: value,
      unlock_date: found ? found.defaultDate : prev.unlock_date,
      accentColor: found ? found.color : prev.accentColor,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/trees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo crear el espacio.');
      setCreatedSlug(data.slug);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado.');
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10">
      <div className="max-w-xl mx-auto space-y-6">
        <header className="text-center space-y-2">
          <p className="text-sm uppercase tracking-widest text-amber-300">Beraja España</p>
          <h1 className="text-3xl font-bold">Crea tu espacio y recibe regalos por Bizum</h1>
          <p className="text-sm text-slate-300">
            Para cumpleaños, bodas, comuniones, Navidad o cualquier fecha especial. Recibes el dinero directo en tu Bizum y las dedicatorias se abren el día elegido.
          </p>
        </header>

        {createdSlug ? (
          <section className="rounded-2xl bg-emerald-950/70 border border-emerald-700 p-6 space-y-4 text-center">
            <h2 className="text-xl font-semibold text-emerald-200">Espacio registrado</h2>
            <p className="text-sm text-slate-200">
              En cuanto validemos tu Bizum de activación única quedará activo para recibir regalos.
            </p>
            <div className="rounded-lg bg-slate-900 p-3 font-mono text-sm break-all">
              /arbol/{createdSlug}
            </div>
            <Link
              href={`/arbol/${createdSlug}`}
              className="inline-block rounded-xl bg-amber-400 text-slate-950 font-semibold px-5 py-2.5"
            >
              Ver mi página
            </Link>
            <ShareButtons
              slug={createdSlug}
              ownerName={form.owner_name}
              occasion={form.occasion}
              occasionLabel={OCASIONES.find((o) => o.value === form.occasion)?.label}
            />
          </section>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl bg-slate-900 border border-slate-800 p-6">
            <div className="space-y-3">
              <h2 className="font-semibold text-amber-300">1. Ocasión y datos</h2>
              <select
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
                value={form.occasion}
                onChange={(e) => handleOccasionChange(e.target.value)}
              >
                {OCASIONES.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Nombre del homenajeado o familia"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
                value={form.owner_name}
                onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
              />
              <input
                required
                placeholder="Enlace único (ej. cumple-lucia)"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
              <label className="block text-xs text-slate-300 space-y-1">
                <span>Fecha en que se abren los mensajes e importes</span>
                <input
                  required
                  type="date"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
                  value={form.unlock_date}
                  onChange={(e) => setForm({ ...form, unlock_date: e.target.value })}
                />
              </label>
              <div className="flex items-center gap-3">
                <label className="text-sm text-slate-300 flex items-center gap-2">
                  Color principal
                  <input
                    type="color"
                    value={form.accentColor}
                    onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                    className="h-9 w-12 rounded bg-transparent"
                  />
                </label>
                <input
                  required
                  minLength={4}
                  maxLength={6}
                  placeholder="PIN privado (4 a 6 dígitos)"
                  className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
                  value={form.pin}
                  onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '') })}
                />
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-semibold text-amber-300">2. Tu Bizum (donde recibes los regalos)</h2>
              <input
                required
                maxLength={9}
                placeholder="Móvil español con Bizum (ej. 612345678)"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
              />
            </div>

            <div className="space-y-3 rounded-xl bg-slate-950 border border-amber-500/40 p-4">
              <h2 className="font-semibold text-amber-300">3. Activación única: {FEE_EUR} €</h2>
              <p className="text-xs text-slate-300">
                Envía un Bizum de {FEE_EUR} € al móvil <strong>{PLATFORM_BIZUM}</strong> y registra los datos de tu envío:
              </p>
              <button
                type="button"
                onClick={copyFeeBizum}
                className="rounded-lg bg-amber-400 text-slate-950 font-semibold px-3 py-1.5 text-xs"
              >
                {copiedFee ? 'Bizum copiado' : 'Copiar Bizum'}
              </button>
              <input
                required
                maxLength={9}
                placeholder="Móvil desde el que enviaste el Bizum (6... o 7...)"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm"
                value={form.payer_phone}
                onChange={(e) => setForm({ ...form, payer_phone: e.target.value.replace(/\D/g, '') })}
              />
              <input
                required
                minLength={4}
                maxLength={12}
                placeholder="Concepto o últimos dígitos de referencia"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm"
                value={form.fee_reference}
                onChange={(e) => setForm({ ...form, fee_reference: e.target.value })}
              />
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-semibold py-3 text-sm"
            >
              {loading ? 'Guardando...' : 'Crear mi página'}
            </button>
          </form>
        )}

        <footer className="text-center text-[11px] text-slate-500 pt-2">
          Beraja España · Los números de teléfono se utilizan únicamente para mostrar el destino de Bizum elegido por el organizador.
        </footer>
      </div>
    </main>
  );
}
