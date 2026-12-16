// main.ts — CLI do ARA 101 Pensamento Computacional.
//
// Uso:
//   ara101 demo
//   ara101 analisar exemplo/problema.json
//   ara101 grafico > assets/grafico.svg
//   ara101 serve [--porta 1010]
//   ara101 --version
import { readFileSync } from "node:fs";
import { demoTexto } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { analisarProblema, validarProblema } from "./pensamento.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

function uso(): void {
  console.error(`ARA 101 · Pensamento Computacional — decomposição, padrões e abstração no dia a dia

Uso:
  ara101 demo
  ara101 analisar <problema.json>
  ara101 grafico
  ara101 serve [--porta 1010]
  ara101 --version`);
}

function comandoAnalisar(caminho: string): void {
  const bruto: unknown = JSON.parse(readFileSync(caminho, "utf8"));
  const problema = validarProblema(bruto);
  const a = analisarProblema(problema);
  console.log(`Problema: ${a.titulo}${a.contexto ? ` — ${a.contexto}` : ""}`);
  console.log(`Cartões: ${a.totalCartoes} · dependências: ${a.dependencias} · nota do plano: ${a.nota}/100`);
  console.log("");
  console.log("Cobertura dos 4 pilares:");
  for (const c of a.cobertura) {
    console.log(`  ${c.nome.padEnd(14)} ${c.cartoes} cartão(ões) (${c.percentual}%)`);
  }
  console.log("");
  console.log("Algoritmo (ordem sugerida dos passos):");
  a.ordemSugerida.forEach((c, i) => console.log(`  ${i + 1}. [${c.pilar}] ${c.titulo}`));
  if (a.padrao) {
    console.log("");
    console.log(`Padrão: ${a.padrao.descricao}${a.padrao.proximo !== null ? ` Próximo termo previsto: ${a.padrao.proximo}.` : ""}`);
  }
  if (a.abstracao) {
    console.log("");
    console.log(`Abstração: ficam ${a.abstracao.mantidos.join(", ")}; ruído descartado (${a.abstracao.taxaRuido}%): ${a.abstracao.descartados.join(", ")}.`);
  }
  if (a.avisos.length > 0) {
    console.log("");
    console.log("Avisos:");
    for (const aviso of a.avisos) console.log(`  - ${aviso}`);
  }
}

function main(): void {
  const args = process.argv.slice(2);
  const comando = args[0];
  try {
    switch (comando) {
      case "--version":
      case "-v":
      case "version":
        console.log(`ara101 ${VERSAO}`);
        break;
      case "demo":
        process.stdout.write(demoTexto());
        break;
      case "analisar":
        if (!args[1]) throw new Error("informe o arquivo do problema: ara101 analisar exemplo/problema.json");
        comandoAnalisar(args[1]);
        break;
      case "grafico":
        process.stdout.write(gerarGrafico());
        break;
      case "serve": {
        let porta = PORTA_PADRAO;
        const idx = args.indexOf("--porta");
        if (idx !== -1) {
          porta = Number(args[idx + 1]);
          if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
            throw new Error(`porta inválida: ${args[idx + 1]}`);
          }
        }
        servir(porta);
        break;
      }
      default:
        uso();
        process.exitCode = 1;
    }
  } catch (e) {
    console.error("erro:", e instanceof Error ? e.message : e);
    process.exitCode = 1;
  }
}

main();
