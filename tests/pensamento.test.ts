import { test } from "node:test";
import assert from "node:assert/strict";
import {
  abstrair,
  analisarProblema,
  conferirOrdem,
  detectarPadrao,
  ordenarCartoes,
  validarProblema,
} from "../src/pensamento.ts";
import { PROBLEMA_DEMO } from "../src/demo.ts";

test("ordem sugerida respeita todas as dependências", () => {
  const ordem = ordenarCartoes(PROBLEMA_DEMO.cartoes);
  const conferencia = conferirOrdem(PROBLEMA_DEMO, ordem.map((c) => c.id));
  assert.equal(conferencia.perfeita, true);
  assert.equal(conferencia.nota, 100);
  assert.equal(ordem.length, 8);
});

test("dependência em círculo é erro explicado", () => {
  assert.throws(
    () =>
      ordenarCartoes([
        { id: "a", titulo: "A", pilar: "algoritmo", dependeDe: ["b"] },
        { id: "b", titulo: "B", pilar: "algoritmo", dependeDe: ["a"] },
      ]),
    /círculo/,
  );
});

test("validação recusa pilar desconhecido, id repetido e dependência fantasma", () => {
  assert.throws(
    () => validarProblema({ titulo: "X", cartoes: [{ id: "a", titulo: "A", pilar: "magia" }] }),
    /pilar desconhecido/,
  );
  assert.throws(
    () =>
      validarProblema({
        titulo: "X",
        cartoes: [
          { id: "a", titulo: "A", pilar: "algoritmo" },
          { id: "a", titulo: "B", pilar: "algoritmo" },
        ],
      }),
    /repetido/,
  );
  assert.throws(
    () =>
      validarProblema({
        titulo: "X",
        cartoes: [{ id: "a", titulo: "A", pilar: "algoritmo", dependeDe: ["zzz"] }],
      }),
    /não existe/,
  );
});

test("análise da demo: 4 pilares cobertos e nota máxima", () => {
  const a = analisarProblema(PROBLEMA_DEMO);
  assert.equal(a.totalCartoes, 8);
  assert.equal(a.dependencias, 8);
  assert.equal(a.pilaresCobertos, 4);
  assert.equal(a.nota, 100);
  assert.deepEqual(a.avisos, []);
  for (const c of a.cobertura) assert.equal(c.cartoes, 2);
});

test("pilar sem cartão vira aviso com pergunta-guia", () => {
  const a = analisarProblema({
    titulo: "Só decompor",
    cartoes: [{ id: "a", titulo: "Quebrar", pilar: "decomposicao" }],
  });
  assert.equal(a.pilaresCobertos, 1);
  assert.equal(a.avisos.length, 3);
  assert.match(a.avisos[0], /Padrões/);
});

test("padrões: aritmética, geométrica, repetição e Fibonacci", () => {
  assert.deepEqual(
    (({ tipo, proximo }) => ({ tipo, proximo }))(detectarPadrao([2, 5, 8, 11])),
    { tipo: "aritmetica", proximo: 14 },
  );
  assert.deepEqual(
    (({ tipo, proximo }) => ({ tipo, proximo }))(detectarPadrao([3, 6, 12, 24])),
    { tipo: "geometrica", proximo: 48 },
  );
  assert.deepEqual(
    (({ tipo, proximo }) => ({ tipo, proximo }))(detectarPadrao([1, 2, 1, 2, 1, 2])),
    { tipo: "repeticao", proximo: 1 },
  );
  assert.deepEqual(
    (({ tipo, proximo }) => ({ tipo, proximo }))(detectarPadrao([1, 1, 2, 3, 5, 8])),
    { tipo: "soma-dos-anteriores", proximo: 13 },
  );
  assert.equal(detectarPadrao([4, 9, 2, 7]).tipo, "sem-padrao");
  assert.equal(detectarPadrao([1, 2]).proximo, null);
});

test("abstração separa essencial de ruído", () => {
  const r = abstrair([
    { nome: "prazo", relevante: true },
    { nome: "cor do papel", relevante: false },
    { nome: "orçamento", relevante: true },
    { nome: "fonte bonita", relevante: false },
  ]);
  assert.deepEqual(r.mantidos, ["prazo", "orçamento"]);
  assert.equal(r.taxaRuido, 50);
});

test("conferir ordem errada aponta as violações", () => {
  const invertida = [...PROBLEMA_DEMO.cartoes].reverse().map((c) => c.id);
  const c = conferirOrdem(PROBLEMA_DEMO, invertida);
  assert.equal(c.perfeita, false);
  assert.ok(c.nota < 100);
  assert.ok(c.violacoes.length > 0);
  assert.match(c.violacoes[0], /precisa vir depois/);
  assert.throws(() => conferirOrdem(PROBLEMA_DEMO, ["lista-convidados"]), /exatamente uma vez/);
});
