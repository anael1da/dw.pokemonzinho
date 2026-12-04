
let digimons = [];
let atual = 0;

const inicio = document.getElementById("inicio");
const resultado = document.getElementById("resultado");

// pesquisa por nome
const campoPesquisa = document.getElementById("campoPesquisa");
const btnPesquisar = document.getElementById("btnPesquisar");

// pesquisa por ID
const campoPesquisaId = document.getElementById("campoPesquisaId");
const btnPesquisarId = document.getElementById("btnPesquisarId");

const btnVoltar = document.getElementById("btnVoltar");
const mensagemErro = document.getElementById("mensagemErro");

// lista de Digimons
const btnVerTodos = document.getElementById("btnVerTodos");
const listaDigimons = document.getElementById("listaDigimons");
const btnVoltarLista = document.getElementById("btnVoltarLista");
const gradeDigimons = document.getElementById("gradeDigimons");
const totalDigimons = document.getElementById("totalDigimons");

// controles
const ordenarDigimons = document.getElementById("ordenarDigimons");
const filtrarNivel = document.getElementById("filtrarNivel");

// idioma
const idiomaDescricao = document.getElementById("idiomaDescricao");

let digimonAtual = null;
let numeroTraducao = 0;
const cacheTraducoes = new Map();

// listas
let listaCarregada = [];
let listaDetalhada = [];
let listaOriginal = [];


// ======================================
// IDIOMA ESCOLHIDO
// ======================================

// mantém o idioma escolhido mesmo depois de atualizar a página
idiomaDescricao.value =
    localStorage.getItem("idiomaDescricao") || "en_us";


// ======================================
// BUSCAR UM DIGIMON
// ======================================

async function buscarDigimon(requisicao) {

    try {

        mensagemErro.textContent = "Pesquisando...";

        const resposta = await fetch(
            `https://digi-api.com/api/v1/digimon/${encodeURIComponent(requisicao)}`
        );

        if (!resposta.ok) {
            throw new Error("Digimon não encontrado");
        }

        const digimon = await resposta.json();

        mensagemErro.textContent = "";

        return digimon;

    } catch (erro) {

        mensagemErro.textContent =
            "Digimon não encontrado! Tente outra pesquisa.";

        return null;
    }
}


// ======================================
// ENCONTRAR DESCRIÇÃO NO IDIOMA
// ======================================

function encontrarDescricao(digimon, idioma) {

    const descricoes = digimon.descriptions || [];

    const descricao = descricoes.find(function(item) {

        const linguagem = String(item.language || "").toLowerCase();

        return linguagem === idioma.toLowerCase();

    });

    return descricao?.description || null;
}


// ======================================
// ATUALIZAR IDIOMA DA DESCRIÇÃO
// ======================================

async function atualizarDescricao() {

    if (!digimonAtual) return;

    const numeroAtual = ++numeroTraducao;
    const idioma = idiomaDescricao.value;

    const campoDescricao =
        document.getElementById("descricaoDigimon");

    campoDescricao.textContent = "Carregando descrição...";

    const descricaoIngles =
        encontrarDescricao(digimonAtual, "en_us");

    const descricaoPortugues =
        encontrarDescricao(digimonAtual, "pt") ||
        encontrarDescricao(digimonAtual, "pt_br");

    // descrição em inglês
    if (idioma === "en_us") {

        const texto = descricaoIngles ||
            digimonAtual.descriptions?.[0]?.description ||
            "Description not available.";

        campoDescricao.textContent = texto;

        return;
    }

    // verifica se a API já possui uma descrição em português
    if (descricaoPortugues) {

        campoDescricao.textContent = descricaoPortugues;

        return;
    }

    // pega a descrição original
    const textoOriginal = descricaoIngles ||
        digimonAtual.descriptions?.[0]?.description;

    if (!textoOriginal) {

        campoDescricao.textContent =
            "Descrição não disponível.";

        return;
    }

    // verifica se essa descrição já foi traduzida
    if (cacheTraducoes.has(textoOriginal)) {

        campoDescricao.textContent =
            cacheTraducoes.get(textoOriginal);

        return;
    }

    // traduz para português
    try {

        const url =
            "https://api.mymemory.translated.net/get?q=" +
            encodeURIComponent(textoOriginal) +
            "&langpair=en|pt-BR";

        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error("Erro na tradução");
        }

        const dados = await resposta.json();

        const traducao =
            dados.responseData?.translatedText;

        if (!traducao) {
            throw new Error("Tradução indisponível");
        }

        cacheTraducoes.set(textoOriginal, traducao);

        // evita mostrar a tradução de outro Digimon
        if (numeroAtual === numeroTraducao) {

            campoDescricao.textContent = traducao;

        }

    } catch (erro) {

        console.error("Erro ao traduzir:", erro);

        if (numeroAtual === numeroTraducao) {

            campoDescricao.textContent =
                textoOriginal +
                "\n\nNão foi possível traduzir. Exibindo descrição original.";

        }
    }
}


