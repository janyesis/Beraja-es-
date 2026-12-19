'use client';

import { useState } from 'react';

type Props = {
  slug: string;
  ownerName: string;
  occasion?: string;
  occasionLabel?: string;
  unlockDateText?: string;
  giftsCount?: number;
  senderNames?: string[];
};

const CARD_THEMES: Record<
  string,
  { label: string; prefix: string; bg: string; accent: string; secondary: string; kind: string }
> = {
  cumpleanos: { label: 'Cumpleaños', prefix: 'El cumple de', bg: '#FDF2F8', accent: '#BE185D', secondary: '#F59E0B', kind: 'cake' },
  matrimonio: { label: 'Boda', prefix: 'La boda de', bg: '#FAF8F2', accent: '#A16207', secondary: '#EAB308', kind: 'ring' },
  comunion: { label: 'Comunión', prefix: 'La comunión de', bg: '#F0F9FF', accent: '#0369A1', secondary: '#38BDF8', kind: 'gift' },
  navidad: { label: 'Navidad', prefix: 'El árbol de', bg: '#F4F1EA', accent: '#166534', secondary: '#DC2626', kind: 'tree' },
  'reyes-magos': { label: 'Reyes Magos', prefix: 'Los Reyes de', bg: '#F4EFFA', accent: '#6B21A8', secondary: '#EAB308', kind: 'gift' },
  'fin-de-ano': { label: 'Nochevieja', prefix: 'El brindis de', bg: '#F5F0E6', accent: '#B45309', secondary: '#F59E0B', kind: 'gift' },
  aniversario: { label: 'Aniversario', prefix: 'El aniversario de', bg: '#FFF1F2', accent: '#BE123C', secondary: '#FB7185', kind: 'heart' },
  'dia-de-la-madre': { label: 'Día de la Madre', prefix: 'Para mamá', bg: '#FDF2F8', accent: '#BE185D', secondary: '#F472B6', kind: 'flower' },
  'dia-del-padre': { label: 'Día del Padre', prefix: 'Para papá', bg: '#F0FDFA', accent: '#0F766E', secondary: '#F59E0B', kind: 'gift' },
  'baby-shower': { label: 'Baby shower', prefix: 'La llegada de', bg: '#F0FDFA', accent: '#0D9488', secondary: '#5EEAD4', kind: 'gift' },
  'revelacion-de-sexo': { label: 'Revelación', prefix: 'La sorpresa de', bg: '#FAF5FF', accent: '#7E22CE', secondary: '#EC4899', kind: 'gift' },
  'flores-amarillas': { label: 'Flores amarillas', prefix: 'Las flores de', bg: '#FEFCE8', accent: '#CA8A04', secondary: '#FACC15', kind: 'flower' },
};

