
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

const campoPesquisaId = document.getElementById("campoPesquisaId");
const btnPesquisarId = document.getElementById("btnPesquisarId");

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
    btnPesquisarId.textContent = texto("pesquisar");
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
            ? "Digite o nome de um Digimon..."
            : "Enter a Digimon name...";

    campoPesquisaId.placeholder =
        idiomaAtual === "pt"
            ? "Digite o ID de um Digimon..."
            : "Enter a Digimon ID...";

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

// mostra as informações do digimon
function mostrarDigimon(digimon) {
    if (!digimon) return;

    const imagem = document.getElementById("imagemDigimon");

    imagem.src =
        digimon.images && digimon.images.length > 0
            ? digimon.images[0].href
            : digimon.image || "";

    imagem.alt = digimon.name || "Digimon";

    document.getElementById("idDigimon").textContent =
        "ID: #" + String(digimon.id).padStart(3, "0");

    document.getElementById("nomeDigimon").textContent =
        digimon.name || texto("naoInformado");

    document.getElementById("descricaoDigimon").textContent =
        buscarDescricao(digimon.descriptions);

    document.getElementById("tipoDigimon").textContent =
        digimon.types && digimon.types.length > 0
            ? digimon.types.map(item => item.type || item.name).join(", ")
            : texto("naoInformado");

    document.getElementById("areasDigimon").textContent =
        digimon.fields && digimon.fields.length > 0
            ? digimon.fields.map(item => item.field || item.name).join(", ")
            : texto("naoInformado");

    document.getElementById("nivelDigimon").textContent =
        digimon.levels && digimon.levels.length > 0
            ? digimon.levels.map(item => item.level || item.name).join(", ")
            : texto("naoInformado");

    document.getElementById("atributoDigimon").textContent =
        digimon.attributes && digimon.attributes.length > 0
            ? digimon.attributes.map(item =>
                item.attribute || item.name
            ).join(", ")
            : texto("naoInformado");

    document.getElementById("releaseDigimon").textContent =
        digimon.releaseDate || texto("naoInformado");

    const habilidades = digimon.skills || [];

    document.getElementById("habilidade1").textContent =
        habilidades[0]
            ? habilidades[0].skill || texto("naoInformado")
            : texto("naoInformado");

    document.getElementById("descHabilidade1").textContent =
        habilidades[0] && habilidades[0].description
            ? habilidades[0].description
            : "";

    document.getElementById("habilidade2").textContent =
        habilidades[1]
            ? habilidades[1].skill || texto("naoInformado")
            : texto("naoInformado");

    document.getElementById("descHabilidade2").textContent =
        habilidades[1] && habilidades[1].description
            ? habilidades[1].description
            : "";

    document.getElementById("contador").textContent =
        `${String(atual + 1).padStart(2, "0")} / ${String(digimons.length).padStart(2, "0")}`;

    btnAnterior.disabled = atual <= 0;
    btnProximo.disabled = atual >= digimons.length - 1;
}