// ======================================
// MOSTRAR PERFIL DO DIGIMON
// ======================================

function mostrarDigimon(digimon) {

    digimonAtual = digimon;

    document.getElementById("imagemDigimon").src =
        digimon.images && digimon.images.length > 0
            ? digimon.images[0].href
            : "";

    document.getElementById("imagemDigimon").alt =
        "Imagem do " + digimon.name;

    document.getElementById("idDigimon").textContent =
        "ID: #" + String(digimon.id).padStart(3, "0");

    document.getElementById("nomeDigimon").textContent =
        digimon.name;

    // atualiza a descrição no idioma escolhido
    atualizarDescricao();

    // tipo
    document.getElementById("tipoDigimon").textContent =
        digimon.types && digimon.types.length > 0
            ? digimon.types[0].type
            : "Não informado";

    // áreas
    document.getElementById("areasDigimon").textContent =
        digimon.fields && digimon.fields.length > 0
            ? digimon.fields.map(campo => campo.field).join(", ")
            : "Não informado";

    // nível
    document.getElementById("nivelDigimon").textContent =
        digimon.levels && digimon.levels.length > 0
            ? obterNomeNivel(digimon.levels[0])
            : "Não informado";

    // habilidades
    if (digimon.skills && digimon.skills.length > 0) {

        document.getElementById("habilidade1").textContent =
            digimon.skills[0].skill;

        document.getElementById("descHabilidade1").textContent =
            digimon.skills[0].description ||
            "Descrição não disponível.";

    } else {

        document.getElementById("habilidade1").textContent =
            "Não informado";

        document.getElementById("descHabilidade1").textContent = "";
    }

    if (digimon.skills && digimon.skills.length > 1) {

        document.getElementById("habilidade2").textContent =
            digimon.skills[1].skill;

        document.getElementById("descHabilidade2").textContent =
            digimon.skills[1].description ||
            "Descrição não disponível.";

    } else {

        document.getElementById("habilidade2").textContent =
            "Não informado";

        document.getElementById("descHabilidade2").textContent = "";
    }
}


// ======================================
// EVENTO DO SELETOR DE IDIOMA
// ======================================

idiomaDescricao.addEventListener("change", function() {

    localStorage.setItem("idiomaDescricao", idiomaDescricao.value);

    atualizarDescricao();

});


// ======================================
// ABRIR RESULTADO
// ======================================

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


// ======================================
// PESQUISA POR NOME
// ======================================

async function pesquisarDigimon() {

    const buscaNome = campoPesquisa.value.trim();

    if (buscaNome === "") {

        mensagemErro.textContent =
            "Digite o nome de um Digimon.";

        return;
    }

    const digimon = await buscarDigimon(buscaNome);

    if (!digimon) return;

    digimons = [digimon];
    atual = 0;

    abrirResultado(digimon);
}


// ======================================
// PESQUISA POR ID
// ======================================

async function pesquisarDigimonId() {

    const buscaId = campoPesquisaId.value.trim();

    if (buscaId === "") {

        mensagemErro.textContent =
            "Digite o ID de um Digimon.";

        return;
    }

    const digimon = await buscarDigimon(buscaId);

    if (!digimon) return;

    digimons = [digimon];
    atual = 0;

    abrirResultado(digimon);
}


// ======================================
// EVENTOS DE PESQUISA
// ======================================

btnPesquisar.addEventListener(
    "click",
    pesquisarDigimon
);

btnPesquisarId.addEventListener(
    "click",
    pesquisarDigimonId
);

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


// ======================================
// VOLTAR DO PERFIL
// ======================================

btnVoltar.addEventListener("click", function() {

    resultado.style.display = "none";
    inicio.style.display = "block";

    campoPesquisa.value = "";
    campoPesquisaId.value = "";

    mensagemErro.textContent = "";

    digimons = [];
    atual = 0;
    digimonAtual = null;

});


// ======================================
// OBTER NOME DO NÍVEL
// ======================================

