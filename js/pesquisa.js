let digimons = [];
let atual = 0;

let listaCarregada = [];
let listaFiltrada = [];
let detalhesCarregados = {};

let paginaAtual = 0;
let totalPaginas = 1;

const TAMANHO_PAGINA = 500;

const inicio = document.getElementById("inicio");
const resultado = document.getElementById("resultado");
const listaDigimons = document.getElementById("listaDigimons");

const campoPesquisa = document.getElementById("campoPesquisa");
const btnPesquisar = document.getElementById("btnPesquisar");

const btnVoltar = document.getElementById("btnVoltar");
const btnVoltarLista = document.getElementById("btnVoltarLista");
const btnVerTodos = document.getElementById("btnVerTodos");
const btnSurpreenda = document.getElementById("btnSurpreenda");

const mensagemErro = document.getElementById("mensagemErro");

const gradeDigimons = document.getElementById("gradeDigimons");
const totalDigimons = document.getElementById("totalDigimons");

const ordenarDigimons = document.getElementById("ordenarDigimons");
const filtrarNivel = document.getElementById("filtrarNivel");
const filtrarAtributo = document.getElementById("filtrarAtributo");
const filtrarTipo = document.getElementById("filtrarTipo");

const btnAnterior = document.getElementById("btnAnterior");
const btnProximo = document.getElementById("btnProximo");

const paginaAnterior = document.getElementById("paginaAnterior");
const paginaProxima = document.getElementById("paginaProxima");

const idioma = document.getElementById("idioma");

const API = "https://digi-api.com/api/v1";

let idiomaAtual = "pt";

// textos do site
const textos = {
    pt: {
        pesquisar: "PESQUISAR",
        todos: "VER TODOS OS DIGIMONS ↓",
        surpreenda: "ME SURPREENDA",
        voltar: "← VOLTAR",
        anterior: "ANTERIOR",
        proximo: "PRÓXIMO",
        tituloLista: "TODOS OS DIGIMONS",
        carregando: "Carregando Digimons...",
        erro: "Não foi possível carregar os Digimons.",
        naoEncontrado: "Digimon não encontrado! Tente outra pesquisa.",
        digiteNome: "Digite o nome de um Digimon.",
        digiteId: "Digite o ID de um Digimon.",
        descricao: "Descrição não disponível.",
        descricaoIdioma: "Descrição em português não disponível na API.",
        naoInformado: "Não informado",
        habilidade: "HABILIDADES",
        tipo: "TIPO",
        areas: "ÁREAS",
        nivel: "NÍVEL",
        atributo: "ATRIBUTO",
        release: "LANÇAMENTO",
        idioma: "IDIOMA:"
    },

    en: {
        pesquisar: "SEARCH",
        todos: "SEE ALL DIGIMON ↓",
        surpreenda: "SURPRISE ME",
        voltar: "← BACK",
        anterior: "PREVIOUS",
        proximo: "NEXT",
        tituloLista: "ALL DIGIMON",
        carregando: "Loading Digimon...",
        erro: "Could not load Digimon.",
        naoEncontrado: "Digimon not found! Try another search.",
        digiteNome: "Enter a Digimon name.",
        digiteId: "Enter a Digimon ID.",
        descricao: "Description not available.",
        descricaoIdioma: "Description in English is not available.",
        naoInformado: "Not informed",
        habilidade: "SKILLS",
        tipo: "TYPE",
        areas: "FIELDS",
        nivel: "LEVEL",
        atributo: "ATTRIBUTE",
        release: "RELEASE",
        idioma: "LANGUAGE:"
    }
};

function texto(chave) {
    return textos[idiomaAtual][chave];
}

// procura uma descrição no idioma escolhido
function buscarDescricao(descricoes) {
    if (!descricoes || descricoes.length === 0) {
        return texto("descricao");
    }

    if (idiomaAtual === "en") {
        const ingles = descricoes.find(item =>
            item.language === "en_us" ||
            item.language === "en"
        );

        return ingles
            ? ingles.description
            : texto("descricaoIdioma");
    }

    const portugues = descricoes.find(item =>
        item.language === "pt_br" ||
        item.language === "pt-br" ||
        item.language === "pt"
    );

    return portugues
        ? portugues.description
        : texto("descricaoIdioma");
}

