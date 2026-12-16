// pagina.ts — UI do ARA 101: preto com verde-lima neon, cartões
// grandes arredondados, pílulas de etapas, números enormes.
// Interação central: arrastar (ou usar ↑↓) os cartões de
// decomposição até a ordem respeitar todas as dependências.

export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 101 · Pensamento Computacional</title>
<style>
  * { box-sizing: border-box; margin: 0; }
  body {
    font-family: "Segoe UI", system-ui, sans-serif; color: #f7fee7; min-height: 100vh;
    background:
      radial-gradient(800px 460px at 90% -10%, rgba(163,230,53,.22), transparent 60%),
      radial-gradient(700px 500px at -10% 110%, rgba(101,163,13,.25), transparent 60%),
      #050505;
    padding: 24px clamp(14px, 4vw, 44px) 48px;
  }
  header { max-width: 1080px; margin: 0 auto 20px; }
  .selo { color: #a3e635; letter-spacing: .35em; font-size: 12px; font-weight: 700; }
  h1 { font-size: clamp(34px, 6vw, 58px); font-weight: 800; line-height: 1.05; }
  h1 span { color: #a3e635; text-shadow: 0 0 26px rgba(163,230,53,.55); }
  header p { color: #c9c9a8; margin-top: 8px; max-width: 640px; }
  .etapas { display: flex; gap: 8px; flex-wrap: wrap; max-width: 1080px; margin: 0 auto 20px; }
  .etapa { border: 1.5px solid rgba(163,230,53,.45); color: #d9f99d; border-radius: 999px;
    padding: 9px 20px; font-weight: 700; font-size: 14px; background: rgba(163,230,53,.06); }
  .etapa b { color: #a3e635; margin-right: 6px; }
  .grade { display: grid; grid-template-columns: 300px 1fr; gap: 18px; max-width: 1080px; margin: 0 auto; }
  @media (max-width: 840px) { .grade { grid-template-columns: 1fr; } }
  .cartao-grande { background: rgba(255,255,255,.045); border: 1px solid rgba(163,230,53,.28);
    border-radius: 30px; padding: 24px; box-shadow: 0 18px 44px rgba(0,0,0,.55); }
  .cartao-grande h2 { font-size: 14px; letter-spacing: .16em; text-transform: uppercase; color: #a3e635; margin-bottom: 10px; }
  .nota-enorme { font-size: 118px; font-weight: 800; line-height: 1; color: #a3e635;
    text-shadow: 0 0 34px rgba(163,230,53,.5); }
  .nota-rotulo { color: #c9c9a8; }
  .mini { display: flex; justify-content: space-between; padding: 11px 2px;
    border-top: 1px solid rgba(255,255,255,.1); color: #e7e7c9; }
  .mini b { color: #fff; font-size: 19px; }
  .problema { font-size: 24px; font-weight: 800; }
  .contexto { color: #c9c9a8; margin: 4px 0 16px; }
  .lista { display: flex; flex-direction: column; gap: 10px; }
  .passo { display: flex; align-items: center; gap: 14px; cursor: grab;
    background: linear-gradient(120deg, rgba(163,230,53,.13), rgba(255,255,255,.04));
    border: 1px solid rgba(163,230,53,.35); border-radius: 20px; padding: 14px 16px; }
  .passo.arrastando { opacity: .45; border-style: dashed; }
  .passo .pos { font-size: 30px; font-weight: 800; color: #a3e635; min-width: 38px; text-align: center; }
  .passo .corpo { flex: 1; }
  .passo .titulo { font-weight: 700; }
  .passo .dep { color: #a3a380; font-size: 13px; margin-top: 2px; }
  .chip { font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase;
    color: #1a2e05; background: #a3e635; border-radius: 999px; padding: 4px 11px; white-space: nowrap; }
  .setas { display: flex; flex-direction: column; gap: 4px; }
  .setas button { background: rgba(255,255,255,.08); color: #d9f99d; border: 1px solid rgba(163,230,53,.4);
    border-radius: 10px; width: 34px; height: 26px; cursor: pointer; font-weight: 800; }
  .acoes { display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
  button.grande { border: 0; cursor: pointer; font-weight: 800; border-radius: 999px; padding: 13px 26px; font-size: 15px; }
  button.primario { background: linear-gradient(90deg,#65a30d,#a3e635); color: #14240a;
    box-shadow: 0 0 22px rgba(163,230,53,.45); }
  button.fantasma { background: rgba(255,255,255,.07); color: #d9f99d; border: 1px solid rgba(163,230,53,.45); }
  .veredito { margin-top: 14px; min-height: 24px; color: #d9f99d; font-weight: 600; }
  .veredito li { margin-left: 18px; color: #fca5a5; font-weight: 500; }
  .extras { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; max-width: 1080px; margin: 18px auto 0; }
  @media (max-width: 840px) { .extras { grid-template-columns: 1fr; } }
  .numero-medio { font-size: 54px; font-weight: 800; color: #a3e635; line-height: 1.1; }
  footer { text-align: center; color: #8a8a68; margin-top: 30px; font-size: 13px; }
</style>
</head>
<body>
<header>
  <div class="selo">ARA 101 · FUNDAMENTOS &amp; APRENDIZADO</div>
  <h1>Pensamento <span>Computacional</span></h1>
  <p>Decomposição, padrões e abstração no dia a dia. Arraste os cartões do problema até a ordem funcionar — cada cartão só pode vir depois daquilo de que ele depende.</p>
</header>

<nav class="etapas" aria-label="Os quatro pilares">
  <span class="etapa"><b>1</b>Decompor</span>
  <span class="etapa"><b>2</b>Ver padrões</span>
  <span class="etapa"><b>3</b>Abstrair</span>
  <span class="etapa"><b>4</b>Montar o algoritmo</span>
</nav>

<div class="grade">
  <section class="cartao-grande" aria-label="Nota da ordem">
    <h2>Nota da sua ordem</h2>
    <div class="nota-enorme" id="nota">–</div>
    <p class="nota-rotulo" id="nota-rotulo">arraste os cartões e confira</p>
    <div style="margin-top:16px">
      <div class="mini"><span>Cartões</span><b id="m-cartoes">–</b></div>
      <div class="mini"><span>Dependências</span><b id="m-deps">–</b></div>
      <div class="mini"><span>Pilares cobertos</span><b id="m-pilares">–</b></div>
      <div class="mini"><span>Onde roda</span><b style="font-size:15px">127.0.0.1:1010</b></div>
    </div>
  </section>

  <section class="cartao-grande">
    <h2>Decomponha e ordene</h2>
    <div class="problema" id="problema">…</div>
    <p class="contexto" id="contexto"></p>
    <div class="lista" id="lista"></div>
    <div class="acoes">
      <button class="grande primario" id="conferir">Conferir a ordem</button>
      <button class="grande fantasma" id="embaralhar">Embaralhar de novo</button>
    </div>
    <div class="veredito" id="veredito" role="status"></div>
  </section>
</div>

<div class="extras">
  <section class="cartao-grande">
    <h2>Padrão detectado</h2>
    <div class="numero-medio" id="padrao-proximo">–</div>
    <p id="padrao-texto" style="color:#c9c9a8"></p>
  </section>
  <section class="cartao-grande">
    <h2>Abstração: fora o ruído</h2>
    <div class="numero-medio" id="ruido">–</div>
    <p id="ruido-texto" style="color:#c9c9a8"></p>
  </section>
</div>

<footer>ARA 101 roda só na sua máquina (127.0.0.1:1010) — sem nuvem, sem conta, sem telemetria.</footer>

<script>
const $ = id => document.getElementById(id);
const NOMES = { decomposicao: "Decomposição", padroes: "Padrões", abstracao: "Abstração", algoritmo: "Algoritmo" };
let problema = null, ordem = [], titulos = {};

function desenhar() {
  $("lista").innerHTML = ordem.map((c, i) =>
    '<div class="passo" draggable="true" data-id="' + c.id + '">' +
      '<div class="pos">' + (i + 1) + '</div>' +
      '<div class="corpo"><div class="titulo">' + c.titulo + '</div>' +
      (c.dependeDe && c.dependeDe.length
        ? '<div class="dep">depende de: ' + c.dependeDe.map(d => titulos[d]).join(" · ") + '</div>' : '') +
      '</div><span class="chip">' + NOMES[c.pilar] + '</span>' +
      '<div class="setas"><button data-mover="-1" data-i="' + i + '" aria-label="subir">↑</button>' +
      '<button data-mover="1" data-i="' + i + '" aria-label="descer">↓</button></div></div>'
  ).join("");
  document.querySelectorAll(".setas button").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.i, j = i + (+b.dataset.mover);
    if (j < 0 || j >= ordem.length) return;
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
    desenhar();
  }));
  let arrastado = null;
  document.querySelectorAll(".passo").forEach(el => {
    el.addEventListener("dragstart", () => { arrastado = el.dataset.id; el.classList.add("arrastando"); });
    el.addEventListener("dragend", () => el.classList.remove("arrastando"));
    el.addEventListener("dragover", e => e.preventDefault());
    el.addEventListener("drop", e => {
      e.preventDefault();
      const alvo = el.dataset.id;
      if (!arrastado || arrastado === alvo) return;
      const de = ordem.findIndex(c => c.id === arrastado);
      const para = ordem.findIndex(c => c.id === alvo);
      const [cartao] = ordem.splice(de, 1);
      ordem.splice(para, 0, cartao);
      desenhar();
    });
  });
}

function embaralhar() {
  // Embaralhamento fixo e reproduzível (sem Math.random): inverte
  // pares e gira a lista — sempre começa fora da ordem certa.
  ordem = [...problema.cartoes].reverse();
  const [primeiro] = ordem.splice(0, 1);
  ordem.push(primeiro);
  $("nota").textContent = "–";
  $("nota-rotulo").textContent = "arraste os cartões e confira";
  $("veredito").innerHTML = "";
  desenhar();
}

$("embaralhar").addEventListener("click", embaralhar);
$("conferir").addEventListener("click", async () => {
  const r = await fetch("/api/conferir", { method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ problema, ordem: ordem.map(c => c.id) }) });
  const c = await r.json();
  if (!r.ok) { $("veredito").textContent = "Ops: " + c.erro; return; }
  $("nota").textContent = c.nota;
  $("nota-rotulo").textContent = c.dependenciasOk + " de " + c.dependenciasTotal + " dependências respeitadas";
  $("veredito").innerHTML = c.perfeita
    ? "Ordem perfeita — esse é um algoritmo válido para o problema. 🎉"
    : "Quase! Ajuste:" + "<ul>" + c.violacoes.map(v => "<li>" + v + "</li>").join("") + "</ul>";
});

(async () => {
  const demo = await (await fetch("/api/demo")).json();
  problema = demo.problema;
  titulos = Object.fromEntries(problema.cartoes.map(c => [c.id, c.titulo]));
  $("problema").textContent = problema.titulo;
  $("contexto").textContent = problema.contexto || "";
  $("m-cartoes").textContent = demo.analise.totalCartoes;
  $("m-deps").textContent = demo.analise.dependencias;
  $("m-pilares").textContent = demo.analise.pilaresCobertos + "/4";
  $("padrao-proximo").textContent = demo.analise.padrao.proximo;
  $("padrao-texto").textContent = "Sequência " + problema.sequencia.join(", ") + " → " +
    demo.analise.padrao.descricao + " O próximo termo previsto é " + demo.analise.padrao.proximo + ".";
  $("ruido").textContent = demo.analise.abstracao.taxaRuido + "%";
  $("ruido-texto").textContent = "de ruído descartado (" +
    demo.analise.abstracao.descartados.join(", ") + "). Fica o essencial: " +
    demo.analise.abstracao.mantidos.join(", ") + ".";
  embaralhar();
})();
</script>
</body>
</html>
`;
}
