// ============================================================
// misiones.js - SISTEMA DE MISIONES
// Objetivos que el jugador puede cumplir para ganar recompensas.
// ============================================================
const MISIONES = [
  {
    id: "primer_camino",
    titulo: "Primer paso",
    descripcion: "Construye tu primer camino",
    recompensa: { dinero: 50 },
    comprobar: function() {
      for (let y = 0; y < FILAS; y++) {
        for (let x = 0; x < COLUMNAS; x++) {
          if (mapa[y][x] === "camino") return true;
        }
      }
      return false;
    }
  },
  {
    id: "cinco_casas",
    titulo: "Aldea creciente",
    descripcion: "Construye 5 casas",
    recompensa: { dinero: 200, felicidad: 10 },
    comprobar: function() {
      let count = 0;
      for (let y = 0; y < FILAS; y++) {
        for (let x = 0; x < COLUMNAS; x++) {
          if (mapa[y][x] === "casa" && obras[y][x] === null) count++;
        }
      }
      return count >= 5;
    }
  },
  {
    id: "poblacion_20",
    titulo: "Comunidad",
    descripcion: "Alcanza 20 habitantes",
    recompensa: { dinero: 300 },
    comprobar: function() {
      return estado.poblacion >= 20;
    }
  },
  {
    id: "primer_mercado",
    titulo: "Comerciante",
    descripcion: "Construye un mercado",
    recompensa: { dinero: 150, herramientas: 10 },
    comprobar: function() {
      for (let y = 0; y < FILAS; y++) {
        for (let x = 0; x < COLUMNAS; x++) {
          if (mapa[y][x] === "mercado" && obras[y][x] === null) return true;
        }
      }
      return false;
    }
  },
  {
    id: "rico",
    titulo: "Afortunado",
    descripcion: "Ten $1000 en reservas",
    recompensa: { felicidad: 20 },
    comprobar: function() {
      return estado.dinero >= 1000;
    }
  },
  {
    id: "diez_caminos",
    titulo: "Red de caminos",
    descripcion: "Construye 10 tramos de camino",
    recompensa: { dinero: 100, herramientas: 5 },
    comprobar: function() {
      let count = 0;
      for (let y = 0; y < FILAS; y++) {
        for (let x = 0; x < COLUMNAS; x++) {
          if (mapa[y][x] === "camino") count++;
        }
      }
      return count >= 10;
    }
  }
];

// Estado de las misiones
const misionesCompletadas = {};
const misionesActivas = [];

// Inicializa las misiones al empezar una partida
function inicializarMisiones() {
  misionesActivas.length = 0;
  for (const m of MISIONES) {
    if (!misionesCompletadas[m.id]) {
      misionesActivas.push(m);
    }
  }
}

// Comprueba si se han completado misiones
function comprobarMisiones() {
  const completadas = [];
  
  for (let i = misionesActivas.length - 1; i >= 0; i--) {
    const m = misionesActivas[i];
    if (m.comprobar()) {
      completadas.push(m);
      misionesActivas.splice(i, 1);
      misionesCompletadas[m.id] = true;
      
      // Dar recompensa
      if (m.recompensa.dinero) estado.dinero += m.recompensa.dinero;
      if (m.recompensa.madera) estado.madera += m.recompensa.madera;
      if (m.recompensa.piedra) estado.piedra += m.recompensa.piedra;
      if (m.recompensa.herramientas) estado.herramientas += m.recompensa.herramientas;
      if (m.recompensa.felicidad) estado.felicidad = Math.min(100, estado.felicidad + m.recompensa.felicidad);
    }
  }
  
  return completadas;
}

// Muestra el panel de misiones
function mostrarMisiones() {
  let html = '<h3>🎯 Misiones activas</h3>';
  
  if (misionesActivas.length === 0) {
    html += '<p class="pista">¡Has completado todas las misiones disponibles!</p>';
  } else {
    html += '<ul class="lista-misiones">';
    for (const m of misionesActivas) {
      html += '<li><b>' + m.titulo + '</b><br>';
      html += '<small>' + m.descripcion + '</small><br>';
      html += '<small class="recompensa">Recompensa: ';
      if (m.recompensa.dinero) html += '💰' + m.recompensa.dinero + ' ';
      if (m.recompensa.madera) html += '🪵' + m.recompensa.madera + ' ';
      if (m.recompensa.piedra) html += '🪨' + m.recompensa.piedra + ' ';
      if (m.recompensa.herramientas) html += '🔧' + m.recompensa.herramientas + ' ';
      if (m.recompensa.felicidad) html += '😊+' + m.recompensa.felicidad + ' ';
      html += '</small></li>';
    }
    html += '</ul>';
  }
  
  const totalCompletadas = Object.keys(misionesCompletadas).length;
  if (totalCompletadas > 0) {
    html += '<h3>✅ Completadas (' + totalCompletadas + ')</h3>';
  }
  
  document.getElementById("misiones-contenido").innerHTML = html;
  abrirCapa("panel-misiones");
}