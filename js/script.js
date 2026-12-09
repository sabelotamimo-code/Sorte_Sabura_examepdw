// ===== Dados (companhias e viagens de exemplo) =====
const COMPANHIAS = ["Nagi Investimento", "JM Transporte", "Yida Transporte", "Khurula & Rios"];
const VIAGENS = [];
// Cada autocarro tem 61 lugares
const TOTAL_LUGARES = 61;
// cada viagem: [origem, destino, hora, duração, preço em MZN, lugares livres no início]
function adicionar(companhia, lista) {
  lista.forEach(function (v, i) {
    const viagem = { companhia: companhia, origem: v[0], destino: v[1], hora: v[2], duracao: v[3], preco: v[4] };
    viagem.id = companhia + "|" + v[0] + "|" + v[1] + "|" + v[2];
    viagem.ocupadosBase = [];
    const nOcupados = TOTAL_LUGARES - v[5];
    for (let k = 0; k < nOcupados; k++) {
      viagem.ocupadosBase.push(((k * 7 + i * 5) % TOTAL_LUGARES) + 1);   // lugares diferentes, de 1 a 61
    }
    VIAGENS.push(viagem);
  });
}

// Lugares reservados pelo utilizador (ficam guardados no navegador)
let reservas = {};
try { reservas = JSON.parse(localStorage.getItem("moztransReservas")) || {}; } catch (e) { reservas = {}; }
function guardarReservas() {
  try { localStorage.setItem("moztransReservas", JSON.stringify(reservas)); } catch (e) {}
}
function ocupadosDe(v) { return v.ocupadosBase.concat(reservas[v.id] || []); }
function livresDe(v) { return TOTAL_LUGARES - ocupadosDe(v).length; }
// Preço (MZN) e duração de cada rota: o preço é o mesmo nos dois sentidos
const ROTAS = {
  "Maputo|Xai-Xai": [450, "3h 30m"],
  "Maputo|Inhambane": [900, "7h 00m"],
  "Maputo|Chimoio": [3000, "14h 00m"],
  "Maputo|Beira": [3500, "19h 25m"],
  "Maputo|Nampula": [6000, "41h 30m"],
  "Beira|Chimoio": [350, "3h 15m"],
  "Beira|Tete": [1500, "9h 00m"],
  "Beira|Quelimane": [1100, "8h 30m"],
  "Beira|Nampula": [2500, "14h 30m"],
  "Quelimane|Nampula": [1200, "9h 00m"],
  "Nampula|Pemba": [1000, "7h 30m"],
  "Chimoio|Tete": [800, "6h 00m"]
};

// Rotas servidas por cada companhia (cada rota existe nos dois sentidos)
const OFERTA = {
  "Nagi Investimento": [["Maputo", "Beira"], ["Maputo", "Xai-Xai"], ["Maputo", "Inhambane"], ["Beira", "Chimoio"]],
  "JM Transporte": [["Maputo", "Inhambane"], ["Maputo", "Chimoio"], ["Beira", "Chimoio"], ["Chimoio", "Tete"]],
  "Yida Transporte": [["Beira", "Quelimane"], ["Quelimane", "Nampula"], ["Nampula", "Pemba"], ["Beira", "Nampula"]],
  "Khurula & Rios": [["Maputo", "Beira"], ["Maputo", "Nampula"], ["Beira", "Tete"], ["Beira", "Chimoio"]]
};