// muda o idioma
function mudarIdioma() {
    idiomaAtual = idioma.value;

    btnPesquisar.textContent = texto("pesquisar");
    btnVerTodos.textContent = texto("todos");
    btnSurpreenda.textContent = texto("surpreenda");

    btnVoltar.textContent = texto("voltar");
    btnVoltarLista.textContent = texto("voltar");

    btnAnterior.textContent = texto("anterior");
    btnProximo.textContent = texto("proximo");

    document.getElementById("tituloLista").textContent =
        texto("tituloLista");

    document.querySelector(".titulo-habilidade h3").textContent =
        texto("habilidade");

    document.querySelector(".idioma-perfil label").textContent =
        texto("idioma");

    const nomes = document.querySelectorAll(".dado span");

    nomes[0].textContent = texto("tipo");
    nomes[1].textContent = texto("areas");
    nomes[2].textContent = texto("nivel");
    nomes[3].textContent = texto("atributo");
    nomes[4].textContent = texto("release");

    campoPesquisa.placeholder =
        idiomaAtual === "pt"
            ? "Digite o nome ou ID de um Digimon..."
            : "Enter a Digimon name or ID...";

    if (digimons.length > 0) {
        mostrarDigimon(digimons[atual]);
    }
}

idioma.addEventListener("change", mudarIdioma);

// busca um digimon pelo nome ou ID
async function buscarDigimon(requisicao) {
    try {
        mensagemErro.textContent =
            idiomaAtual === "pt"
                ? "Pesquisando..."
                : "Searching...";

        const resposta = await fetch(
            `${API}/digimon/${encodeURIComponent(requisicao)}`
        );

        if (!resposta.ok) {
            throw new Error("Digimon não encontrado");
        }

        const digimon = await resposta.json();

        mensagemErro.textContent = "";

        return digimon;

    } catch (erro) {
        mensagemErro.textContent = texto("naoEncontrado");
        return null;
    }
}

// pesquisa pelo nome
async function pesquisarDigimon() {
    const digi = campoPesquisa.value.trim();

    if (digi === "") {
        mensagemErro.textContent = texto("Digite o nome ou ID de um Digimon.");
        return;
    }

    const digimon = await buscarDigimon(digi);

    if (!digimon) return;

    digimons = [digimon];
    atual = 0;

    abrirResultado(digimon);
}


btnPesquisar.addEventListener("click", pesquisarDigimon);


campoPesquisa.addEventListener("keydown", function(evento) {
    if (evento.key === "Enter") {
        pesquisarDigimon();
    }
});


// navegação entre os digimons
async function navegarDigimon(direcao) {
    const novoIndice = atual + direcao;

    if (novoIndice < 0 || novoIndice >= digimons.length) {
        return;
    }

    atual = novoIndice;

    const item = digimons[atual];

    if (!item.descriptions) {
        const detalhes = await buscarDigimon(item.id);

        if (!detalhes) return;

        digimons[atual] = detalhes;
    }

    mostrarDigimon(digimons[atual]);
}

btnAnterior.addEventListener("click", function() {
    navegarDigimon(-1);
});

btnProximo.addEventListener("click", function() {
    navegarDigimon(1);
});

// volta para a página inicial
btnVoltar.addEventListener("click", function() {
    resultado.style.display = "none";
    inicio.style.display = "block";

    campoPesquisa.value = "";
    mensagemErro.textContent = "";

    digimons = [];
    atual = 0;
});

// escolhe um digimon aleatório
btnSurpreenda.addEventListener("click", async function() {
    mensagemErro.textContent =
        idiomaAtual === "pt"
            ? "Escolhendo um Digimon..."
            : "Choosing a Digimon...";

    try {
        const resposta = await fetch(
            `${API}/digimon?page=0&pageSize=${TAMANHO_PAGINA}`
        );

        if (!resposta.ok) {
            throw new Error("Erro na consulta");
        }

        const dados = await resposta.json();
        const lista = dados.content || [];

        if (lista.length === 0) {
            throw new Error("Lista vazia");
        }

        const sorteado =
            lista[Math.floor(Math.random() * lista.length)];

        const detalhes = await buscarDigimon(sorteado.id);

        if (!detalhes) return;

        digimons = [detalhes];
        atual = 0;

        mensagemErro.textContent = "";
        abrirResultado(detalhes);

    } catch (erro) {
        mensagemErro.textContent = texto("erro");
        console.error(erro);
    }
});