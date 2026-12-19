import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Beraja España · Regalos por Bizum y dedicatorias sorpresa',
  description:
    'Crea tu página para cumpleaños, bodas, comuniones, Navidad o cualquier fecha especial y recibe regalos directos por Bizum.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