// Políticas de cada companhia (exemplos para o trabalho)
const POLITICAS = {
  "Nagi Investimento": {
    cancelamento: "Cancelamento até 24 horas antes da partida: reembolso de 80%.",
    remarcacao: "Uma remarcação grátis, até 12 horas antes da partida.",
    bagagem: "1 mala até 20 kg no porão e 1 mala de mão. Acima de 20 kg paga 100 MT por cada quilo a mais.",
    criancas: "Crianças até 2 anos no colo não pagam.",
    embarque: "Chegar 30 minutos antes da partida."
  },
  "JM Transporte": {
    cancelamento: "Até 48 horas antes: reembolso de 90%. Entre 48 e 12 horas antes: 50%.",
    remarcacao: "Remarcação grátis até 24 horas antes da partida.",
    bagagem: "1 mala até 20 kg no porão e 1 mala de mão. Acima de 20 kg paga 100 MT por cada quilo a mais.",
    criancas: "Crianças até 5 anos pagam meio bilhete.",
    embarque: "Chegar 40 minutos antes da partida."
  },
  "Yida Transporte": {
    cancelamento: "Cancelamento até 24 horas antes da partida: reembolso de 70%.",
    remarcacao: "Remarcação com taxa de 10% do valor do bilhete.",
    bagagem: "1 mala até 20 kg no porão e 1 mala de mão. Acima de 20 kg paga 100 MT por cada quilo a mais.",
    criancas: "Crianças até 3 anos no colo não pagam.",
    embarque: "Chegar 30 minutos antes da partida."
  },
  "Khurula & Rios": {
    cancelamento: "Cancelamento até 12 horas antes da partida: reembolso de 75%.",
    remarcacao: "Uma remarcação grátis, até 6 horas antes da partida.",
    bagagem: "1 mala até 20 kg no porão e 1 mala de mão. Acima de 20 kg paga 100 MT por cada quilo a mais.",
    criancas: "Até 2 anos no colo não pagam; dos 2 aos 10 anos pagam meio bilhete.",
    embarque: "Chegar 30 minutos antes da partida."
  }
};

// Gera as viagens (ida e volta) de cada companhia a partir das rotas e preços
const HORAS = ["01:00", "05:00", "06:30", "08:00", "13:00", "18:00"];
let contador = 0;
Object.keys(OFERTA).forEach(function (companhia) {
  const lista = [];
  OFERTA[companhia].forEach(function (par) {
    const dados = ROTAS[par.join("|")];   // [preço, duração]
    [[par[0], par[1]], [par[1], par[0]]].forEach(function (sentido) {
      contador++;
      const livres = TOTAL_LUGARES - (10 + (contador * 7) % 35);
      lista.push([sentido[0], sentido[1], HORAS[contador % HORAS.length], dados[1], dados[0], livres]);
    });
  });
  adicionar(companhia, lista);
});

function cidades() {
  const lista = [];
  VIAGENS.forEach(function (v) {
    [v.origem, v.destino].forEach(function (c) { if (!lista.includes(c)) lista.push(c); });
  });
  return lista.sort();
}
function preencher(select, texto) {
  select.innerHTML = "";
  const o = document.createElement("option");
  o.value = ""; o.textContent = texto;
  select.appendChild(o);
  cidades().forEach(function (c) {
    const op = document.createElement("option");
    op.value = c; op.textContent = c;
    select.appendChild(op);
  });
}

// ===== Menu (evento click) =====
const btnMenu = document.getElementById("btnMenu");
if (btnMenu) {
  btnMenu.addEventListener("click", function () {
    document.getElementById("menu").classList.toggle("aberto");
  });
}

// ===== Página inicial: pesquisa =====
const formPesquisa = document.getElementById("formPesquisa");
if (formPesquisa) {
  const selO = document.getElementById("origem");
  const selD = document.getElementById("destino");
  preencher(selO, "Partindo de...");
  preencher(selD, "Indo para...");
  document.getElementById("data").value = new Date().toISOString().slice(0, 10);

  formPesquisa.addEventListener("submit", function (evento) {
    const erro = document.getElementById("erroPesquisa");
    erro.textContent = "";
    if (selO.value === "" || selD.value === "") {
      erro.textContent = "Escolha a origem e o destino.";
      evento.preventDefault();
    } else if (selO.value === selD.value) {
      erro.textContent = "A origem e o destino não podem ser iguais.";
      evento.preventDefault();
    }
  });
  // evento mouseover / mouseout nos cartões das companhias
  document.querySelectorAll(".companhia").forEach(function (c) {
    c.addEventListener("mouseover", function () { c.style.borderColor = "#fdc300"; });
    c.addEventListener("mouseout", function () { c.style.borderColor = ""; });
  });
}

