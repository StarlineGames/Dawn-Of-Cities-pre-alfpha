// ============================================================
// simulacion.js - LAS REGLAS DEL JUEGO
// Producción, economía, turnos, costos, construir/demoler.
// Incluye sonidos integrados.
// ============================================================

function esCamino(x, y) {
  if (x < 0 || x >= COLUMNAS || y < 0 || y >= FILAS) return false;
  return mapa[y][x] === "camino";
}

function tieneCamino(x, y) {
  return esCamino(x, y - 1) || esCamino(x, y + 1) ||
         esCamino(x - 1, y) || esCamino(x + 1, y);
}

function recalcularConexiones() {
  const cola = [];
  for (let y = 0; y < FILAS; y++) {
    for (let x = 0; x < COLUMNAS; x++) {
      conexion[y][x] = false;
      const id = mapa[y][x];
      if (!id || id === "camino" || obras[y][x] !== null) continue;
      if (tieneCamino(x, y)) {
        conexion[y][x] = true;
        if (id === "granja") cola.push([x, y]);
      }
    }
  }
  while (cola.length > 0) {
    const [x, y] = cola.pop();
    const vecinos = [[x, y - 1], [x, y + 1], [x - 1, y], [x + 1, y]];
    for (const [vx, vy] of vecinos) {
      if (vx < 0 || vx >= COLUMNAS || vy < 0 || vy >= FILAS) continue;
      if (mapa[vy][vx] === "granja" && obras[vy][vx] === null && !conexion[vy][vx]) {
        conexion[vy][vx] = true;
        cola.push([vx, vy]);
      }
    }
  }
}

function contar() {
  recalcularConexiones();
  const r = { todos: {}, activos: {}, madera: 0, piedra: 0, enObra: 0 };
  for (const id in EDIFICIOS) { r.todos[id] = 0; r.activos[id] = 0; }
  for (let y = 0; y < FILAS; y++) {
    for (let x = 0; x < COLUMNAS; x++) {
      const id = mapa[y][x];
      if (!id) continue;
      if (obras[y][x] !== null) { r.enObra++; continue; }
      r.todos[id]++;
      if (id === "camino" || !conexion[y][x]) continue;
      r.activos[id]++;
      if (id === "aserradero") r.madera += contarZona(x, y, 1, "bosque") * MADERA_POR_ARBOL;
      if (id === "cantera") r.piedra += contarZona(x, y, 1, "montana") * PIEDRA_POR_ROCA;
    }
  }
  return r;
}

function poblacionPosible(c) {
  return c.activos.casa * HABITANTES_POR_CASA;
}

function factorFelicidad() {
  return Math.min(1, estado.felicidad / FELICIDAD_PLENA);
}

function felicidadObjetivo() {
  let o = FELICIDAD_BASE - (estado.impuesto - IMPUESTO_NEUTRO) * PENALIZACION_IMPUESTO;
  if (estado.dinero < 0) o -= PENALIZACION_DEUDA;
  return Math.max(0, Math.min(100, o));
}

function calcularEconomia(c) {
  const posible = poblacionPosible(c);
  const poblacion = Math.round(posible * factorFelicidad());
  const impuestos = Math.round(poblacion * VALOR_IMPONIBLE * estado.impuesto / 100);
  const granjas = c.activos.granja * INGRESO_GRANJA;
  const mercados = c.activos.mercado * INGRESO_MERCADO;
  let edificios = 0;
  for (const id in c.todos) if (id !== "camino") edificios += c.todos[id];
  const mantEdificios = edificios * MANTENIMIENTO_EDIFICIO;
  const mantCaminos = c.todos.camino * MANTENIMIENTO_CAMINO;
  const ingresos = impuestos + granjas + mercados;
  const gastos = mantEdificios + mantCaminos;
  return { posible, poblacion, impuestos, granjas, mercados,
           mantEdificios, mantCaminos, ingresos, gastos, balance: ingresos - gastos };
}

