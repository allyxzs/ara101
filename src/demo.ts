// demo.ts — demonstração determinística do ARA 101: organizar a
// festa da turma, problema de todo dia decomposto nos 4 pilares.
import { analisarProblema, type Analise, type Problema } from "./pensamento.ts";

export const PROBLEMA_DEMO: Problema = {
  titulo: "Organizar a festa da turma",
  contexto: "30 pessoas, salão do bairro, sábado que vem. Orçamento fechado.",
  cartoes: [
    { id: "lista-convidados", titulo: "Listar quem vai (30 pessoas)", pilar: "decomposicao" },
    { id: "orcamento", titulo: "Fechar o orçamento por pessoa", pilar: "abstracao", dependeDe: ["lista-convidados"] },
    { id: "cardapio", titulo: "Montar o cardápio pelo padrão das festas passadas", pilar: "padroes", dependeDe: ["orcamento"] },
    { id: "compras", titulo: "Comprar comida e bebida na quantidade certa", pilar: "algoritmo", dependeDe: ["cardapio"] },
    { id: "salao", titulo: "Reservar o salão e as mesas", pilar: "decomposicao" },
    { id: "musica", titulo: "Playlist com o padrão que a turma sempre pede", pilar: "padroes", dependeDe: ["lista-convidados"] },
    { id: "descartar-ruido", titulo: "Ignorar cor da toalha e enfeite caro (ruído)", pilar: "abstracao", dependeDe: ["orcamento"] },
    { id: "montagem", titulo: "Montar tudo no dia, na ordem: mesas → comida → som", pilar: "algoritmo", dependeDe: ["compras", "salao", "musica"] },
  ],
  // Refrigerantes por festa passada: o consumo dobra a cada ano.
  sequencia: [3, 6, 12, 24],
  atributos: [
    { nome: "número de pessoas", relevante: true },
    { nome: "orçamento por pessoa", relevante: true },
    { nome: "restrições alimentares", relevante: true },
    { nome: "cor da toalha", relevante: false },
    { nome: "enfeite importado", relevante: false },
    { nome: "signo dos convidados", relevante: false },
  ],
};

export interface DadosDemo {
  agente: string;
  referencia: string;
  problema: Problema;
  analise: Analise;
}

export function executarDemo(): DadosDemo {
  return {
    agente: "ara101",
    referencia: "2026-12-16",
    problema: PROBLEMA_DEMO,
    analise: analisarProblema(PROBLEMA_DEMO),
  };
}

export function demoTexto(): string {
  const { analise: a, problema } = executarDemo();
  const linhas: string[] = [];
  linhas.push("ARA 101 · Pensamento Computacional — demo (dados fictícios, referência 2026-12-16)");
  linhas.push("");
  linhas.push(`Problema: ${a.titulo} — ${a.contexto}`);
  linhas.push(`Cartões: ${a.totalCartoes} · dependências: ${a.dependencias} · nota do plano: ${a.nota}/100`);
  linhas.push("");
  linhas.push("Cobertura dos 4 pilares:");
  for (const c of a.cobertura) {
    linhas.push(`  ${c.nome.padEnd(14)} ${c.cartoes} cartão(ões) (${c.percentual}%)`);
  }
  linhas.push("");
  linhas.push("Algoritmo (ordem sugerida dos passos):");
  a.ordemSugerida.forEach((c, i) => {
    linhas.push(`  ${i + 1}. [${c.pilar}] ${c.titulo}`);
  });
  if (a.padrao) {
    linhas.push("");
    linhas.push(`Padrão na sequência ${problema.sequencia!.join(", ")}: ${a.padrao.descricao} Próximo termo previsto: ${a.padrao.proximo}.`);
  }
  if (a.abstracao) {
    linhas.push("");
    linhas.push(`Abstração: ficam ${a.abstracao.mantidos.join(", ")}.`);
    linhas.push(`Ruído descartado (${a.abstracao.taxaRuido}%): ${a.abstracao.descartados.join(", ")}.`);
  }
  if (a.avisos.length > 0) {
    linhas.push("");
    linhas.push("Avisos:");
    for (const aviso of a.avisos) linhas.push(`  - ${aviso}`);
  }
  return linhas.join("\n") + "\n";
}
