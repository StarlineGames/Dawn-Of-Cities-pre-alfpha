// ============================================================
// habitantes.js - HABITANTES QUE CAMINAN POR LOS CAMINOS
// ============================================================
const habitantes = [];
const MAX_HABITANTES_VISUALES = 50;  // límite para no ralentizar
const VELOCIDAD_HABITANTE = 0.02;    // casillas por frame (suavidad del movimiento)

// Crea un habitante en una casilla de camino aleatoria
function crearHabitante() {
  const caminos = [];
  for (let y = 0; y < FILAS; y++) {
    for (let x = 0; x < COLUMNAS; x++) {
      if (mapa[y][x] === "camino") {
        caminos.push({ x, y });
      }
    }
  }
  if (caminos.length === 0) return null;
  
  const inicio = caminos[Math.floor(Math.random() * caminos.length)];
  return {
    x: inicio.x,
    y: inicio.y,
    destinoX: inicio.x,
    destinoY: inicio.y,
    progreso: 1  // 1 = llegó al destino
  };
}

// Elige un destino aleatorio entre los caminos vecinos conectados
function elegirDestino(hab) {
  const vecinos = [
    { x: hab.x, y: hab.y - 1 },
    { x: hab.x, y: hab.y + 1 },
    { x: hab.x - 1, y: hab.y },
    { x: hab.x + 1, y: hab.y }
  ];
  
  const validos = vecinos.filter(v => 
    v.x >= 0 && v.x < COLUMNAS && 
    v.y >= 0 && v.y < FILAS &&
    mapa[v.y][v.x] === "camino");
  
  if (validos.length === 0) return;
  
  const dest = validos[Math.floor(Math.random() * validos.length)];
  hab.destinoX = dest.x;
  hab.destinoY = dest.y;
  hab.progreso = 0;
}

// Actualiza la posición de todos los habitantes
function actualizarHabitantes() {
  // Ajustar cantidad según población
  const objetivo = Math.min(MAX_HABITANTES_VISUALES, Math.floor(estado.poblacion / 2));
  
  while (habitantes.length < objetivo) {
    const h = crearHabitante();
    if (h) habitantes.push(h);
    else break;
  }
  
  while (habitantes.length > objetivo) {
    habitantes.pop();
  }
  
  // Mover cada habitante
  for (const h of habitantes) {
    if (h.progreso >= 1) {
      h.x = h.destinoX;
      h.y = h.destinoY;
      elegirDestino(h);
    } else {
      h.progreso += VELOCIDAD_HABITANTE;
      if (h.progreso > 1) h.progreso = 1;
    }
  }
}

// Dibuja todos los habitantes
function dibujarHabitantes() {
  ctx.font = "16px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  
  for (const h of habitantes) {
    // Interpolar posición para movimiento suave
    const drawX = h.x + (h.destinoX - h.x) * h.progreso;
    const drawY = h.y + (h.destinoY - h.y) * h.progreso;
    
    const pixelX = drawX * TAM + TAM / 2;
    const pixelY = drawY * TAM + TAM / 2;
    
    ctx.fillText("🚶", pixelX, pixelY);
  }
}