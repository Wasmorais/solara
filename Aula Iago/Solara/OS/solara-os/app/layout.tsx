import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Solara OS",
  description: "Sistema de orquestração de agentes IA para Vendas e Financeiro",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "system-ui, -apple-system, sans-serif", margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  );
}
