// pensamento.ts — núcleo do ARA 101 Pensamento Computacional.
//
// Quatro pilares para resolver problemas do dia a dia:
//   1. decomposição — quebrar o problema em cartões menores com
//      dependências (quem precisa vir antes de quem);
//   2. padrões — reconhecer sequências (aritmética, geométrica,
//      repetição) e prever o próximo termo;
//   3. abstração — separar o que importa do ruído;
//   4. algoritmo — a ordem final dos passos, conferível.
// Tudo local, determinístico e só com a biblioteca padrão do Node.

export type Pilar = "decomposicao" | "padroes" | "abstracao" | "algoritmo";

export const PILARES: { id: Pilar; nome: string; pergunta: string }[] = [
  { id: "decomposicao", nome: "Decomposição", pergunta: "Em que pedaços menores dá para quebrar?" },
  { id: "padroes", nome: "Padrões", pergunta: "O que se repete aqui? Já vi isso antes?" },
  { id: "abstracao", nome: "Abstração", pergunta: "O que importa de verdade? O que é ruído?" },
  { id: "algoritmo", nome: "Algoritmo", pergunta: "Qual é a ordem dos passos, do início ao fim?" },
];

export interface Cartao {
  id: string;
  titulo: string;
  pilar: Pilar;
  dependeDe?: string[];
}

export interface Atributo {
  nome: string;
  relevante: boolean;
}

export interface Problema {
  titulo: string;
  contexto?: string;
  cartoes: Cartao[];
  sequencia?: number[];
  atributos?: Atributo[];
}

export class ErroPensamento extends Error {}

const PILAR_IDS = new Set<string>(PILARES.map((p) => p.id));

export function validarProblema(bruto: unknown): Problema {
  if (typeof bruto !== "object" || bruto === null) {
    throw new ErroPensamento("o problema precisa ser um objeto JSON");
  }
  const p = bruto as Record<string, unknown>;
  if (typeof p.titulo !== "string" || !p.titulo.trim()) {
    throw new ErroPensamento("dê um título ao problema (campo titulo)");
  }
  if (!Array.isArray(p.cartoes) || p.cartoes.length === 0) {
    throw new ErroPensamento("quebre o problema em pelo menos um cartão (campo cartoes)");
  }
  const ids = new Set<string>();
  const cartoes: Cartao[] = p.cartoes.map((c, i) => {
    if (typeof c !== "object" || c === null) {
      throw new ErroPensamento(`cartão ${i + 1} não é um objeto`);
    }
    const cartao = c as Record<string, unknown>;
    const id = String(cartao.id ?? "");
    const titulo = String(cartao.titulo ?? "");
    const pilar = String(cartao.pilar ?? "");
    if (!id || !titulo) throw new ErroPensamento(`cartão ${i + 1} precisa de id e titulo`);
    if (ids.has(id)) throw new ErroPensamento(`id de cartão repetido: ${id}`);
    ids.add(id);
    if (!PILAR_IDS.has(pilar)) {
      throw new ErroPensamento(
        `pilar desconhecido no cartão ${id}: "${pilar}" (use decomposicao, padroes, abstracao ou algoritmo)`,
      );
    }
    const dependeDe = Array.isArray(cartao.dependeDe)
      ? cartao.dependeDe.map(String)
      : [];
    return { id, titulo, pilar: pilar as Pilar, dependeDe };
  });
  for (const c of cartoes) {
    for (const dep of c.dependeDe ?? []) {
      if (!ids.has(dep)) {
        throw new ErroPensamento(`cartão ${c.id} depende de "${dep}", que não existe`);
      }
      if (dep === c.id) throw new ErroPensamento(`cartão ${c.id} depende dele mesmo`);
    }
  }
  const sequencia = Array.isArray(p.sequencia)
    ? p.sequencia.map((n) => {
        const v = Number(n);
        if (!Number.isFinite(v)) throw new ErroPensamento("a sequência só aceita números");
        return v;
      })
    : undefined;
  const atributos = Array.isArray(p.atributos)
    ? p.atributos.map((a) => {
        const at = a as Record<string, unknown>;
        return { nome: String(at.nome ?? ""), relevante: at.relevante === true };
      }).filter((a) => a.nome)
    : undefined;
  return {
    titulo: p.titulo,
    contexto: typeof p.contexto === "string" ? p.contexto : undefined,
    cartoes,
    sequencia,
    atributos,
  };
}

