
const formulario = document.getElementById("formularioTarea");
const nombre = document.getElementById("nombre");
const materia = document.getElementById("materia");
const fecha = document.getElementById("fecha");
const listaTareas = document.getElementById("listaTareas");
const buscador = document.getElementById("buscador");

const total = document.getElementById("total");
const pendientes = document.getElementById("pendientes");
const completadas = document.getElementById("completadas");

let tareas = JSON.parse(localStorage.getItem("tareas")) || [];
let filtroActual = "todas";
let textoBusqueda = "";

function guardarTareas() {
    localStorage.setItem("tareas", JSON.stringify(tareas));
}

function obtenerFechaHoy() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}

function actualizarEstadisticas() {
    total.textContent = tareas.length;

    pendientes.textContent = tareas.filter(
        tarea => !tarea.completada
    ).length;

    completadas.textContent = tareas.filter(
        tarea => tarea.completada
    ).length;
}

function mostrarTareas() {
    listaTareas.innerHTML = "";

    const tareasFiltradas = tareas.filter(tarea => {
        const coincideBusqueda = tarea.nombre
            .toLowerCase()
            .includes(textoBusqueda.toLowerCase());

        if (!coincideBusqueda) return false;

        if (filtroActual === "pendientes") {
            return !tarea.completada;
        }

        if (filtroActual === "completadas") {
            return tarea.completada;
        }

        return true;
    });

    if (tareasFiltradas.length === 0) {
        listaTareas.innerHTML =
            '<p class="vacio">No hay tareas para mostrar.</p>';
    }

    tareasFiltradas.forEach(tarea => {
        const tarjeta = document.createElement("div");

        tarjeta.className = tarea.completada
            ? "tarea completada"
            : "tarea";

        const informacion = document.createElement("div");

        const titulo = document.createElement("h3");
        titulo.textContent = tarea.nombre;

        const materiaTexto = document.createElement("p");
        materiaTexto.textContent = "Materia: " + tarea.materia;

        const fechaTexto = document.createElement("p");
        fechaTexto.textContent = "Entrega: " + tarea.fecha;

        informacion.append(titulo, materiaTexto, fechaTexto);

        const botones = document.createElement("div");
        botones.className = "botones-tarea";

        const botonCompletar = document.createElement("button");
        botonCompletar.className = "btn-completar";
        botonCompletar.textContent = tarea.completada
            ? "Desmarcar"
            : "Completar";

        botonCompletar.addEventListener("click", () => {
            cambiarEstado(tarea.id);
        });

        const botonEliminar = document.createElement("button");
        botonEliminar.className = "btn-eliminar";
        botonEliminar.textContent = "Eliminar";

        botonEliminar.addEventListener("click", () => {
            eliminarTarea(tarea.id);
        });

        botones.append(botonCompletar, botonEliminar);
        tarjeta.append(informacion, botones);
        listaTareas.appendChild(tarjeta);
    });

    actualizarEstadisticas();
}

formulario.addEventListener("submit", function(evento) {
    evento.preventDefault();

    const nuevaTarea = {
        id: Date.now(),
        nombre: nombre.value.trim(),
        materia: materia.value,
        fecha: fecha.value,
        completada: false
    };

    if (!nuevaTarea.nombre || !nuevaTarea.materia || !nuevaTarea.fecha) {
        alert("Completa todos los campos.");
        return;
    }

    if (nuevaTarea.fecha < obtenerFechaHoy()) {
        alert("La fecha no puede ser anterior a hoy.");
        return;
    }

    tareas.push(nuevaTarea);

    guardarTareas();
    mostrarTareas();
    formulario.reset();

    alert("¡Tarea agregada correctamente!");
});

function cambiarEstado(id) {
    tareas = tareas.map(tarea => {
        if (tarea.id === id) {
            return {
                ...tarea,
                completada: !tarea.completada
            };
        }

        return tarea;
    });

    guardarTareas();
    mostrarTareas();
}

function eliminarTarea(id) {
    const confirmar = confirm("¿Deseas eliminar esta tarea?");

    if (confirmar) {
        tareas = tareas.filter(tarea => tarea.id !== id);

        guardarTareas();
        mostrarTareas();
    }
}

const botonesFiltro = document.querySelectorAll(".filtro");

botonesFiltro.forEach(boton => {
    boton.addEventListener("click", () => {
        filtroActual = boton.dataset.filtro;

        botonesFiltro.forEach(b => {
            b.classList.remove("activo");
        });

        boton.classList.add("activo");

        mostrarTareas();
    });
});

buscador.addEventListener("input", function() {
    textoBusqueda = buscador.value;
    mostrarTareas();
});

fecha.min = obtenerFechaHoy();

mostrarTareas();
