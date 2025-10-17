// VARIABLES GLOBALES

let nivel = 1;
let vidas = 0;
let tiempo = 35;
let temporizador = null;
let juegoActivo = false;
let found = {};         // para nivel 3
let dif_restantes = 0;  // para nivel 3

// ELEMENTOS DEL DOM
const pantallaBienvenida = document.getElementById("pantalla-bienvenida");
const pantallaJuego = document.getElementById("pantalla-juego");
const pantallaFinal = document.getElementById("pantalla-final");

const btnComenzar = document.getElementById("btn-comenzar");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnReintentar = document.getElementById("btn-reintentar");
const btnSalir = document.getElementById("btn-salir");

const vidasTexto = document.getElementById("vidas");
const tiempoTexto = document.getElementById("tiempo");
const tituloNivel = document.getElementById("titulo-nivel");
const contenedorImagenes = document.getElementById("contenedor-imagenes");
const mensaje = document.getElementById("mensaje");
const mensajeFinal = document.getElementById("mensaje-final");



// EVENTOS DE BOTONES
btnComenzar.addEventListener("click", iniciarJuego);
btnReiniciar.addEventListener("click", reiniciarJuego);
btnReintentar.addEventListener("click", () => iniciarNivel());
btnSalir.addEventListener("click", () => reiniciarJuego());

// FUNCIONES DE CONTROL DE PANTALLA
function mostrarPantalla(id) {
  document.querySelectorAll(".pantalla").forEach(p => p.classList.remove("activa"));
  document.getElementById(id).classList.add("activa");
}

function mostrarPantallaCargando(siguienteNivel) {
  // crea una capa temporal
  const overlay = document.createElement("div");
  overlay.classList.add("pantalla-cargando");
  overlay.innerHTML = `<h2>Cargando nivel ${siguienteNivel}...</h2>`;
  document.body.appendChild(overlay);

  setTimeout(() => {
    overlay.remove();
    iniciarNivel();
  }, 2000);
}

// INICIO Y NIVELES
function asignarVidasPorNivel() {
  if (nivel === 1 || nivel === 2) vidas = 1;
  else vidas = 3;
}

function iniciarJuego() {
  nivel = 1;
  mostrarPantalla("pantalla-juego");
  iniciarNivel();
}

function iniciarNivel() {
  clearInterval(temporizador);
  contenedorImagenes.innerHTML = "";
  mensaje.textContent = "";
  asignarVidasPorNivel();
  juegoActivo = true;
  tituloNivel.textContent = `Nivel ${nivel}`;
  vidasTexto.textContent = vidas;
  tiempo = 35;
  tiempoTexto.textContent = tiempo;

  // Cambiar texto según el nivel
  const textoDescripcion = pantallaJuego.querySelector("p");
  if (nivel === 1 || nivel === 2) {
    textoDescripcion.textContent = "Identifica el logo correcto";
    crearNivelSeleccionImagen();
  } else if (nivel === 3) {
    textoDescripcion.textContent = "Encuentre las 8 diferencias";
    crearNivelDiferencias();
  }


  iniciarTemporizador();
}

// NIVELES 1 Y 2 - Elegir imagen correcta
function crearNivelSeleccionImagen() {
  const wrapper1 = document.createElement("div");
  wrapper1.className = "image-wrapper";
  const wrapper2 = document.createElement("div");
  wrapper2.className = "image-wrapper";

  const img1 = document.createElement("img");
  const img2 = document.createElement("img");

  if (nivel === 1) {
    img1.src = "images/nivel1a.jpeg"; // correcta
    img2.src = "images/nivel1b.png";
  } else {
    img1.src = "images/nivel2b.png";
    img2.src = "images/nivel2a.jpeg"; // correcta
  }

  img1.addEventListener("click", () => manejarSeleccion(1, wrapper1));
  img2.addEventListener("click", () => manejarSeleccion(2, wrapper2));

  wrapper1.appendChild(img1);
  wrapper2.appendChild(img2);

  contenedorImagenes.appendChild(wrapper1);
  contenedorImagenes.appendChild(wrapper2);
}