function obterNomeNivel(item) {

    if (typeof item === "string") {
        return item;
    }

    if (item && item.level) {
        return item.level;
    }

    return "";
}


// ======================================
// BUSCAR TODOS OS DIGIMONS
// ======================================

async function buscarTodosDigimons() {

    try {

        totalDigimons.textContent =
            "Carregando todos os Digimons...";

        gradeDigimons.innerHTML = "";

        listaCarregada = [];
        listaDetalhada = [];
        listaOriginal = [];

        // busca a primeira página
        const resposta = await fetch(
            "https://digi-api.com/api/v1/digimon?page=0&pageSize=100"
        );

        if (!resposta.ok) {
            throw new Error("Erro ao carregar a API");
        }

        const primeiraPagina = await resposta.json();

        listaCarregada.push(...(primeiraPagina.content || []));

        // verifica a quantidade de páginas
        const totalPaginas =
            primeiraPagina.pageable?.totalPages || 1;

        const totalApi =
            primeiraPagina.pageable?.totalElements ??
            primeiraPagina.totalElements ??
            listaCarregada.length;

        // busca as demais páginas
        for (let pagina = 1; pagina < totalPaginas; pagina++) {

            totalDigimons.textContent =
                `Carregando página ${pagina + 1} de ${totalPaginas}...`;

            const respostaPagina = await fetch(
                `https://digi-api.com/api/v1/digimon?page=${pagina}&pageSize=100`
            );

            if (!respostaPagina.ok) {
                throw new Error("Erro ao carregar página " + pagina);
            }

            const dados = await respostaPagina.json();

            listaCarregada.push(...(dados.content || []));

        }

        // busca os detalhes em grupos de 10
        const tamanhoGrupo = 10;

        for (
            let inicioGrupo = 0;
            inicioGrupo < listaCarregada.length;
            inicioGrupo += tamanhoGrupo
        ) {

            const grupo = listaCarregada.slice(
                inicioGrupo,
                inicioGrupo + tamanhoGrupo
            );

            const detalhes = await Promise.all(

                grupo.map(async function(digimon) {

                    try {

                        const url = digimon.href ||
                            `https://digi-api.com/api/v1/digimon/${digimon.id}`;

                        const respostaDetalhe = await fetch(url);

                        if (!respostaDetalhe.ok) {
                            return digimon;
                        }

                        const detalhe = await respostaDetalhe.json();

                        return {
                            ...digimon,
                            ...detalhe,
                            image: detalhe.images?.[0]?.href || digimon.image
                        };

                    } catch (erro) {

                        console.error(
                            "Erro ao buscar:",
                            digimon.name,
                            erro
                        );

                        return digimon;
                    }

                })

            );

            listaDetalhada.push(...detalhes);

            totalDigimons.textContent =
                `Carregando detalhes: ${listaDetalhada.length} de ${listaCarregada.length}`;

        }

        // guarda a ordem original
        listaOriginal = listaDetalhada.slice();

        // carrega as opções de nível
        carregarNiveis();

        // aplica os controles
        aplicarFiltroEOrdenacao();

        totalDigimons.textContent =
            `${listaDetalhada.length} de ${totalApi} Digimons carregados`;

    } catch (erro) {

        console.error(erro);

        totalDigimons.textContent =
            "Não foi possível carregar todos os Digimons. Tente novamente.";

    }

}


// ======================================
// CARREGAR OPÇÕES DE NÍVEL
// ======================================

function carregarNiveis() {

    const niveis = new Set();

    listaDetalhada.forEach(function(digimon) {

        if (Array.isArray(digimon.levels)) {

            digimon.levels.forEach(function(item) {

                const nivel = obterNomeNivel(item);

                if (nivel) {
                    niveis.add(nivel);
                }

            });

        }

    });

    filtrarNivel.innerHTML =
        '<option value="">Todos os níveis</option>';

    [...niveis]
        .sort((a, b) => a.localeCompare(b, "pt-BR"))
        .forEach(function(nivel) {

            const opcao = document.createElement("option");

            opcao.value = nivel;
            opcao.textContent = nivel;

            filtrarNivel.appendChild(opcao);

        });

}


// ======================================
// ORDEM DOS NÍVEIS
// ======================================

const ordemNiveis = [
    "Baby I",
    "Baby II",
    "In Training",
    "Fresh",
    "Child",
    "Rookie",
    "Adult",
    "Champion",
    "Armor",
    "Perfect",
    "Ultimate",
    "Mega",
    "Ultra"
];

