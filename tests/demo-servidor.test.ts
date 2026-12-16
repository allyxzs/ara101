import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { demoTexto, executarDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";
import { criarServidor } from "../src/servidor.ts";

test("demo é determinística e traz os números da festa", () => {
  const d1 = executarDemo();
  const d2 = executarDemo();
  assert.deepEqual(d1.analise, d2.analise);
  assert.equal(d1.analise.nota, 100);
  assert.equal(d1.analise.padrao?.proximo, 48);
  assert.equal(d1.analise.abstracao?.taxaRuido, 50);
  assert.match(demoTexto(), /Organizar a festa da turma/);
});

test("gráfico é determinístico e mostra os pilares", () => {
  const g1 = gerarGrafico();
  assert.equal(g1, gerarGrafico());
  for (const trecho of ["<svg", "Decomposição", "Abstração", "100/100"]) {
    assert.ok(g1.includes(trecho), `gráfico sem ${trecho}`);
  }
});

test("servidor: health, demo, página, analisar e conferir", async (t) => {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  t.after(() => servidor.close());
  const porta = (servidor.address() as AddressInfo).port;
  const base = `http://127.0.0.1:${porta}`;

  const health = await (await fetch(`${base}/api/health`)).json() as Record<string, unknown>;
  assert.deepEqual(health, { ok: true, agente: "ara101", porta: 1010 });

  const demo = await (await fetch(`${base}/api/demo`)).json() as { analise: { nota: number } };
  assert.equal(demo.analise.nota, 100);

  const pagina = await (await fetch(`${base}/`)).text();
  assert.match(pagina, /Pensamento/);
  assert.match(pagina, /draggable/);

  const demoCompleta = executarDemo();
  const analise = await (await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ problema: demoCompleta.problema }),
  })).json() as { totalCartoes: number };
  assert.equal(analise.totalCartoes, 8);

  const ordemCerta = demoCompleta.analise.ordemSugerida.map((c) => c.id);
  const conferencia = await (await fetch(`${base}/api/conferir`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ problema: demoCompleta.problema, ordem: ordemCerta }),
  })).json() as { perfeita: boolean; nota: number };
  assert.equal(conferencia.perfeita, true);
  assert.equal(conferencia.nota, 100);

  const erro = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ problema: { titulo: "X", cartoes: [] } }),
  });
  assert.equal(erro.status, 400);
});
