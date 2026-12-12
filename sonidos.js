// ============================================================
// sonidos.js - SONIDOS DEL JUEGO
// Genera sonidos sintéticos usando Web Audio API.
// No necesita archivos externos: todo se crea con código.
// ============================================================

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function reproducirSonido(frecuencia, duracion, tipo, volumen) {
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  const oscilador = audioCtx.createOscillator();
  const ganancia = audioCtx.createGain();
  oscilador.type = tipo || "sine";
  oscilador.frequency.value = frecuencia;
  ganancia.gain.value = volumen || 0.3;
  oscilador.connect(ganancia);
  ganancia.connect(audioCtx.destination);
  oscilador.start();
  oscilador.stop(audioCtx.currentTime + duracion);
}

function sonidoConstruir() {
  reproducirSonido(440, 0.1, "sine", 0.2);
  setTimeout(function() { reproducirSonido(554, 0.1, "sine", 0.2); }, 100);
}

function sonidoDemoler() {
  reproducirSonido(220, 0.15, "sawtooth", 0.15);
  setTimeout(function() { reproducirSonido(165, 0.2, "sawtooth", 0.15); }, 100);
}

function sonidoMes() {
  reproducirSonido(330, 0.08, "triangle", 0.15);
}

function sonidoError() {
  reproducirSonido(200, 0.1, "square", 0.1);
  setTimeout(function() { reproducirSonido(180, 0.15, "square", 0.1); }, 100);
}

function sonidoEventoPositivo() {
  reproducirSonido(523, 0.1, "sine", 0.2);
  setTimeout(function() { reproducirSonido(659, 0.1, "sine", 0.2); }, 100);
  setTimeout(function() { reproducirSonido(784, 0.15, "sine", 0.2); }, 200);
}

function sonidoEventoNegativo() {
  reproducirSonido(300, 0.15, "sawtooth", 0.15);
  setTimeout(function() { reproducirSonido(250, 0.2, "sawtooth", 0.15); }, 150);
}