/** Ordem topológica determinística (desempate pela ordem de entrada). */
export function ordenarCartoes(cartoes: Cartao[]): Cartao[] {
  const restantes = [...cartoes];
  const feitos = new Set<string>();
  const ordem: Cartao[] = [];
  while (restantes.length > 0) {
    const idx = restantes.findIndex((c) =>
      (c.dependeDe ?? []).every((d) => feitos.has(d)),
    );
    if (idx === -1) {
      const presos = restantes.map((c) => c.id).join(", ");
      throw new ErroPensamento(
        `dependências em círculo entre: ${presos}. Alguém precisa vir primeiro — revise quem depende de quem.`,
      );
    }
    const [cartao] = restantes.splice(idx, 1);
    feitos.add(cartao.id);
    ordem.push(cartao);
  }
  return ordem;
}

export interface CoberturaPilar {
  pilar: Pilar;
  nome: string;
  cartoes: number;
  percentual: number;
}

export interface Padrao {
  tipo: "aritmetica" | "geometrica" | "repeticao" | "soma-dos-anteriores" | "sem-padrao";
  descricao: string;
  proximo: number | null;
}

export function detectarPadrao(sequencia: number[]): Padrao {
  if (sequencia.length < 3) {
    return { tipo: "sem-padrao", descricao: "Sequência curta demais: junte pelo menos 3 termos para enxergar um padrão.", proximo: null };
  }
  const difs = sequencia.slice(1).map((v, i) => v - sequencia[i]);
  if (difs.every((d) => d === difs[0])) {
    return {
      tipo: "aritmetica",
      descricao: `Sempre ${difs[0] >= 0 ? "+" : ""}${difs[0]} a cada passo (progressão aritmética).`,
      proximo: sequencia[sequencia.length - 1] + difs[0],
    };
  }
  if (sequencia.every((v) => v !== 0)) {
    const razoes = sequencia.slice(1).map((v, i) => v / sequencia[i]);
    if (razoes.every((r) => Math.abs(r - razoes[0]) < 1e-9)) {
      return {
        tipo: "geometrica",
        descricao: `Sempre ×${razoes[0]} a cada passo (progressão geométrica).`,
        proximo: sequencia[sequencia.length - 1] * razoes[0],
      };
    }
  }
  for (let periodo = 1; periodo <= Math.floor(sequencia.length / 2); periodo++) {
    const ok = sequencia.every((v, i) => i < periodo || v === sequencia[i - periodo]);
    if (ok) {
      return {
        tipo: "repeticao",
        descricao: `Bloco de ${periodo} termo(s) se repetindo: ${sequencia.slice(0, periodo).join(", ")}.`,
        proximo: sequencia[sequencia.length - periodo],
      };
    }
  }
  const somaOk = sequencia.every(
    (v, i) => i < 2 || v === sequencia[i - 1] + sequencia[i - 2],
  );
  if (somaOk) {
    return {
      tipo: "soma-dos-anteriores",
      descricao: "Cada termo é a soma dos dois anteriores (como Fibonacci).",
      proximo: sequencia[sequencia.length - 1] + sequencia[sequencia.length - 2],
    };
  }
  return { tipo: "sem-padrao", descricao: "Nenhum padrão simples apareceu: talvez faltem termos, ou o padrão seja outro.", proximo: null };
}

export interface Abstracao {
  mantidos: string[];
  descartados: string[];
  taxaRuido: number; // 0..100, % de atributos descartados
}

