// ============================================================
// eventos.js - EVENTOS ALEATORIOS
// Cada mes puede pasar algo inesperado que afecta el juego.
// ============================================================
const EVENTOS = [
  // Eventos positivos
  {
    tipo: "positivo",
    probabilidad: 0.08,
    texto: "🌾 ¡Buena cosecha! Los granjeros celebran.",
    efecto: function() {
      estado.madera += 20;
      estado.piedra += 10;
    }
  },
  {
    tipo: "positivo",
    probabilidad: 0.06,
    texto: "🎉 ¡Festival popular! La felicidad sube.",
    efecto: function() {
      estado.felicidad = Math.min(100, estado.felicidad + 15);
    }
  },
  {
    tipo: "positivo",
    probabilidad: 0.05,
    texto: "💎 ¡Descubrimiento! Encontraron una veta de piedra.",
    efecto: function() {
      estado.piedra += 40;
    }
  },
  {
    tipo: "positivo",
    probabilidad: 0.07,
    texto: "🏆 ¡Año próspero! Los mercaderes traen riquezas.",
    efecto: function() {
      estado.dinero += 100;
    }
  },
  {
    tipo: "positivo",
    probabilidad: 0.04,
    texto: "📚 ¡Avance tecnológico! Los talleres producen más.",
    efecto: function() {
      estado.herramientas += 15;
    }
  },
  
  // Eventos negativos
  {
    tipo: "negativo",
    probabilidad: 0.06,
    texto: "🏴‍☠️ ¡Bandidos! Robaron parte del tesoro.",
    efecto: function() {
      estado.dinero = Math.max(0, estado.dinero - 80);
    }
  },
  {
    tipo: "negativo",
    probabilidad: 0.05,
    texto: "🌪️ ¡Tormenta! Algunos edificios sufrieron daños.",
    efecto: function() {
      estado.dinero = Math.max(0, estado.dinero - 50);
      estado.felicidad = Math.max(0, estado.felicidad - 10);
    }
  },
  {
    tipo: "negativo",
    probabilidad: 0.04,
    texto: "🦠 ¡Plaga! Los granjeros están enfermos.",
    efecto: function() {
      estado.madera = Math.max(0, estado.madera - 15);
      estado.felicidad = Math.max(0, estado.felicidad - 8);
    }
  },
  {
    tipo: "negativo",
    probabilidad: 0.05,
    texto: "🔥 ¡Incendio! Se perdieron recursos.",
    efecto: function() {
      estado.madera = Math.max(0, estado.madera - 25);
      estado.piedra = Math.max(0, estado.piedra - 10);
    }
  },
  {
    tipo: "negativo",
    probabilidad: 0.03,
    texto: "😡 ¡Protestas! Los vecinos exigen menos impuestos.",
    efecto: function() {
      estado.felicidad = Math.max(0, estado.felicidad - 12);
    }
  }
];

// Intenta disparar un evento aleatorio cada mes
function intentarEvento() {
  // 25% de probabilidad de que ocurra algún evento este mes
  if (Math.random() > 0.25) return null;
  
  // Elegir un evento según su probabilidad
  const total = EVENTOS.reduce((sum, e) => sum + e.probabilidad, 0);
  let r = Math.random() * total;
  
  for (const evento of EVENTOS) {
    r -= evento.probabilidad;
    if (r <= 0) {
      evento.efecto();
      return evento;
    }
  }
  
  return null;
}