// ===== Bilhete em PDF (gerado no navegador, sem bibliotecas) =====
// Prepara o texto para o PDF: letras com acento ficam em Latin-1 e ( ) \ levam uma barra antes
function textoPdf(s) {
  return String(s).replace(/→/g, "para").replace(/[^\x00-\xFF]/g, "?")
    .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
// Parte um texto comprido em linhas de, no máximo, n letras
function quebrarTexto(s, n) {
  const linhas = [];
  let atual = "";
  s.split(" ").forEach(function (palavra) {
    if ((atual + " " + palavra).trim().length > n) {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = (atual + " " + palavra).trim();
    }
  });
  if (atual !== "") linhas.push(atual);
  return linhas;
}
// Cria o ficheiro PDF (uma página A4) com os dados do bilhete
function criarPdf(b) {
  let c = "";   // desenho da página
  const AZUL = "0.043 0.122 0.302";
  const VERMELHO = "0.843 0.016 0.055";
  const BRANCO = "1 1 1";
  const TEXTO = "0.10 0.13 0.22";
  const CINZA = "0.40 0.40 0.40";
  const CLARO = "0.953 0.961 0.984";
  function retangulo(x, y, largura, altura, cor) {
    c += cor + " rg " + x + " " + y + " " + largura + " " + altura + " re f\n";
  }
  function escrever(x, y, tamanho, texto, negrito, cor) {
    c += "BT /" + (negrito ? "F2" : "F1") + " " + tamanho + " Tf " + cor + " rg " +
         x + " " + y + " Td (" + textoPdf(texto) + ") Tj ET\n";
  }
  // cabeçalho azul com faixa vermelha
  retangulo(0, 752, 595, 90, AZUL);
  retangulo(0, 746, 595, 6, VERMELHO);
  escrever(50, 800, 28, "MOZTRANS", true, BRANCO);
  escrever(50, 774, 12, "Bilhete de viagem  -  Código da reserva: " + b.codigo, false, BRANCO);
  // logótipo da Moztrans (imagem JPEG guardada em LOGO_PDF, no fim do ficheiro)
  const logoLargura = 140;
  const logoAltura = Math.round(logoLargura * LOGO_PDF.altura / LOGO_PDF.largura);
  retangulo(392, 757, logoLargura + 10, logoAltura + 10, BRANCO);
  c += "q " + logoLargura + " 0 0 " + logoAltura + " 397 762 cm /Im1 Do Q\n";

  let y = 712;
  function titulo(texto) {
    retangulo(50, y - 6, 495, 22, CLARO);
    escrever(58, y, 12, texto, true, AZUL);
    y -= 28;
  }
  function linha(rotulo, valor) {
    escrever(58, y, 11, rotulo, true, TEXTO);
    escrever(215, y, 11, valor, false, TEXTO);
    y -= 20;
  }
  titulo("DADOS DO PASSAGEIRO");
  linha("Nome completo:", b.nome);
  linha("Documento (" + b.tipoDoc + "):", b.doc);
  linha("Contacto:", b.contacto);
  linha("Contacto do parente:", b.parente);
  y -= 10;
  titulo("VIAGEM");
  linha("Companhia:", b.companhia);
  linha("Origem:", b.origem);
  linha("Destino:", b.destino);
  linha("Data:", b.data);
  linha("Hora de partida:", b.hora);
  linha("Duração:", b.duracao);
  y -= 10;
  titulo("RESERVA");
  linha("Número do(s) lugar(es):", b.lugares.join(", "));
  linha("Passageiros:", String(b.passageiros));
  linha("Peso da bagagem:", b.bagagem + " kg");
  linha("Preço por pessoa:", b.preco);
  linha("Excesso de bagagem:", b.excesso);
  y -= 12;
  retangulo(50, y - 10, 495, 30, VERMELHO);
  escrever(58, y, 14, "TOTAL PAGO:", true, BRANCO);
  escrever(215, y, 14, b.total, true, BRANCO);
  y -= 50;
  titulo("CONDIÇÕES DA COMPANHIA");
  [["Embarque:", b.embarque], ["Bagagem:", b.politicaBagagem], ["Cancelamento:", b.cancelamento]].forEach(function (item) {
    escrever(58, y, 10, item[0], true, TEXTO);
    quebrarTexto(item[1], 75).forEach(function (parte) {
      escrever(150, y, 10, parte, false, TEXTO);
      y -= 15;
    });
    y -= 4;
  });
  escrever(50, 50, 9, "Apresente este bilhete e o seu documento de identificação no embarque.", false, CINZA);

  // montar o ficheiro PDF: objetos numerados, tabela de posições (xref) e fim
  const logoBinario = atob(LOGO_PDF.jpeg);   // imagem em bytes
  const objetos = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> /XObject << /Im1 7 0 R >> >> >>",
    "<< /Length " + c.length + " >>\nstream\n" + c + "endstream",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    "<< /Type /XObject /Subtype /Image /Width " + LOGO_PDF.largura + " /Height " + LOGO_PDF.altura +
      " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + logoBinario.length +
      " >>\nstream\n" + logoBinario + "\nendstream"
  ];
  let pdf = "%PDF-1.4\n";
  const posicoes = [];
  objetos.forEach(function (o, i) {
    posicoes.push(pdf.length);
    pdf += (i + 1) + " 0 obj\n" + o + "\nendobj\n";
  });
  const inicioXref = pdf.length;
  pdf += "xref\n0 " + (objetos.length + 1) + "\n0000000000 65535 f \n";
  posicoes.forEach(function (p) { pdf += String(p).padStart(10, "0") + " 00000 n \n"; });
  pdf += "trailer\n<< /Size " + (objetos.length + 1) + " /Root 1 0 R >>\nstartxref\n" + inicioXref + "\n%%EOF";

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 255;
  return new Blob([bytes], { type: "application/pdf" });
}
// Faz o download do PDF
function baixarPdf(b) {
  const url = URL.createObjectURL(criarPdf(b));
  const a = document.createElement("a");
  a.href = url;
  a.download = "bilhete-" + b.codigo + ".pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

// ===== Serviços: escolher companhia, ver partidas, escolher lugares e reservar =====
const lista = document.getElementById("listaPartidas");
if (lista) {
  const params = new URLSearchParams(window.location.search);
  let companhiaAtiva = params.get("companhia") || "Todas";
  let viagemEscolhida = null;
  let escolhidos = [];
  let ultimoBilhete = null;
  const fO = document.getElementById("fOrigem");
  const fD = document.getElementById("fDestino");
  const botoes = document.getElementById("botoesCompanhia");
  const mapa = document.getElementById("mapaLugares");
  const numPass = document.getElementById("numPass");
  const msgLugar = document.getElementById("msgLugar");
  const msgReserva = document.getElementById("msgReserva");
  preencher(fO, "Todas as origens");
  preencher(fD, "Todos os destinos");
  fO.value = params.get("origem") || "";
  fD.value = params.get("destino") || "";
  if (params.get("passageiros")) numPass.value = params.get("passageiros");

  function formatarData() {
    const d = params.get("data") ? new Date(params.get("data") + "T00:00:00") : new Date();
    const meses = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
    return String(d.getDate()).padStart(2, "0") + " " + meses[d.getMonth()] + " " + d.getFullYear();
  }
  function formatarPreco(n) {
    return "MZN " + n.toLocaleString("en-US", { minimumFractionDigits: 2 });
  }

  ["Todas"].concat(COMPANHIAS).forEach(function (nome) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = nome;
    b.addEventListener("click", function () { companhiaAtiva = nome; desenhar(); });  // evento click
    botoes.appendChild(b);
  });

  function desenhar() {
    lista.innerHTML = "";
    botoes.querySelectorAll("button").forEach(function (b) {
      b.classList.toggle("ativo", b.textContent === companhiaAtiva);
    });
    document.getElementById("tituloCompanhia").textContent =
      companhiaAtiva === "Todas" ? "Partidas populares nesta rede" : "Partidas de " + companhiaAtiva;
    const resultado = VIAGENS.filter(function (v) {
      return (companhiaAtiva === "Todas" || v.companhia === companhiaAtiva) &&
             (fO.value === "" || v.origem === fO.value) &&
             (fD.value === "" || v.destino === fD.value);
    });
    document.getElementById("contagem").textContent = resultado.length + " partida(s) encontrada(s).";
    resultado.forEach(function (v) {
      const livres = livresDe(v);
      const esgotado = livres === 0;
      const art = document.createElement("article");
      art.className = "partida";
      art.innerHTML =
        '<div class="cab-cartao"><span class="data">' + formatarData() + " ÀS " + v.hora + "</span>" +
        '<span class="lugares' + (esgotado ? " esgotado" : "") + '">' +
        (esgotado ? "Esgotado" : livres + " lugares disponíveis") + "</span></div>" +
        "<h3>" + v.origem + " para " + v.destino + "</h3>" +
        '<p class="companhia-nome">' + v.companhia + "</p>" +
        '<p class="duracao">&#128337; ' + v.duracao + "</p>" +
        '<div class="rodape-cartao"><span class="preco">' + formatarPreco(v.preco) + "</span>" +
        '<button type="button" class="pesquisar-rota"' + (esgotado ? " disabled" : "") + ">" +
        (esgotado ? "Esgotado" : "Reservar esta rota &rarr;") + "</button></div>";
      art.querySelector("button").addEventListener("click", function () {
        if (livresDe(v) === 0) return;
        viagemEscolhida = v;
        mostrarReserva();
      });
      lista.appendChild(art);
    });
    desenharTabelas(resultado);
  }

  // Tabela de preços (por origem e destino) e políticas da companhia escolhida
  function desenharTabelas(resultado) {
    const corpoPrecos = document.getElementById("corpoPrecos");
    corpoPrecos.innerHTML = "";
    resultado.forEach(function (v) {
      const tr = document.createElement("tr");
      tr.innerHTML = "<td>" + v.companhia + "</td><td>" + v.origem + "</td><td>" + v.destino +
                     "</td><td>" + v.duracao + "</td><td>" + formatarPreco(v.preco) + "</td>";
      corpoPrecos.appendChild(tr);
    });
    const alvo = document.getElementById("conteudoPoliticas");
    if (companhiaAtiva !== "Todas") {
      const p = POLITICAS[companhiaAtiva];
      alvo.innerHTML = '<div class="politica-card"><h3>' + companhiaAtiva + "</h3><ul>" +
        "<li><strong>Cancelamento:</strong> " + p.cancelamento + "</li>" +
        "<li><strong>Remarcação:</strong> " + p.remarcacao + "</li>" +
        "<li><strong>Bagagem:</strong> " + p.bagagem + "</li>" +
        "<li><strong>Crianças:</strong> " + p.criancas + "</li>" +
        "<li><strong>Embarque:</strong> " + p.embarque + "</li></ul></div>";
    } else {
      let linhas = "";
      COMPANHIAS.forEach(function (c) {
        const p = POLITICAS[c];
        linhas += "<tr><td>" + c + "</td><td>" + p.cancelamento + "</td><td>" + p.remarcacao +
                  "</td><td>" + p.bagagem + "</td><td>" + p.criancas + "</td><td>" + p.embarque + "</td></tr>";
      });
      alvo.innerHTML = '<div class="rolagem"><table><thead><tr><th>Companhia</th><th>Cancelamento</th>' +
        "<th>Remarcação</th><th>Bagagem</th><th>Crianças</th><th>Embarque</th></tr></thead><tbody>" +
        linhas + "</tbody></table></div>";
    }
  }

  function mostrarReserva() {
    const caixa = document.getElementById("reserva");
    caixa.style.display = "block";
    escolhidos = [];
    msgLugar.textContent = "";
    msgReserva.textContent = "";
    msgReserva.className = "";
    document.getElementById("bilhete").style.display = "none";
    document.querySelectorAll("#dadosBilhete .erro").forEach(function (e) { e.textContent = ""; });
    document.getElementById("textoReserva").textContent =
      viagemEscolhida.companhia + ": " + viagemEscolhida.origem + " → " + viagemEscolhida.destino +
      " às " + viagemEscolhida.hora + " (" + formatarPreco(viagemEscolhida.preco) + " por pessoa)";
    desenharMapa();
    atualizarTotal();
  }

  function desenharMapa() {
    mapa.innerHTML = "";
    const ocupados = ocupadosDe(viagemEscolhida);
    for (let s = 1; s <= TOTAL_LUGARES; s++) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = s;
      b.className = "lugar";
      if (ocupados.includes(s)) b.classList.add("ocupado");
      else if (escolhidos.includes(s)) b.classList.add("escolhido");
      b.addEventListener("click", function () { escolherLugar(s); });
      mapa.appendChild(b);
    }
  }

  function escolherLugar(s) {
    const n = Number(numPass.value);
    msgLugar.textContent = "";
    if (ocupadosDe(viagemEscolhida).includes(s)) {
      msgLugar.textContent = "O lugar " + s + " já foi ocupado. Escolha outro lugar.";
      return;
    }
    if (escolhidos.includes(s)) {
      escolhidos = escolhidos.filter(function (x) { return x !== s; });
    } else if (escolhidos.length >= n) {
      msgLugar.textContent = "Já escolheu " + n + " lugar(es). Aumente o número de passageiros para escolher mais.";
    } else {
      escolhidos.push(s);
    }
    desenharMapa();
    atualizarTotal();
  }

  const LIMITE_KG = 20;     // bagagem máxima sem custo
  const EXCESSO_MT = 100;   // valor de cada quilo acima dos 20 kg

  // peso escrito no campo (aceita decimais, como 22.5)
  function pesoBagagem() {
    const t = document.getElementById("bBagagem").value.trim();
    return t === "" ? 0 : Number(t);
  }
  // mostra o número com vírgula (22.5 passa a 22,5)
  function formatarKg(n) {
    return String(n).replace(".", ",");
  }
  function calcularTotal() {
    const n = Number(numPass.value);
    const base = n > 0 ? n * viagemEscolhida.preco : 0;
    const peso = pesoBagagem();
    const kgExcesso = peso > LIMITE_KG ? Math.round((peso - LIMITE_KG) * 100) / 100 : 0;
    const excesso = Math.round(kgExcesso * EXCESSO_MT * 100) / 100;
    return { base: base, kgExcesso: kgExcesso, excesso: excesso, total: base + excesso };
  }
  function atualizarTotal() {
    if (!viagemEscolhida) return;
    const t = calcularTotal();
    document.getElementById("lugaresEscolhidos").textContent =
      "Lugares escolhidos: " + (escolhidos.length ? escolhidos.sort(function (a, b) { return a - b; }).join(", ") : "nenhum");
    document.getElementById("avisoBagagem").textContent = t.excesso > 0
      ? "Bagagem acima de " + LIMITE_KG + " kg: " + formatarKg(t.kgExcesso) + " kg a mais × " + formatarPreco(EXCESSO_MT) +
        " = +" + formatarPreco(t.excesso) + " no total do bilhete."
      : "";
    document.getElementById("totalReserva").textContent = "Total: " + formatarPreco(t.total);
  }

  numPass.addEventListener("input", function () {                                  // evento input
    const n = Number(numPass.value);
    if (n > 0 && escolhidos.length > n) escolhidos = escolhidos.slice(0, n);
    if (viagemEscolhida) { desenharMapa(); atualizarTotal(); }
  });
  document.getElementById("bBagagem").addEventListener("input", atualizarTotal);
  document.getElementById("bTipoDoc").addEventListener("change", function () {     // evento change
    document.getElementById("bDoc").placeholder = this.value === "BI" ? "110100123456A" : "Número do DIRE";
  });

  // Valida os dados do titular; devolve os dados ou null se houver erros
  function validarDados() {
    let ok = true;
    function marcar(idErro, valido, msg) {
      document.getElementById(idErro).textContent = valido ? "" : msg;
      if (!valido) ok = false;
    }
    const nome = document.getElementById("bNome").value.trim();
    const tipo = document.getElementById("bTipoDoc").value;
    const doc = document.getElementById("bDoc").value.trim();
    const contacto = document.getElementById("bContacto").value.trim();
    const parente = document.getElementById("bParente").value.trim();
    const peso = pesoBagagem();

    marcar("erroBNome", nome.split(/\s+/).filter(Boolean).length >= 2, "Escreva o nome completo (nome e apelido).");
    const docValido = tipo === "BI" ? /^\d{12}[A-Za-z]$/.test(doc) : /^[A-Za-z0-9]{6,15}$/.test(doc);
    marcar("erroBDoc", docValido, tipo === "BI"
      ? "O BI tem 12 números e 1 letra (ex.: 110100123456A)."
      : "Indique o número do DIRE (6 a 15 letras ou números).");
    marcar("erroBContacto", /^\d{9}$/.test(contacto), "O contacto deve ter 9 dígitos.");
    const parenteNove = /^\d{9}$/.test(parente);
    marcar("erroBParente", parenteNove && parente !== contacto, parenteNove
      ? "O contacto do parente deve ser diferente do seu."
      : "O contacto do parente deve ter 9 dígitos.");
    marcar("erroBBagagem", !isNaN(peso) && peso >= 0 && peso <= 100, "Indique um peso entre 0 e 100 kg.");
    return ok ? { nome: nome, tipo: tipo, doc: doc, contacto: contacto, parente: parente } : null;
  }
  fO.addEventListener("change", desenhar);                                         // evento change
  fD.addEventListener("change", desenhar);

  document.getElementById("btnConfirmar").addEventListener("click", function () {
    const n = Number(numPass.value);
    const ocupados = ocupadosDe(viagemEscolhida);
    msgReserva.className = "erro";
    msgReserva.textContent = "";
    const dados = validarDados();
    if (!Number.isInteger(n) || n < 1) { msgReserva.textContent = "Indique o número de passageiros."; return; }
    if (livresDe(viagemEscolhida) < n) {
      msgReserva.textContent = "Só restam " + livresDe(viagemEscolhida) + " lugar(es) neste autocarro.";
      return;
    }
    if (escolhidos.length !== n) { msgReserva.textContent = "Escolha " + n + " lugar(es) no mapa."; return; }
    const jaOcupado = escolhidos.filter(function (s) { return ocupados.includes(s); });
    if (jaOcupado.length > 0) {
      msgReserva.textContent = "O lugar " + jaOcupado[0] + " já foi ocupado. Escolha outro.";
      escolhidos = [];
      desenharMapa();
      return;
    }
    if (dados === null) { msgReserva.textContent = "Corrija os dados do titular do bilhete."; return; }

    const t = calcularTotal();
    const pol = POLITICAS[viagemEscolhida.companhia];
    const bilhete = {
      codigo: "MZT-" + String(Date.now()).slice(-6),
      nome: dados.nome, tipoDoc: dados.tipo, doc: dados.doc,
      contacto: dados.contacto, parente: dados.parente,
      companhia: viagemEscolhida.companhia, origem: viagemEscolhida.origem, destino: viagemEscolhida.destino,
      data: formatarData(), hora: viagemEscolhida.hora, duracao: viagemEscolhida.duracao,
      lugares: escolhidos.slice().sort(function (x, y) { return x - y; }),
      passageiros: n, bagagem: formatarKg(pesoBagagem()),
      preco: formatarPreco(viagemEscolhida.preco),
      excesso: t.excesso > 0 ? "+ " + formatarPreco(t.excesso) + " (" + formatarKg(t.kgExcesso) + " kg a mais)" : "nenhum (até 20 kg)",
      total: formatarPreco(t.total),
      embarque: pol.embarque, politicaBagagem: pol.bagagem, cancelamento: pol.cancelamento
    };
    reservas[viagemEscolhida.id] = (reservas[viagemEscolhida.id] || []).concat(escolhidos);
    guardarReservas();
    ultimoBilhete = bilhete;
    mostrarBilhete(bilhete);
    msgReserva.className = "sucesso";
    msgReserva.textContent = "Reserva confirmada! Veja o seu bilhete abaixo e baixe-o em PDF.";
    escolhidos = [];
    ["bNome", "bDoc", "bContacto", "bParente", "bBagagem"].forEach(function (id) {
      document.getElementById(id).value = "";
    });
    desenharMapa();
    atualizarTotal();
    desenhar();
    if (livresDe(viagemEscolhida) === 0) msgLugar.textContent = "Este autocarro está esgotado.";
  });

  // Mostra na página os dados da reserva (o bilhete)
  function mostrarBilhete(b) {
    document.getElementById("tCodigo").textContent = b.codigo;
    document.getElementById("tNome").textContent = b.nome;
    document.getElementById("tDoc").textContent = b.tipoDoc + " " + b.doc;
    document.getElementById("tContacto").textContent = b.contacto;
    document.getElementById("tParente").textContent = b.parente;
    document.getElementById("tCompanhia").textContent = b.companhia;
    document.getElementById("tRota").textContent = b.origem + " para " + b.destino;
    document.getElementById("tData").textContent = b.data + " às " + b.hora;
    document.getElementById("tDuracao").textContent = b.duracao;
    document.getElementById("tLugares").textContent = b.lugares.join(", ");
    document.getElementById("tPassageiros").textContent = b.passageiros;
    document.getElementById("tBagagem").textContent = b.bagagem + " kg. Excesso: " + b.excesso;
    document.getElementById("tTotal").textContent = b.total;
    document.getElementById("bilhete").style.display = "block";
  }
  document.getElementById("btnPdf").addEventListener("click", function () {
    if (ultimoBilhete !== null) baixarPdf(ultimoBilhete);
  });

  document.getElementById("btnRepor").addEventListener("click", function () {
    reservas = {};
    guardarReservas();
    document.getElementById("reserva").style.display = "none";
    viagemEscolhida = null;
    desenhar();
  });
  desenhar();
}

