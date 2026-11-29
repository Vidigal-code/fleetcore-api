import type { Metadata } from 'next';

import { AppProviders } from '@/processes/app/providers/app-providers';
import { appConfig } from '@/shared/config/env';
import { buildThemeBootstrapScript } from '@/shared/config/theme';

import './globals.css';

export const metadata: Metadata = {
  title: `${appConfig.appName} · Gestão de Frota`,
  description:
    'Painel completo para administração de veículos, modelos e marcas com cache inteligente e auditoria.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: buildThemeBootstrapScript() }} />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