// abre a tela de resultado
function abrirResultado(digimon) {
    inicio.style.display = "none";
    listaDigimons.style.display = "none";
    resultado.style.display = "block";

    mostrarDigimon(digimon);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// pesquisa pelo nome
async function pesquisarDigimon() {
    const nome = campoPesquisa.value.trim();

    if (nome === "") {
        mensagemErro.textContent = texto("digiteNome");
        return;
    }

    const digimon = await buscarDigimon(nome);

    if (!digimon) return;

    digimons = [digimon];
    atual = 0;

    abrirResultado(digimon);
}

// pesquisa pelo ID
async function pesquisarDigimonId() {
    const id = campoPesquisaId.value.trim();

    if (id === "") {
        mensagemErro.textContent = texto("digiteId");
        return;
    }

    const digimon = await buscarDigimon(id);

    if (!digimon) return;

    digimons = [digimon];
    atual = 0;

    abrirResultado(digimon);
}

btnPesquisar.addEventListener("click", pesquisarDigimon);
btnPesquisarId.addEventListener("click", pesquisarDigimonId);

campoPesquisa.addEventListener("keydown", function(evento) {
    if (evento.key === "Enter") {
        pesquisarDigimon();
    }
});

campoPesquisaId.addEventListener("keydown", function(evento) {
    if (evento.key === "Enter") {
        pesquisarDigimonId();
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
    campoPesquisaId.value = "";
    mensagemErro.textContent = "";

    digimons = [];
    atual = 0;
});

// consulta uma página da lista
async function buscarTodosDigimons() {
    try {
        totalDigimons.textContent = texto("carregando");
        gradeDigimons.innerHTML = "";

        const parametros = new URLSearchParams();

        parametros.set("page", paginaAtual);
        parametros.set("pageSize", TAMANHO_PAGINA);

        if (filtrarNivel.value) {
            parametros.set("level", filtrarNivel.value);
        }

        if (filtrarAtributo.value) {
            parametros.set("attribute", filtrarAtributo.value);
        }

        const resposta = await fetch(
            `${API}/digimon?${parametros.toString()}`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao carregar lista");
        }

        const dados = await resposta.json();

        listaCarregada = Array.isArray(dados.content)
            ? dados.content
            : [];

        totalPaginas =
            dados.pageable && dados.pageable.totalPages
                ? dados.pageable.totalPages
                : 1;

        detalhesCarregados = {};

        await atualizarLista();
        await carregarTipos();

        document.getElementById("contadorPagina").textContent =
            idiomaAtual === "pt"
                ? `Página ${paginaAtual + 1} de ${totalPaginas}`
                : `Page ${paginaAtual + 1} of ${totalPaginas}`;

        paginaAnterior.disabled = paginaAtual <= 0;
        paginaProxima.disabled = paginaAtual >= totalPaginas - 1;

    } catch (erro) {
        totalDigimons.textContent = texto("erro");
        console.error(erro);
    }
}

// busca detalhes dos digimons da página
async function buscarDetalhesDaPagina() {
    const itens = listaCarregada.filter(
        item => !detalhesCarregados[item.id]
    );

    for (let i = 0; i < itens.length; i += 5) {
        const grupo = itens.slice(i, i + 5);

        await Promise.all(grupo.map(async function(item) {
            try {
                const resposta = await fetch(
                    `${API}/digimon/${item.id}`
                );

                if (resposta.ok) {
                    detalhesCarregados[item.id] =
                        await resposta.json();
                }
            } catch (erro) {
                // Mantém o item sem detalhes se a consulta falhar.
            }
        }));
    }
}

// atualiza filtros, ordenação e cartões
async function atualizarLista() {
    let lista = listaCarregada.slice();

    const criterio = ordenarDigimons.value;
    const tipoEscolhido = filtrarTipo.value;

    if (
        criterio === "nivel" ||
        criterio === "release" ||
        tipoEscolhido
    ) {
        totalDigimons.textContent =
            idiomaAtual === "pt"
                ? "Carregando informações dos Digimons..."
                : "Loading Digimon information...";

        await buscarDetalhesDaPagina();
    }

    // filtro por tipo
    if (tipoEscolhido) {
        lista = lista.filter(function(item) {
            const detalhe = detalhesCarregados[item.id];

            if (!detalhe || !detalhe.types) return false;

            return detalhe.types.some(tipo =>
                (tipo.type || tipo.name || "").toLowerCase() ===
                tipoEscolhido.toLowerCase()
            );
        });
    }

    // ordenação por nome
    if (criterio === "nome") {
        lista.sort((a, b) =>
            a.name.localeCompare(b.name, "pt-BR", {
                sensitivity: "base"
            })
        );
    }

    // ordenação por ID
    if (criterio === "id") {
        lista.sort((a, b) => Number(a.id) - Number(b.id));
    }

    // ordenação por nível
    if (criterio === "nivel") {
        lista.sort(function(a, b) {
            const detalheA = detalhesCarregados[a.id];
            const detalheB = detalhesCarregados[b.id];

            const nivelA = detalheA?.levels?.[0]?.level || "";
            const nivelB = detalheB?.levels?.[0]?.level || "";

            return nivelA.localeCompare(nivelB);
        });
    }

    // ordenação por lançamento
    if (criterio === "release") {
        lista.sort(function(a, b) {
            const detalheA = detalhesCarregados[a.id];
            const detalheB = detalhesCarregados[b.id];

            const dataA = detalheA?.releaseDate || "";
            const dataB = detalheB?.releaseDate || "";

            return dataA.localeCompare(dataB);
        });
    }

    listaFiltrada = lista;

    mostrarTodosDigimons(lista);

    totalDigimons.textContent =
        idiomaAtual === "pt"
            ? `${lista.length} Digimons nesta página`
            : `${lista.length} Digimon on this page`;
}

// mostra os cartões
function mostrarTodosDigimons(lista) {
    gradeDigimons.innerHTML = "";

    if (lista.length === 0) {
        totalDigimons.textContent =
            idiomaAtual === "pt"
                ? "Nenhum Digimon encontrado com esses filtros."
                : "No Digimon found with these filters.";
        return;
    }

    lista.forEach(function(digimon) {
        const card = document.createElement("div");
        card.classList.add("item-digimon");

        const imagem = document.createElement("img");

        imagem.src = digimon.image || "";
        imagem.alt = digimon.name;
        imagem.loading = "lazy";

        const nome = document.createElement("p");
        nome.textContent = digimon.name;

        card.appendChild(imagem);
        card.appendChild(nome);

        card.addEventListener("click", async function() {
            totalDigimons.textContent =
                idiomaAtual === "pt"
                    ? "Carregando perfil..."
                    : "Loading profile...";

            const detalhes = await buscarDigimon(digimon.id);

            if (!detalhes) {
                totalDigimons.textContent = texto("erro");
                return;
            }

            digimons = listaFiltrada.map(item =>
                detalhesCarregados[item.id] || item
            );

            const indice = digimons.findIndex(
                item => item.id === digimon.id
            );

            atual = indice >= 0 ? indice : 0;
            digimons[atual] = detalhes;

            abrirResultado(detalhes);
        });

        gradeDigimons.appendChild(card);
    });
}

// carrega os níveis disponíveis
async function carregarNiveis() {
    try {
        const resposta = await fetch(
            `${API}/level?page=0&pageSize=100`
        );

        if (!resposta.ok) return;

        const dados = await resposta.json();
        const niveis = dados.content || [];

        filtrarNivel.innerHTML =
            '<option value="">Todos os níveis</option>';

        niveis.forEach(function(item) {
            const nome = item.level || item.name;

            if (!nome) return;

            const opcao = document.createElement("option");
            opcao.value = nome;
            opcao.textContent = nome;

            filtrarNivel.appendChild(opcao);
        });

    } catch (erro) {
        console.log("Não foi possível carregar os níveis.");
    }
}

// carrega os atributos disponíveis
async function carregarAtributos() {
    try {
        const resposta = await fetch(
            `${API}/attribute?page=0&pageSize=100`
        );

        if (!resposta.ok) return;

        const dados = await resposta.json();
        const atributos = dados.content || [];

        filtrarAtributo.innerHTML =
            '<option value="">Todos os atributos</option>';

        atributos.forEach(function(item) {
            const nome = item.attribute || item.name;

            if (!nome) return;

            const opcao = document.createElement("option");
            opcao.value = nome;
            opcao.textContent = nome;

            filtrarAtributo.appendChild(opcao);
        });

    } catch (erro) {
        console.log("Não foi possível carregar os atributos.");
    }
}

// carrega os tipos da página atual
async function carregarTipos() {
    const tipoSelecionado = filtrarTipo.value;

    await buscarDetalhesDaPagina();

    const tipos = [];

    listaCarregada.forEach(function(item) {
        const detalhe = detalhesCarregados[item.id];

        if (detalhe && detalhe.types) {
            detalhe.types.forEach(function(tipo) {
                const nome = tipo.type || tipo.name;

                if (nome && !tipos.includes(nome)) {
                    tipos.push(nome);
                }
            });
        }
    });

    filtrarTipo.innerHTML =
        '<option value="">Todos os tipos</option>';

    tipos.sort();

    tipos.forEach(function(nome) {
        const opcao = document.createElement("option");
        opcao.value = nome;
        opcao.textContent = nome;

        filtrarTipo.appendChild(opcao);
    });

    if (tipos.includes(tipoSelecionado)) {
        filtrarTipo.value = tipoSelecionado;
    }
}

// botão para ver a lista
btnVerTodos.addEventListener("click", async function() {
    inicio.style.display = "none";
    resultado.style.display = "none";
    listaDigimons.style.display = "block";

    paginaAtual = 0;

    await carregarNiveis();
    await carregarAtributos();
    await buscarTodosDigimons();
});

// filtros e ordenação
ordenarDigimons.addEventListener("change", atualizarLista);

filtrarNivel.addEventListener("change", function() {
    paginaAtual = 0;
    buscarTodosDigimons();
});

filtrarAtributo.addEventListener("change", function() {
    paginaAtual = 0;
    buscarTodosDigimons();
});

filtrarTipo.addEventListener("change", atualizarLista);

// troca de página
paginaAnterior.addEventListener("click", function() {
    if (paginaAtual > 0) {
        paginaAtual--;
        buscarTodosDigimons();
    }
});

paginaProxima.addEventListener("click", function() {
    if (paginaAtual < totalPaginas - 1) {
        paginaAtual++;
        buscarTodosDigimons();
    }
});

// botão voltar da lista
btnVoltarLista.addEventListener("click", function() {
    listaDigimons.style.display = "none";
    inicio.style.display = "block";

    gradeDigimons.innerHTML = "";
    mensagemErro.textContent = "";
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

// inicia com os textos em português
mudarIdioma();