// ===== Contacto: validação =====
const formContacto = document.getElementById("formContacto");
if (formContacto) {
  const params = new URLSearchParams(window.location.search);
  if (params.get("nome")) {
    const s = document.getElementById("sucesso");
    s.textContent = "Obrigado, " + params.get("nome") + "! A sua mensagem foi enviada.";
    s.style.display = "block";
  }
  formContacto.addEventListener("submit", function (evento) {
    let temErros = false;
    function verificar(idCampo, idErro, valido, msg) {
      const span = document.getElementById(idErro);
      span.textContent = valido ? "" : msg;
      if (!valido) temErros = true;
    }
    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const tel = document.getElementById("telefone").value.trim();
    verificar("nome", "erroNome", nome !== "", "Escreva o seu nome.");
    verificar("email", "erroEmail", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Email inválido.");
    verificar("telefone", "erroTelefone", /^\d{9}$/.test(tel), "O telefone deve ter 9 dígitos.");
    verificar("companhia", "erroCompanhia", document.getElementById("companhia").value !== "", "Escolha uma companhia.");
    verificar("dataViagem", "erroData", document.getElementById("dataViagem").value !== "", "Escolha a data.");
    verificar("mensagem", "erroMensagem", document.getElementById("mensagem").value.trim() !== "", "Escreva a mensagem.");
    if (temErros) evento.preventDefault();   // só bloqueia quando há erros
  });
}

// ===== Logótipo para o PDF =====
// A imagem do logótipo (JPEG) escrita em texto base64, para o PDF funcionar também sem servidor
const LOGO_PDF = { largura: 420, altura: 210, jpeg: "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" };
