
var $ = function(i) {
  return document.getElementById(i);
};

var g = $("g");
var dl = $("dl");
var seen = {};
var diaAbierto = 0;

try {
  seen = JSON.parse(localStorage.getItem("adv-seen") || "{}");
} catch(e) {}

// Días disponibles según la fecha
function mx() {
  var n = new Date();
  var m = n.getMonth();

  if (m === 11) return n.getDate();

  return m < 2 ? 24 : 0;
}

// Obtener fotografía
function foto(r) {
  return (window.FOTOS && FOTOS[r]) || r;
}

// Normalizar respuestas
function normalizar(t) {
  return t.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[¡!¿?.,]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

// Crear calendario
function render() {
  g.innerHTML = "";

  var m = mx();

  for (var d = 1; d <= 24; d++) {
    (function(d) {
      var b = document.createElement("button");

      b.className = "d" +
        (d > m ? " lock" : "") +
        (seen[d] ? " done" : "");

      b.textContent = d;

      b.setAttribute(
        "aria-label",
        "Día " + d +
        (d > m ? ", se abre el " + d + " de diciembre" : "")
      );

      b.onclick = function() {
        if (d <= mx() && DIAS[d]) {
          show(d);
        }
      };

      g.appendChild(b);

    })(d);
  }
}

// Mostrar contenido del día
function show(d) {
  var x = DIAS[d];

  diaAbierto = d;

  $("dd").textContent = "Día " + d + " de 24";
  $("dt").textContent = x.titulo;
  $("dp").textContent = (x.texto || "").trim();

  var a = $("da");
  var r = $("rv");
  var juego = $("juego");

  // Identificar adivinanzas
  var esAdivinanza = d === 8 || d === 15;

  a.hidden = true;
  a.textContent = esAdivinanza ? "" : (x.respuesta || "");

  r.hidden = esAdivinanza || !x.respuesta;

  juego.hidden = !esAdivinanza;

  if (esAdivinanza) {
    $("respuestaUsuario").value = "";
    $("mensajeRespuesta").textContent = "";

    $("respuestaUsuario").disabled = false;
    $("comprobar").disabled = false;
  }

  // Fotografía
  var im = $("di");
  var ar = $("ar");
  var k = x.dibujo;

  if (x.foto) {
    im.src = foto(x.foto);
    im.hidden = false;
  } else {
    im.hidden = true;
    im.removeAttribute("src");
  }

  // Dibujo
  ar.hidden = true;
  ar.innerHTML = "";

  if (!x.foto && k) {
    ar.innerHTML = k.indexOf(".") > 0
      ? '<img src="' + k + '" alt="" style="width:100%;height:100%;object-fit:cover">'
      : '<svg viewBox="0 0 120 80" aria-hidden="true">' +
        (DIBUJOS[k] || "") +
        '</svg>';

    ar.hidden = false;
  }

  // Música
  var mu = $("mu");
  var au = $("au");
  var mm = x.musica;

  au.pause();
  au.hidden = true;
  mu.hidden = !mm;

  if (mm) {
    $("mn").textContent = mm[0];

    var l = $("ml");
    var u = mm[1] || "";

    l.onclick = null;

    if (/\.(mp3|m4a|ogg|wav)$/i.test(u)) {
      au.src = u;
      au.hidden = false;

      l.hidden = false;
      l.removeAttribute("href");

      l.onclick = function(e) {
        e.preventDefault();

        if (au.paused) {
          au.play().catch(function() {});
        } else {
          au.pause();
        }
      };

    } else {
      l.hidden = false;

      l.href = u ||
        "https://www.youtube.com/results?search_query=" +
        encodeURIComponent(mm[0]);
    }
  }

  // Guardar día visitado
  seen[d] = 1;

  try {
    localStorage.setItem("adv-seen", JSON.stringify(seen));
  } catch(e) {}

  dl.showModal();
  dl.scrollTop = 0;

  render();
}

// Comprobar adivinanzas
$("comprobar").onclick = function() {
  var usuario = normalizar($("respuestaUsuario").value);

  var correcta = "";

  if (diaAbierto === 8) {
    correcta = "manzana";
  }

  if (diaAbierto === 15) {
    correcta = "una cena";
  }

  if (usuario === "") {
    $("mensajeRespuesta").textContent =
      "Primero escribe tu respuesta, amor. ❤️";
    return;
  }

  var acertado = usuario === correcta;

  // Respuestas alternativas aceptadas
  if (diaAbierto === 8 && usuario === "una manzana") {
    acertado = true;
  }

  if (diaAbierto === 15 && usuario === "cena") {
    acertado = true;
  }

  if (acertado) {
    var x = DIAS[diaAbierto];

    var mensaje = x.mensajeCorrecto;

    if (!mensaje && diaAbierto === 8) {
      mensaje = "¡Una manzana! 🍎";
    }

    if (!mensaje && diaAbierto === 15) {
      mensaje = "¡Ganaste una cena conmigo! ❤️";
    }

    $("da").textContent = mensaje;
    $("da").hidden = false;

    $("mensajeRespuesta").textContent =
      "¡Respuesta correcta! ❤️";

    $("respuestaUsuario").disabled = true;
    $("comprobar").disabled = true;

  } else {
    $("mensajeRespuesta").textContent =
      "¡Esa no es! Inténtalo otra vez, amorcito. ❤️";
  }
};

// Permitir responder con Enter
$("respuestaUsuario").addEventListener("keydown", function(e) {
  if (e.key === "Enter") {
    $("comprobar").click();
  }
});

// Mostrar respuestas normales
$("rv").onclick = function() {
  $("da").hidden = false;
  this.hidden = true;
};

// Cerrar ventana
$("cl").onclick = function() {
  dl.close();
};

// Detener música al cerrar
dl.addEventListener("close", function() {
  $("au").pause();
});

// Cerrar al pulsar fuera del contenido
dl.addEventListener("click", function(e) {
  if (e.target === dl) {
    dl.close();
  }
});

// Iniciar calendario
render();