function turno() {
  const c = contar();
  const dif = felicidadObjetivo() - estado.felicidad;
  estado.felicidad += Math.max(-CAMBIO_FELICIDAD_MES, Math.min(CAMBIO_FELICIDAD_MES, dif));
  
  const eco = calcularEconomia(c);
  estado.poblacion = eco.poblacion;
  estado.dinero += eco.balance;
  estado.madera += c.madera;
  estado.piedra += c.piedra;
  
  for (let i = 0; i < c.activos.taller; i++) {
    if (estado.madera >= TALLER_USA.madera && estado.piedra >= TALLER_USA.piedra) {
      estado.madera -= TALLER_USA.madera;
      estado.piedra -= TALLER_USA.piedra;
      estado.herramientas += TALLER_PRODUCE;
    }
  }
  
  const terminadas = [];
  for (let y = 0; y < FILAS; y++) {
    for (let x = 0; x < COLUMNAS; x++) {
      if (obras[y][x] === null) continue;
      obras[y][x]--;
      if (obras[y][x] <= 0) {
        obras[y][x] = null;
        terminadas.push(EDIFICIOS[mapa[y][x]].nombre);
      }
    }
  }
  
  if (terminadas.length > 0) {
    estado.obrasTerminadasAnio += terminadas.length;
    recalcularConexiones();
    mostrarMensaje("🏗️ Obra terminada: " +
      (terminadas.length <= 2 ? terminadas.join(" y ") : terminadas.length + " edificios") + ".");
  }
  
  // Eventos aleatorios
  if (typeof intentarEvento === "function") {
    const evento = intentarEvento();
    if (evento) {
      mostrarMensaje(evento.texto);
      if (evento.tipo === "positivo") {
        if (typeof sonidoEventoPositivo === "function") sonidoEventoPositivo();
      } else {
        if (typeof sonidoEventoNegativo === "function") sonidoEventoNegativo();
      }
    }
  }
  
  // Comprobar misiones
  if (typeof comprobarMisiones === "function") {
    const misionesNuevas = comprobarMisiones();
    if (misionesNuevas.length > 0) {
      const nombres = misionesNuevas.map(function(m) { return m.titulo; }).join(", ");
      mostrarMensaje("🎯 ¡Misión completada: " + nombres + "!");
    }
  }
  
  // Sonido de mes
  if (typeof sonidoMes === "function") sonidoMes();
  
  estado.mes++;
  let reporte = null;
  if (estado.mes > 12) {
    estado.mes = 1;
    estado.anio++;
    reporte = {
      anio: estado.anio - 1,
      poblacion: estado.poblacion, poblacionAntes: estado.poblacionInicioAnio,
      dinero: estado.dinero, dineroAntes: estado.dineroInicioAnio,
      felicidad: Math.round(estado.felicidad), impuesto: estado.impuesto,
      balance: eco.balance,
      madera: estado.madera, piedra: estado.piedra, herramientas: estado.herramientas,
      edificios: c.todos,
      obrasTerminadas: estado.obrasTerminadasAnio,
      enObra: c.enObra - terminadas.length
    };
    estado.dineroInicioAnio = estado.dinero;
    estado.poblacionInicioAnio = estado.poblacion;
    estado.obrasTerminadasAnio = 0;
  }
  
  guardar(true);
  dibujar();
  if (reporte) mostrarPeriodico(reporte);
}

function sePuedeConstruir(id, x, y) {
  const e = EDIFICIOS[id];
  const t = terreno[y][x];
  if (e.solo) return t === e.solo;
  if (t === null) return true;
  return TERRENO_PERMITIDO[t].indexOf(id) !== -1;
}

function faltantes(e) {
  const falta = [];
  if (estado.dinero < e.costo) falta.push("dinero");
  for (const m in e.materiales) {
    if (estado[m] < e.materiales[m]) falta.push(MATERIALES[m].nombre);
  }
  return falta;
}

function textoCosto(e) {
  let t = "$" + e.costo;
  for (const m in e.materiales) t += " " + MATERIALES[m].emoji + e.materiales[m];
  if (e.tiempo > 0) t += " ⏱️" + e.tiempo;
  return t;
}

function accionEnCasilla(x, y) {
  if (x < 0 || x >= COLUMNAS || y < 0 || y >= FILAS) return;
  const celda = mapa[y][x];
  
  if (estado.seleccion === "demoler") {
    if (celda === null) return;
    const e = EDIFICIOS[celda];
    estado.dinero += Math.floor(e.costo * REEMBOLSO);
    for (const m in e.materiales) estado[m] += Math.floor(e.materiales[m] * REEMBOLSO);
    mapa[y][x] = null;
    obras[y][x] = null;
    recalcularConexiones();
    dibujar();
    if (typeof sonidoDemoler === "function") sonidoDemoler();
    return;
  }
  
  if (celda !== null) return;
  const id = estado.seleccion;
  const edificio = EDIFICIOS[id];
  
  if (!sePuedeConstruir(id, x, y)) {
    mostrarMensaje(edificio.solo
      ? "⚠️ " + edificio.nombre + " solo se construye sobre " + (edificio.solo === "bosque" ? "bosque 🌲" : "montaña ⛰️") + "."
      : "⚠️ No se puede construir eso en este terreno.");
    if (typeof sonidoError === "function") sonidoError();
    return;
  }
  
  const falta = faltantes(edificio);
  if (falta.length > 0) {
    mostrarMensaje("⚠️ Te falta: " + falta.join(", ") + ".");
    if (typeof sonidoError === "function") sonidoError();
    return;
  }
  
  estado.dinero -= edificio.costo;
  for (const m in edificio.materiales) estado[m] -= edificio.materiales[m];
  mapa[y][x] = id;
  
  if (edificio.tiempo > 0) {
    obras[y][x] = edificio.tiempo;
    mostrarMensaje("🚧 Obra iniciada: " + edificio.nombre + " (" + edificio.tiempo + " meses).");
  }
  
  recalcularConexiones();
  dibujar();
  if (typeof sonidoConstruir === "function") sonidoConstruir();
}