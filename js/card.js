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