export function abstrair(atributos: Atributo[]): Abstracao {
  const mantidos = atributos.filter((a) => a.relevante).map((a) => a.nome);
  const descartados = atributos.filter((a) => !a.relevante).map((a) => a.nome);
  const taxaRuido = atributos.length === 0
    ? 0
    : Math.round((descartados.length / atributos.length) * 100);
  return { mantidos, descartados, taxaRuido };
}

export interface Analise {
  titulo: string;
  contexto?: string;
  totalCartoes: number;
  dependencias: number;
  ordemSugerida: { id: string; titulo: string; pilar: Pilar }[];
  cobertura: CoberturaPilar[];
  pilaresCobertos: number;
  nota: number; // 0..100
  avisos: string[];
  padrao: Padrao | null;
  abstracao: Abstracao | null;
}

export function analisarProblema(problema: Problema): Analise {
  const ordem = ordenarCartoes(problema.cartoes);
  const total = problema.cartoes.length;
  const cobertura = PILARES.map((p) => {
    const n = problema.cartoes.filter((c) => c.pilar === p.id).length;
    return {
      pilar: p.id, nome: p.nome, cartoes: n,
      percentual: Math.round((n / total) * 100),
    };
  });
  const pilaresCobertos = cobertura.filter((c) => c.cartoes > 0).length;
  const dependencias = problema.cartoes.reduce(
    (s, c) => s + (c.dependeDe?.length ?? 0), 0,
  );
  const avisos: string[] = [];
  for (const c of cobertura) {
    if (c.cartoes === 0) {
      const pilar = PILARES.find((p) => p.id === c.pilar)!;
      avisos.push(`Pilar ${c.nome} sem cartão. Pergunte-se: ${pilar.pergunta}`);
    }
  }
  if (dependencias === 0 && total > 1) {
    avisos.push("Nenhuma dependência marcada: os cartões podem ser feitos em qualquer ordem? Se não, ligue quem depende de quem.");
  }
  // Nota: 60 pts por cobrir os 4 pilares + 40 por ter dependências
  // ligando os cartões (proporcional, teto em 1 por cartão).
  const nota = Math.round(
    (pilaresCobertos / 4) * 60 +
    Math.min(dependencias / Math.max(total - 1, 1), 1) * 40,
  );
  return {
    titulo: problema.titulo,
    contexto: problema.contexto,
    totalCartoes: total,
    dependencias,
    ordemSugerida: ordem.map((c) => ({ id: c.id, titulo: c.titulo, pilar: c.pilar })),
    cobertura,
    pilaresCobertos,
    nota,
    avisos,
    padrao: problema.sequencia ? detectarPadrao(problema.sequencia) : null,
    abstracao: problema.atributos ? abstrair(problema.atributos) : null,
  };
}

export interface ConferenciaOrdem {
  nota: number; // 0..100
  dependenciasOk: number;
  dependenciasTotal: number;
  violacoes: string[];
  perfeita: boolean;
}

/** Confere uma ordem proposta: toda dependência veio antes? */
export function conferirOrdem(problema: Problema, ordemIds: string[]): ConferenciaOrdem {
  const ids = new Set(problema.cartoes.map((c) => c.id));
  if (ordemIds.length !== ids.size || ordemIds.some((id) => !ids.has(id))) {
    throw new ErroPensamento("a ordem precisa conter cada cartão exatamente uma vez");
  }
  const posicao = new Map(ordemIds.map((id, i) => [id, i]));
  const titulo = new Map(problema.cartoes.map((c) => [c.id, c.titulo]));
  let ok = 0;
  let total = 0;
  const violacoes: string[] = [];
  for (const c of problema.cartoes) {
    for (const dep of c.dependeDe ?? []) {
      total++;
      if (posicao.get(dep)! < posicao.get(c.id)!) {
        ok++;
      } else {
        violacoes.push(`"${titulo.get(c.id)}" precisa vir depois de "${titulo.get(dep)}".`);
      }
    }
  }
  const nota = total === 0 ? 100 : Math.round((ok / total) * 100);
  return {
    nota, dependenciasOk: ok, dependenciasTotal: total,
    violacoes, perfeita: violacoes.length === 0,
  };
}
