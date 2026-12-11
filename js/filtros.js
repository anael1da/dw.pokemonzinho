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
    const nivelEscolhido = filtrarNivel.value;
    const atributoEscolhido = filtrarAtributo.value;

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

    // filtro por atributo
    if (atributoEscolhido) {
        lista = lista.filter(function(item) {
            const detalhe = detalhesCarregados[item.id];

            if (!detalhe || !detalhe.types) return false;

            return detalhe.types.some(atributo =>
                (atributo.type || atributo.name || "").toLowerCase() ===
                atributoEscolhido.toLowerCase()
            );
        });
    }

    // filtro por nivel
    if (nivelEscolhido) {
        lista = lista.filter(function(item) {
            const detalhe = detalhesCarregados[item.id];

            if (!detalhe || !detalhe.types) return false;

            return detalhe.types.some(nivel =>
                (nivel.type || nivel.name || "").toLowerCase() ===
                nivelEscolhido.toLowerCase()
            );
        });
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

    // filtro por atributo
    if (atributoEscolhido) {
        lista = lista.filter(function(item) {
            const detalhe = detalhesCarregados[item.id];

            if (!detalhe || !detalhe.attributes) return false;

            return detalhe.attributes.some(atributo =>
                (atributo.attribute || atributo.name || "").toLowerCase() ===
                atributoEscolhido.toLowerCase()
            );
        });
    }

    // filtro por nivel
    if (nivelEscolhido) {
        lista = lista.filter(function(item) {
            const detalhe = detalhesCarregados[item.id];

            if (!detalhe || !detalhe.level) return false;

            return detalhe.level === nivelEscolhido;
        });
    }

    listaFiltrada = lista;

    mostrarTodosDigimons(lista);

    totalDigimons.textContent =
        idiomaAtual === "pt"
            ? `${lista.length} Digimons nesta página`
            : `${lista.length} Digimon on this page`;
}


// Carrega os níveis disponíveis
async function carregarNiveis() {
    try {
        const resposta = await fetch(`${API}/level?page=0&pageSize=100`);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        const dados = await resposta.json();
        console.log("RESPOSTA COMPLETA DOS NÍVEIS:", dados);

        const niveis = dados.content?.fields || [];

        filtrarNivel.innerHTML =
            '<option value="">Todos os níveis</option>';

        niveis.forEach(item => {
            const nome = typeof item === "string"
                ? item
                : item.level || item.name || item.value;

            if (!nome) return;

            const opcao = document.createElement("option");
            opcao.value = nome;
            opcao.textContent = nome;
            filtrarNivel.appendChild(opcao);
        });

        console.log("Níveis carregados:", niveis);

    } catch (erro) {
        console.error("Erro ao carregar níveis:", erro);
    }
}


// Carrega os atributos disponíveis
async function carregarAtributos() {
    try {
        const resposta = await fetch(`${API}/attribute?page=0&pageSize=100`);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        const dados = await resposta.json();
        console.log("RESPOSTA COMPLETA DOS ATRIBUTOS:", dados);

        const atributos = dados.content?.fields || [];

        filtrarAtributo.innerHTML =
            '<option value="">Todos os atributos</option>';

        atributos.forEach(item => {
            const nome = typeof item === "string"
                ? item
                : item.attribute || item.name || item.value;

            if (!nome) return;

            const opcao = document.createElement("option");
            opcao.value = nome;
            opcao.textContent = nome;
            filtrarAtributo.appendChild(opcao);
        });

        console.log("Atributos carregados:", atributos);

    } catch (erro) {
        console.error("Erro ao carregar atributos:", erro);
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

filtrarNivel.addEventListener("change", atualizarLista);

filtrarAtributo.addEventListener("change", atualizarLista);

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