function drawCenterIllustration(
  ctx: CanvasRenderingContext2D,
  kind: string,
  accent: string,
  secondary: string
) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.beginPath();
  ctx.ellipse(540, 1110, 230, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'tree') {
    ctx.fillStyle = '#5C4033';
    ctx.fillRect(514, 1025, 52, 70);
    ctx.fillStyle = accent;

    ctx.beginPath();
    ctx.moveTo(540, 700);
    ctx.lineTo(420, 845);
    ctx.lineTo(660, 845);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(540, 780);
    ctx.lineTo(395, 940);
    ctx.lineTo(685, 940);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(540, 865);
    ctx.lineTo(365, 1035);
    ctx.lineTo(715, 1035);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#EAB308';
    ctx.beginPath();
    ctx.arc(540, 682, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.arc(500, 820, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(585, 900, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.arc(475, 985, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(605, 995, 16, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'cake') {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(390, 910, 300, 145, 28);
    ctx.fill();
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.roundRect(430, 815, 220, 105, 22);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(528, 735, 24, 80);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(540, 710, 18, 28, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'flower') {
    ctx.fillStyle = '#15803D';
    ctx.fillRect(528, 900, 24, 175);
    ctx.fillStyle = secondary;

    ctx.beginPath();
    ctx.arc(540, 775, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(615, 830, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(585, 915, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(495, 915, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(465, 830, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(540, 850, 56, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'ring') {
    ctx.lineWidth = 28;
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.arc(490, 910, 95, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = secondary;
    ctx.beginPath();
    ctx.arc(590, 910, 95, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'heart') {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(540, 1045);
    ctx.bezierCurveTo(380, 940, 355, 825, 445, 770);
    ctx.bezierCurveTo(500, 738, 530, 775, 540, 802);
    ctx.bezierCurveTo(550, 775, 580, 738, 635, 770);
    ctx.bezierCurveTo(725, 825, 700, 940, 540, 1045);
    ctx.fill();
  } else {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(405, 855, 270, 200, 26);
    ctx.fill();
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.roundRect(385, 805, 310, 62, 18);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(522, 805, 36, 250);
  }
  ctx.restore();
}
async function generateCardBlob(
  slug: string,
  ownerName: string,
  occasionKey: string,
  unlockDateText: string,
  giftsCount: number,
  senderNames: string[]
): Promise<Blob> {
  const theme = CARD_THEMES[occasionKey] || CARD_THEMES.cumpleanos;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.fillStyle = '#44403C';
  ctx.font = 'italic 40px Georgia, serif';
  ctx.fillText(`Beraja · ${theme.label}`, 84, 130);

  ctx.fillStyle = '#57534E';
  ctx.font = '32px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Regalos por Bizum', 996, 130);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 104px Georgia, serif';
  ctx.fillText(theme.prefix, 84, 300);

  ctx.fillStyle = theme.accent;
  ctx.font = 'bold 108px Georgia, serif';
  ctx.fillText(ownerName.slice(0, 18), 84, 425);

  drawCenterIllustration(ctx, theme.kind, theme.accent, theme.secondary);

  if (senderNames.length > 0) {
    const shown = senderNames.slice(-3);
    const boxW = 275;
    const gap = 24;
    const totalW = shown.length * boxW + (shown.length - 1) * gap;
    const startX = (1080 - totalW) / 2;

    shown.forEach((name, idx) => {
      const bx = startX + idx * (boxW + gap);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(bx, 1155, boxW, 88, 22);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = theme.accent;
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('Regalo de', bx + 22, 1192);

      ctx.fillStyle = '#1C1917';
      ctx.font = '600 28px system-ui, sans-serif';
      ctx.fillText(name.slice(0, 14), bx + 22, 1226);
    });
  }

  ctx.fillStyle = '#1C1917';
  ctx.font = '600 58px Georgia, serif';
  const countLine =
    giftsCount === 0
      ? 'Todavía no hay regalos.'
      : `Ya tiene ${giftsCount} ${giftsCount === 1 ? 'regalo' : 'regalos'}.`;
  ctx.fillText(countLine, 84, 1365);

  ctx.fillStyle = '#292524';
  ctx.font = 'italic 54px Georgia, serif';
  ctx.fillText(
    unlockDateText ? `Se abren el ${unlockDateText}.` : 'Se abren el día de la celebración.',
    84,
    1450
  );

  ctx.fillStyle = '#57534E';
  ctx.font = '32px system-ui, sans-serif';
  ctx.fillText('Déjame uno aquí:', 84, 1580);

  const host = typeof window !== 'undefined' ? window.location.host : 'beraja-es.vercel.app';
  const shortUrl = `${host}/arbol/${slug}`;
  ctx.font = '600 34px system-ui, sans-serif';
  const pillW = Math.min(912, ctx.measureText(shortUrl).width + 76);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#D6D3D1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(84, 1615, pillW, 84, 42);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1C1917';
  ctx.fillText(shortUrl, 122, 1669);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('No se pudo crear la imagen'));
    }, 'image/png');
  });
}

export default function ShareButtons({
  slug,
  ownerName,
  occasion = 'cumpleanos',
  occasionLabel,
  unlockDateText = '',
  giftsCount = 0,
  senderNames = [],
}: Props) {
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  function getFullUrl() {
    if (typeof window === 'undefined') return `/arbol/${slug}`;
    return window.location.origin + '/arbol/' + slug;
  }

  async function handleShareCard() {
    setSharing(true);
    const url = getFullUrl();
    const motivo = occasionLabel ? ' de ' + occasionLabel : '';
    const text =
      'Déjame un regalo por Bizum en mi página' +
      motivo +
      ' para ' +
      ownerName +
      ':\n' +
      url;

    try {
      const blob = await generateCardBlob(
        slug,
        ownerName,
        occasion,
        unlockDateText,
        giftsCount,
        senderNames
      );
      const file = new File([blob], `beraja-es-${slug}.png`, { type: 'image/png' });

      if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Beraja - ${ownerName}`,
          text,
        });
        setSharing(false);
        return;
      }
    } catch {
      // Fallback directo a WhatsApp
    }

    setSharing(false);
    const waUrl = 'https://wa.me' + '?text=' + encodeURIComponent(text);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  async function handleDownloadCard() {
    const blob = await generateCardBlob(
      slug,
      ownerName,
      occasion,
      unlockDateText,
      giftsCount,
      senderNames
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `beraja-es-${slug}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(getFullUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap justify-center gap-2 pt-2">
      <button
        type="button"
        onClick={handleShareCard}
        disabled={sharing}
        className="rounded-xl bg-green-500 hover:bg-green-400 disabled:opacity-60 text-slate-950 font-semibold px-4 py-2.5 text-sm"
      >
        {sharing ? 'Preparando tarjeta...' : 'Compartir tarjeta en WhatsApp'}
      </button>
      <button
        type="button"
        onClick={handleDownloadCard}
        className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold px-4 py-2.5 text-sm"
      >
        Descargar tarjeta
      </button>
      <button
        type="button"
        onClick={handleCopyLink}
        className="rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium px-4 py-2.5 text-sm border border-slate-700"
      >
        {copied ? 'Enlace copiado' : 'Copiar enlace'}
      </button>
    </div>
  );
}