function compararNiveis(a, b) {

    const nivelA = obterNomeNivel(a.levels?.[0]);
    const nivelB = obterNomeNivel(b.levels?.[0]);

    const posicaoA = ordemNiveis.indexOf(nivelA);
    const posicaoB = ordemNiveis.indexOf(nivelB);

    const valorA = posicaoA === -1 ? 999 : posicaoA;
    const valorB = posicaoB === -1 ? 999 : posicaoB;

    if (valorA !== valorB) {
        return valorA - valorB;
    }

    return String(a.name).localeCompare(
        String(b.name),
        "pt-BR"
    );

}


// ======================================
// OBTER DATA DE RELEASE
// ======================================

function obterRelease(digimon) {

    return digimon.releaseDate ??
        digimon.release_date ??
        null;

}


// ======================================
// COMPARAR RELEASE
// ======================================

function compararRelease(a, b) {

    const releaseA = obterRelease(a);
    const releaseB = obterRelease(b);

    if (!releaseA && !releaseB) return 0;
    if (!releaseA) return 1;
    if (!releaseB) return -1;

    const dataA = Date.parse(releaseA);
    const dataB = Date.parse(releaseB);

    if (Number.isNaN(dataA) && Number.isNaN(dataB)) {
        return String(releaseA).localeCompare(String(releaseB));
    }

    if (Number.isNaN(dataA)) return 1;
    if (Number.isNaN(dataB)) return -1;

    return dataA - dataB;

}


// ======================================
// APLICAR FILTRO E ORDENAÇÃO
// ======================================

function aplicarFiltroEOrdenacao() {

    const nivelSelecionado = filtrarNivel.value;
    const criterio = ordenarDigimons.value;

    let lista = listaDetalhada.slice();

    // filtro por nível
    if (nivelSelecionado !== "") {

        lista = lista.filter(function(digimon) {

            return Array.isArray(digimon.levels) &&
                digimon.levels.some(function(item) {

                    return obterNomeNivel(item) === nivelSelecionado;

                });

        });

    }

    // ordenar por nome
    if (criterio === "nome") {

        lista.sort((a, b) =>
            String(a.name).localeCompare(
                String(b.name),
                "pt-BR",
                {
                    sensitivity: "base",
                    numeric: true
                }
            )
        );

    }

    // ordenar por ID
    else if (criterio === "id") {

        lista.sort((a, b) =>
            Number(a.id) - Number(b.id)
        );

    }

    // ordenar por nível
    else if (criterio === "nivel") {

        lista.sort(compararNiveis);

    }

    // ordenar por release
    else if (criterio === "release") {

        lista.sort(compararRelease);

    }

    // voltar à ordem original
    else if (criterio === "original") {

        const posicoes = new Map(
            listaOriginal.map((digimon, index) => [
                digimon.id,
                index
            ])
        );

        lista.sort((a, b) =>
            (posicoes.get(a.id) ?? 999999) -
            (posicoes.get(b.id) ?? 999999)
        );

    }

    mostrarTodosDigimons(lista);

    if (lista.length === 0) {

        totalDigimons.textContent =
            "Nenhum Digimon encontrado para esse nível.";

    } else {

        totalDigimons.textContent =
            `${lista.length} Digimon(s) encontrado(s).`;

    }

}


// ======================================
// MOSTRAR LISTA DE DIGIMONS
// ======================================

function mostrarTodosDigimons(lista) {

    gradeDigimons.innerHTML = "";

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

        // abre o perfil quando clicar no cartão
        card.addEventListener("click", async function() {

            const detalhe = await buscarDigimon(digimon.id);

            if (detalhe) {
                abrirResultado(detalhe);
            }

        });

        gradeDigimons.appendChild(card);

    });

}


// ======================================
// EVENTOS DE ORDENAÇÃO E FILTRO
// ======================================

ordenarDigimons.addEventListener(
    "change",
    aplicarFiltroEOrdenacao
);

filtrarNivel.addEventListener(
    "change",
    aplicarFiltroEOrdenacao
);


// ======================================
// BOTÃO DE VER TODOS
// ======================================

btnVerTodos.addEventListener("click", function() {

    inicio.style.display = "none";
    resultado.style.display = "none";
    listaDigimons.style.display = "block";

    ordenarDigimons.value = "original";
    filtrarNivel.value = "";

    buscarTodosDigimons();

});


// ======================================
// VOLTAR DA LISTA
// ======================================

btnVoltarLista.addEventListener("click", function() {

    listaDigimons.style.display = "none";
    inicio.style.display = "block";

});
