// grafico.ts — SVG gerado pelo próprio código (determinístico):
// cobertura dos 4 pilares no problema da demo, preto + verde-lima.
import { executarDemo } from "./demo.ts";

function escapar(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function gerarGrafico(): string {
  const { analise: a } = executarDemo();
  const largura = 920;
  const altura = 460;
  const margemE = 230;
  const areaW = largura - margemE - 90;
  const topo = 110;
  const slot = 78;
  const partes: string[] = [];
  partes.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" font-family="Segoe UI, Arial, sans-serif">`);
  partes.push(`<defs><linearGradient id="lima" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#65a30d"/><stop offset="1" stop-color="#a3e635"/></linearGradient></defs>`);
  partes.push(`<rect width="${largura}" height="${altura}" rx="24" fill="#050505"/>`);
  partes.push(`<text x="48" y="52" font-size="27" font-weight="700" fill="#f7fee7">Os 4 pilares em ação</text>`);
  partes.push(`<text x="48" y="78" font-size="14" fill="#a3a380">ARA 101 · Pensamento Computacional — "${escapar(a.titulo)}", nota do plano ${a.nota}/100</text>`);
  a.cobertura.forEach((c, i) => {
    const y = topo + i * slot;
    const w = Math.round((c.percentual / 100) * areaW);
    partes.push(`<text x="${margemE - 18}" y="${y + 30}" font-size="17" font-weight="700" fill="#ecfccb" text-anchor="end">${escapar(c.nome)}</text>`);
    partes.push(`<rect x="${margemE}" y="${y}" width="${areaW}" height="42" rx="21" fill="#ffffff" fill-opacity="0.08"/>`);
    if (w > 0) {
      partes.push(`<rect x="${margemE}" y="${y}" width="${Math.max(w, 42)}" height="42" rx="21" fill="url(#lima)"/>`);
    }
    partes.push(`<text x="${margemE + areaW + 16}" y="${y + 30}" font-size="19" font-weight="700" fill="#a3e635">${c.cartoes} · ${c.percentual}%</text>`);
  });
  partes.push(`<text x="48" y="${altura - 26}" font-size="13" fill="#a3a380">${a.totalCartoes} cartões · ${a.dependencias} dependências · padrão detectado: ${escapar(a.padrao?.descricao ?? "-")}</text>`);
  partes.push(`</svg>`);
  return partes.join("\n") + "\n";
}
