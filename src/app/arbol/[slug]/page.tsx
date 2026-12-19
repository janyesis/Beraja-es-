import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase';
import GiftForm from './GiftForm';
import OwnerGiftsPanel from './OwnerGiftsPanel';
import ShareButtons from '@/components/ShareButtons';

export const dynamic = 'force-dynamic';

const OCCASION_META: Record<string, { label: string; titlePrefix: string }> = {
  cumpleanos: { label: 'Cumpleaños', titlePrefix: 'El cumple de' },
  matrimonio: { label: 'Boda', titlePrefix: 'La boda de' },
  comunion: { label: 'Comunión', titlePrefix: 'La comunión de' },
  navidad: { label: 'Navidad', titlePrefix: 'El árbol de' },
  'reyes-magos': { label: 'Reyes Magos', titlePrefix: 'Los Reyes de' },
  'fin-de-ano': { label: 'Nochevieja', titlePrefix: 'El brindis de' },
  aniversario: { label: 'Aniversario', titlePrefix: 'El aniversario de' },
  'dia-de-la-madre': { label: 'Día de la Madre', titlePrefix: 'Para mamá' },
  'dia-del-padre': { label: 'Día del Padre', titlePrefix: 'Para papá' },
  'baby-shower': { label: 'Baby shower', titlePrefix: 'La llegada de' },
  'revelacion-de-sexo': { label: 'Revelación', titlePrefix: 'La sorpresa de' },
  'flores-amarillas': { label: 'Flores amarillas', titlePrefix: 'Las flores de' },
};

type PublicGift = {
  id: string;
  sender_name: string;
  wrap_style: string;
  amount_eur: number | null;
  message: string | null;
};

export default async function TreePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data: tree } = await supabaseAdmin.rpc('get_public_tree', { p_slug: slug });

  if (!tree) notFound();

  const meta = OCCASION_META[tree.occasion] || OCCASION_META.cumpleanos;
  const accent = tree.tree_style?.accentColor || '#be185d';
  const gifts: PublicGift[] = Array.isArray(tree.gifts) ? tree.gifts : [];

  const unlockDateText = new Date(tree.unlock_at).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Madrid',
  });

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10">
      <div className="max-w-xl mx-auto space-y-6">
        <header className="text-center space-y-2">
          <span
            className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-white"
            style={{ backgroundColor: accent }}
          >
            {meta.label}
          </span>
          <h1 className="text-3xl font-bold">
            {meta.titlePrefix} {tree.owner_name}
          </h1>
          <p className="text-xs text-slate-400">
            {tree.unlocked
              ? '¡Ya se abrieron los regalos y dedicatorias!'
              : `Los importes y dedicatorias se abrirán el ${unlockDateText}.`}
          </p>
          <ShareButtons
            slug={tree.slug}
            ownerName={tree.owner_name}
            occasion={tree.occasion}
            occasionLabel={meta.label}
            unlockDateText={unlockDateText}
            giftsCount={gifts.length}
            senderNames={gifts.map((g) => g.sender_name)}
          />
        </header>

        {tree.plan_status !== 'active' ? (
          <div className="rounded-2xl bg-amber-950/60 border border-amber-600/50 p-5 text-center space-y-2">
            <p className="font-semibold text-amber-200">Página pendiente de activación</p>
            <p className="text-xs text-slate-300">
              Estamos validando el Bizum de activación. En unos minutos quedará lista para recibir regalos.
            </p>
          </div>
        ) : (
          <GiftForm treeId={tree.id} bizumPhone={tree.bizum_phone} />
        )}

        <section className="space-y-3">
          <h2 className="font-semibold text-sm text-slate-300">
            Regalos recibidos ({gifts.length})
          </h2>
          {gifts.length === 0 ? (
            <p className="text-xs text-slate-500">Aún no hay regalos. ¡Sé el primero en dejar uno!</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {gifts.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span>{g.sender_name}</span>
                    {tree.unlocked && g.amount_eur !== null ? (
                      <span className="text-emerald-300">{g.amount_eur} €</span>
                    ) : (
                      <span className="text-xs text-amber-300">Cerrado</span>
                    )}
                  </div>
                  {tree.unlocked && g.message ? (
                    <p className="text-xs text-slate-300 italic">“{g.message}”</p>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Dedicatoria oculta hasta el {unlockDateText}.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <OwnerGiftsPanel treeId={tree.id} />
      </div>
    </main>
  );
}
