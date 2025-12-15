const listaPokemon = document.querySelector("#listaPokemon");
const botonesHeader = document.querySelectorAll(".btn-header");
let URL = "https://pokeapi.co/api/v2/pokemon/";
let todosLosPokemon = [];

async function cargarTodosLosPokemon() {
    const promesas = [];
    
    for (let i = 1; i <= 151; i++) {
        promesas.push(
            fetch(URL + i)
                .then((response) => response.json())
        );
    }
    
    todosLosPokemon = await Promise.all(promesas);
    
    mostrarPokemonLista(todosLosPokemon);
    setupBusqueda();
}

function setupBusqueda() {
    const buscadorInput = document.getElementById('buscador');
    const btnBuscar = document.getElementById('btn-buscar');
    const btnLimpiar = document.getElementById('btn-limpiar');

    if (buscadorInput) {
        buscadorInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                buscarPokemon();
            }
        });
    }
    
    if (btnBuscar) {
        btnBuscar.addEventListener('click', buscarPokemon);
    }

    if (btnLimpiar) {
        btnLimpiar.addEventListener('click', function() {
            if (buscadorInput) buscadorInput.value = '';
            mostrarPokemonLista(todosLosPokemon);
        });
    }
}

function buscarPokemon() {
    const buscadorInput = document.getElementById('buscador');
    if (!buscadorInput) return;
    
    const termino = buscadorInput.value.toLowerCase().trim();
    
    if (!termino) {
        mostrarPokemonLista(todosLosPokemon);
        return;
    }

    const resultados = todosLosPokemon.filter(pokemon => {
        if (!isNaN(termino)) {
            const pokeId = pokemon.id.toString();
            const terminoNum = termino.padStart(3, '0');
            const pokeIdPadded = pokeId.padStart(3, '0');
            return pokeId === termino || pokeIdPadded === terminoNum;
        }

        return pokemon.name.toLowerCase().includes(termino);
    });
    
    if (resultados.length === 0) {
        mostrarMensajeNoEncontrado(termino);
    } else {
        mostrarPokemonLista(resultados);
    }
}

function mostrarMensajeNoEncontrado(termino) {
    listaPokemon.innerHTML = `
        <div class="no-results">
            <p>No se encontraron Pokémon con: "${termino}"</p>
            <p>Intenta con otro nombre o número.</p>
            <button class="btn btn-volver" onclick="mostrarPokemonLista(todosLosPokemon)">Ver todos los Pokémon</button>
        </div>
    `;
}

function mostrarPokemonLista(pokemones) {
    if (!listaPokemon) return;
    
    listaPokemon.innerHTML = "";
    
    if (!pokemones || pokemones.length === 0) {
        listaPokemon.innerHTML = `
            <div class="no-results">
                <p>No hay Pokémon para mostrar</p>
                <button class="btn btn-volver" onclick="mostrarPokemonLista(todosLosPokemon)">Ver todos los Pokémon</button>
            </div>
        `;
        return;
    }

    pokemones.forEach(poke => {
        mostrarPokemon(poke);
    });
}

function mostrarPokemon(poke) {
    if (!poke || !listaPokemon) return;
    
    let tipos = poke.types.map((type) => `<p class="${type.type.name} tipo">${type.type.name}</p>`);
    tipos = tipos.join('');

    let pokeId = poke.id.toString();
    if (pokeId.length === 1) {
        pokeId = "00" + pokeId;
    } else if (pokeId.length === 2) {
        pokeId = "0" + pokeId;
    }

    const div = document.createElement("div");
    div.classList.add("pokemon");
    div.innerHTML = `
        <p class="pokemon-id-back">#${pokeId}</p>
        <div class="pokemon-imagen">
            <img src="${poke.sprites.other["official-artwork"].front_default}" alt="${poke.name}">
        </div>
        <div class="pokemon-info">
            <div class="nombre-contenedor">
                <p class="pokemon-id">#${pokeId}</p>
                <h2 class="pokemon-nombre">${poke.name}</h2>
            </div>
            <div class="pokemon-tipos">
                ${tipos}
            </div>
            <div class="pokemon-stats">
                <p class="stat">${poke.height / 10}m</p>
                <p class="stat">${poke.weight / 10}kg</p>
            </div>
        </div>
    `;
    listaPokemon.append(div);
}

botonesHeader.forEach(boton => {
    boton.addEventListener("click", (event) => {
        const botonId = event.currentTarget.id;
        
        if(botonId === "ver-todos") {
            mostrarPokemonLista(todosLosPokemon);
        } else {
            const pokemonesFiltrados = todosLosPokemon.filter(pokemon => {
                const tipos = pokemon.types.map(type => type.type.name);
                return tipos.some(tipo => tipo.includes(botonId));
            });
            mostrarPokemonLista(pokemonesFiltrados);
        }
    });
});

document.addEventListener('DOMContentLoaded', cargarTodosLosPokemon);