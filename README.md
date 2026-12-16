<p align="center">
  <img src="assets/demo.gif" width="820" alt="ARA 101 Pensamento Computacional: os cartões da festa da turma são ordenados um a um e a nota enorme sobe para 100">
</p>

<p align="center">
  <img src="assets/logo.svg" width="96" alt="Quatro blocos verde-lima sobre fundo preto, um para cada pilar do pensamento computacional">
</p>

<h1 align="center">ARA 101 — Pensamento Computacional</h1>

<p align="center"><em>Decomposição, padrões e abstração no dia a dia — arraste os cartões até a ordem funcionar.</em></p>

<p align="center">
  <img src="assets/print.png" width="820" alt="Dashboard preto com verde-lima neon: nota 100 enorme à esquerda e os cartões de decomposição da festa da turma à direita">
</p>

O **Pensamento Computacional** ensina os **4 pilares** de resolver
problemas como um computador — sem precisar programar, e **na sua
máquina**: quebre o problema em **cartões** (decomposição), marque
**quem depende de quem**, reconheça **padrões** em sequências,
descarte o **ruído** (abstração) e monte o **algoritmo**: a ordem
final dos passos, que ele confere dependência por dependência.

É o agente **101**, da família ARA **1xx de Fundamentos &
Aprendizado**: TypeScript só com a biblioteca padrão do Node 22+,
sem nuvem, sem conta, sem telemetria. O servidor escuta só em
`127.0.0.1:1010`.

## A demonstração

`./bin/ara101 demo` decompõe um problema de todo dia — organizar a
festa da turma — com dados fictícios fixos:

| Medida | Valor |
|---|---|
| Cartões de decomposição | **8** (2 por pilar) |
| Dependências entre cartões | **8** |
| Pilares cobertos | **4/4** |
| Nota do plano | **100/100** |
| Padrão detectado | `3, 6, 12, 24` → sempre ×2, próximo **48** |
| Ruído descartado na abstração | **50%** (cor da toalha, enfeite importado, signo dos convidados) |

<p align="center">
  <img src="assets/grafico.svg" width="820" alt="Gráfico gerado pelo próprio ARA 101: cobertura dos 4 pilares em barras verde-lima sobre preto">
</p>

## Como funciona

Um problema é um JSON com cartões. Cada cartão tem um **pilar**
(`decomposicao`, `padroes`, `abstracao`, `algoritmo`) e pode
declarar `dependeDe` — os cartões que precisam vir antes dele.
Veja [`exemplo/problema.json`](exemplo/problema.json).

- **Ordem sugerida**: ordenação topológica determinística dos
  cartões. Dependência em círculo vira erro explicado, não travamento.
- **Nota do plano** (0–100): 60 pontos por cobrir os 4 pilares +
  40 por ligar os cartões com dependências. Pilar sem cartão gera
  aviso com a pergunta-guia daquele pilar.
- **Padrões**: sequências aritméticas, geométricas, repetições e
  soma-dos-anteriores (Fibonacci), com previsão do próximo termo.
- **Abstração**: lista de atributos relevantes × ruído, com a taxa
  de ruído descartado.
- **Conferência de ordem**: na UI você arrasta os cartões (ou usa
  ↑↓) e ele aponta exatamente qual dependência foi quebrada.

## Como rodar

Pré-requisito: Node 22+ (TypeScript roda com type stripping nativo).

```sh
./bin/ara101 demo                              # demonstração determinística
./bin/ara101 analisar exemplo/problema.json    # analisa um problema seu
./bin/ara101 grafico > assets/grafico.svg      # regenera o gráfico
./bin/ara101 serve                             # UI em http://127.0.0.1:1010
make check                                     # testes + gráfico byte a byte
```

## API local (127.0.0.1:1010)

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara101","porta":1010}` |
| `GET /api/demo` | problema da festa + análise completa |
| `POST /api/analisar` | `{"problema": {...}}` → cobertura, ordem sugerida, padrão, abstração e nota |
| `POST /api/conferir` | `{"problema": {...}, "ordem": ["id1", ...]}` → nota e violações da ordem proposta |

## Testes

`node --test tests/*.test.ts` cobre a ordenação topológica e o
círculo de dependências, validação com erros em português, os 4
tipos de padrão, abstração, conferência de ordem, demo e gráfico
determinísticos e o servidor inteiro (health, demo, página e POSTs).

## Privacidade

Tudo roda local: nenhum dado sai da máquina, não há conta nem
telemetria, e o servidor só aceita conexões de `127.0.0.1`.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
