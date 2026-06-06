const listaJogos = document.getElementById("listaJogos");
const favoritosDiv = document.getElementById("favoritos");
const pesquisa = document.getElementById("pesquisa");
const filtroEsporte = document.getElementById("filtroEsporte");
const proximoBrasil = document.getElementById("proximoBrasil");

let favoritos =
JSON.parse(localStorage.getItem("favoritos")) || [];

/* ==========================
   BANNER
========================== */

const banners = [
    "banner.png",
    "brasilmasculino.webp",
    "brasilvolei.png",
    "bruninhovolei.jpg",
    "brvolei.jpg",
    "copa.jpg",
    "endrick.webp",
    "estadio.png",
    "estadio2.webp",
    "jogadoresvolei.jpg",
    "jogofutebol.webp",
    "selecaobr.webp",
    "tacocopa.webp",
    "torcedor.webp",
    "vinijr.webp",
    "vnl.jpg",
    "volei.jpg",
    "voleifeminino.jpg"
];

let slideAtual = 0;

function iniciarBanner() {

    const slides =
    document.querySelectorAll(".slide");

    if(slides.length === 0) return;

    setInterval(() => {

        slides[slideAtual]
        .classList.remove("ativo");

        slideAtual++;

        if(slideAtual >= slides.length){
            slideAtual = 0;
        }

        slides[slideAtual]
        .classList.add("ativo");

    }, 4000);
}

/* ==========================
   TEMA
========================== */

const temaSalvo =
localStorage.getItem("tema");

if(temaSalvo === "dark"){
    document.body.classList.add("dark");
}

document
.getElementById("temaBtn")
.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const tema =
    document.body.classList.contains("dark")
    ? "dark"
    : "light";

    localStorage.setItem(
        "tema",
        tema
    );
});

/* ==========================
   FAVORITOS
========================== */

function favoritar(id){

    if(favoritos.includes(id)){

        favoritos =
        favoritos.filter(
            item => item !== id
        );

    }else{

        favoritos.push(id);
    }

    localStorage.setItem(
        "favoritos",
        JSON.stringify(favoritos)
    );

    renderizar();
}

window.favoritar = favoritar;

/* ==========================
   CALENDÁRIO
========================== */

function adicionarCalendario(jogo){

    const titulo =
    `${jogo.time1} x ${jogo.time2}`;

    const data =
    jogo.data.split("/");

    const hora =
    jogo.hora.split(":");

    const inicio =
    new Date(
        data[2],
        data[1]-1,
        data[0],
        hora[0],
        hora[1] || 0
    );

    const fim =
    new Date(
        inicio.getTime()
        + 2 * 60 * 60 * 1000
    );

    function formatar(d){

        return d
        .toISOString()
        .replace(/[-:]/g,"")
        .split(".")[0] + "Z";
    }

    const conteudo =
`BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:${titulo}
DTSTART:${formatar(inicio)}
DTEND:${formatar(fim)}
DESCRIPTION:${jogo.campeonato}
END:VEVENT
END:VCALENDAR`;

    const blob =
    new Blob(
        [conteudo],
        {type:"text/calendar"}
    );

    const link =
    document.createElement("a");

    link.href =
    URL.createObjectURL(blob);

    link.download =
    `${titulo}.ics`;

    link.click();
}

window.adicionarCalendario =
adicionarCalendario;

/* ==========================
   PRÓXIMO BRASIL
========================== */

function mostrarProximoBrasil(){

    const hoje = new Date();

    const jogosBrasil = jogos.filter(jogo => {

        return (
            jogo.time1.includes("Brasil") ||
            jogo.time2.includes("Brasil")
        );

    }).map(jogo => {

        const [dia, mes, ano] =
        jogo.data.split("/");

        const [hora, minuto] =
        jogo.hora.split(":");

        return {

            ...jogo,

            dataObj: new Date(
                ano,
                mes - 1,
                dia,
                hora,
                minuto || 0
            )
        };

    })

    .filter(jogo =>
        jogo.dataObj >= hoje
    )

    .sort((a,b) =>
        a.dataObj - b.dataObj
    );

    if(jogosBrasil.length === 0){

        proximoBrasil.innerHTML = `
        <div class="card">
            Nenhum jogo futuro do Brasil encontrado.
        </div>
        `;

        return;
    }

    const jogo = jogosBrasil[0];

    proximoBrasil.innerHTML = `

    <div class="card destaque-brasil">

        <h2>🇧🇷 Próximo jogo do Brasil</h2>

        <h3>
            ${jogo.time1}
            x
            ${jogo.time2}
        </h3>

        <p>📅 ${jogo.data}</p>

        <p>🕒 ${jogo.hora}</p>

        <p>${jogo.campeonato}</p>

    </div>

    `;
}

/* ==========================
   FAVORITOS
========================== */

function mostrarFavoritos(){

    favoritosDiv.innerHTML = "";

    const lista =
    jogos.filter(jogo =>
        favoritos.includes(jogo.id)
    );

    if(lista.length === 0){

        favoritosDiv.innerHTML = `
        <div class="card">
            Nenhum favorito ainda.
        </div>
        `;

        return;
    }

    lista.forEach(jogo => {

        favoritosDiv.innerHTML += `

        <div class="card">

            <h3>
            ${jogo.time1}
            x
            ${jogo.time2}
            </h3>

            <p>${jogo.data}</p>

            <p>${jogo.hora}</p>

        </div>

        `;
    });
}

/* ==========================
   RENDERIZAÇÃO
========================== */

function renderizar(){

    listaJogos.innerHTML = "";

    const texto =
    pesquisa.value.toLowerCase();

    const esporte =
    filtroEsporte.value;

    const jogosFiltrados =
    jogos.filter(jogo => {

        const busca =

        jogo.time1
        .toLowerCase()
        .includes(texto)

        ||

        jogo.time2
        .toLowerCase()
        .includes(texto);

        const filtro =

        esporte === ""

        ||

        jogo.esporte === esporte;

        return busca && filtro;
    });

    jogosFiltrados.forEach(jogo => {

        const favoritoAtivo =
        favoritos.includes(jogo.id);

        listaJogos.innerHTML += `

        <div class="card">

            <button
            class="favorito
            ${favoritoAtivo ? "ativo" : ""}"

            onclick="favoritar(${jogo.id})">

            ⭐

            </button>

            <h3>
            ${jogo.time1}
            x
            ${jogo.time2}
            </h3>

            <p>
            ${jogo.campeonato}
            </p>

            <p>
            📅 ${jogo.data}
            </p>

            <p>
            🕒 ${jogo.hora}
            </p>

            <p>
            📺 ${jogo.transmissao}
            </p>

            <button
            class="btnCalendario"

            onclick='adicionarCalendario(${JSON.stringify(jogo)})'>

            📅 Adicionar ao Calendário

            </button>

        </div>

        `;
    });

    mostrarFavoritos();
}

/* ==========================
   EVENTOS
========================== */

pesquisa.addEventListener(
    "input",
    renderizar
);

filtroEsporte.addEventListener(
    "change",
    renderizar
);

/* ==========================
   INICIAR
========================== */

mostrarProximoBrasil();

renderizar();

iniciarBanner();