function manejarSeleccion(opcion, wrapper) {
  if (!juegoActivo) return;
  let correcta = nivel === 1 ? 1 : 2;

  const badge = document.createElement("div");
  badge.className = "badge";

  if (opcion === correcta) {
    manejarAcierto();
  } else {
    manejarFallo("Has elegido la imagen incorrecta.");
  }
}
//nivel 3 
function crearNivelDiferencias() {
  // inicializar
  found = {1:false,2:false,3:false,4:false,5:false,6:false,7:false,8:false};
  dif_restantes = 8;

  // crear barra superior y contadores (opcional, se usan los spans ya existentes)
  // contenedor principal de las dos imágenes
  const cont = document.createElement("div");
  cont.className = "contenedor_imagenes";

  // EZ helper para crear una image-box con map
  function crearImageBox(imgSrc, mapName, marksIdPrefix) {
    const box = document.createElement("div");
    box.className = "image-box";

    const img = document.createElement("img");
    img.src = imgSrc;
    img.id = mapName === "map1" ? "leftImg" : "rightImg";
    img.useMap = `#${mapName}`;
    img.alt = "Imagen nivel 3";

    // crear mapa
    const map = document.createElement("map");
    map.name = mapName;

    // areas (coordenadas tal como tenías)
    const coords = {
      1: "150,189,25",
      2: "45,206,25",
      3: "264,203,25",
      4: "106,25,25",
      5: "139,273,25",
      6: "30,112,25",
      7: "277,121,25",
      8: "121,133,25",
    };

    // áreas correctas
    for (let id in coords) {
      const area = document.createElement("area");
      area.shape = "circle";
      area.coords = coords[id];
      area.href = "#";
      // usamos onclick para llamar a la función global
      area.setAttribute("onclick", `diferencia_encontrada(event, ${id})`);
      map.appendChild(area);
    }

    // área general para errores (coloca al final para que se dispare si no aciertas)
    const areaErr = document.createElement("area");
    areaErr.shape = "rect";
    areaErr.coords = "0,0,300,297";
    areaErr.href = "#";
    areaErr.setAttribute("onclick", `click_erroneo(event)`);
    map.appendChild(areaErr);

    // marks container
    const marks = document.createElement("div");
    marks.className = "marks";
    marks.id = marksIdPrefix;

    box.appendChild(img);
    box.appendChild(map);
    box.appendChild(marks);

    return box;
  }

  // crear las dos cajas (ajusta src a tus imágenes)
  const leftBox = crearImageBox("images/nivel4a.jpg", "map1", "marks-left");
  const rightBox = crearImageBox("images/nivel4b.png", "map2", "marks-right");
  
  // Busca la imagen dentro del div y cambia su tamaño
  leftBox.querySelector("img").style.width = "300px";
  leftBox.querySelector("img").style.height = "auto";

  rightBox.querySelector("img").style.width = "300px";
  rightBox.querySelector("img").style.height = "auto";

  cont.appendChild(leftBox);
  cont.appendChild(rightBox);

  contenedorImagenes.appendChild(cont);

  // actualizar contador visible
  document.getElementById("vidas").textContent = vidas;
  // si quieres mostrar dif_restantes en pantalla, puedes añadir un elemento con id dif_restantes en HTML
  // o crear uno dinámicamente aquí. Para simplicidad, vamos a mostrar el progreso en el mensaje.
  mensaje.textContent = `Diferencias restantes: ${dif_restantes}`;
}

// función llamada cuando el usuario hace click en un área correcta
function diferencia_encontrada(event, id) {
  event.preventDefault();
  if (!juegoActivo) return;

  if (!found[id]) {
    found[id] = true;
    dif_restantes--;
    // actualizar mensaje / contador
    mensaje.textContent = `Diferencias restantes: ${dif_restantes}`;

    // Agregar circulo verde en ambas imágenes
    addMark("marks-left", id);
    addMark("marks-right", id);

    if (dif_restantes === 0) {
      // ganó el nivel 3
      disableMap();
      // llamar victoria del nivel
      setTimeout(() => {
        manejarAcierto();
      }, 700);
    }
  }
}

// clic erroneo en nivel 3
function click_erroneo(event) {
  event.preventDefault();
  if (!juegoActivo) return;

  vidas--;
  vidasTexto.textContent = vidas;

  if (vidas <= 0) {
    mensaje.textContent = "Perdiste todas tus vidas. ¡Juego terminado!";
    disableMap();
    // terminar nivel (no avanzar)
    juegoActivo = false;
    clearInterval(temporizador);
  } else {
    mensaje.textContent = `Clic incorrecto. Te quedan ${vidas} vidas.`;
  }
}

function addMark(containerId, id) {
  const coords = {
    1: [150,189,25],
    2: [45,206,25],
    3: [264,208,25],
    4: [106,25,25],
    5: [139,273,25],
    6: [30,112,25],
    7: [277,121,25],
    8: [121,133,25]
  };

  let [x,y,r] = coords[id];
  const mark = document.createElement("div");
  mark.classList.add("mark");
  mark.style.width = mark.style.height = (r * 2) + "px";
  // posición relativa dentro de la imagen: usa left/top en px
  mark.style.left = x + "px";
  mark.style.top = y + "px";

  const container = document.getElementById(containerId);
  if (container) container.appendChild(mark);
}

function disableMap() {
  const areas = document.querySelectorAll("area");
  areas.forEach(a => a.removeAttribute("onclick"));
}

// MANEJO DE RESULTADOS
function manejarAcierto() {
  juegoActivo = false;
  clearInterval(temporizador);
  mensaje.textContent = "¡Correcto!";

  setTimeout(() => {
    if (nivel < 3) {
      nivel++;
      mostrarPantallaCargando(nivel);
    } else {
      mostrarPantalla("pantalla-final");   
    }
  }, 1000);
}

function manejarFallo(texto) {
  juegoActivo = false;
  clearInterval(temporizador);
  vidas--;
  vidasTexto.textContent = vidas;
  if (vidas <= 0) {
    mensaje.textContent = "¡Has perdido el nivel!";
  } else {
    mensaje.textContent = `${texto} Te quedan ${vidas} vidas.`;
  }
}

// AUXILIARES
function iniciarTemporizador() {
  clearInterval(temporizador);
  temporizador = setInterval(() => {
    if (!juegoActivo) return;
    tiempo--;
    tiempoTexto.textContent = tiempo;
    if (tiempo <= 0) {
      clearInterval(temporizador);
      juegoActivo = false;
      vidas = 0;
      vidasTexto.textContent = vidas;
      mensaje.textContent = "¡Perdiste! Se acabó tiempo";
    }
  }, 1000);
}

function reiniciarJuego() {
  clearInterval(temporizador);
  mostrarPantalla("pantalla-bienvenida");
  contenedorImagenes.innerHTML = "";
  mensaje.textContent = "";
  tituloNivel.textContent = "Nivel 1";
}

