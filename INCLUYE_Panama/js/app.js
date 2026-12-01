// ===== CONFIGURACIÓN: escribe aquí tu correo para recibir sugerencias =====
const CORREO_CONTACTO = "gabysama.pa09@gmail.com";

// ===== RECURSOS: agrega, edita o elimina aquí =====
const resources = [
 {id:1,title:"Planificar para la diversidad",category:"Docencia",format:"Guía",description:"Puntos de partida para identificar barreras y anticipar distintas formas de participación.",detail:"Antes de diseñar una actividad, define el aprendizaje esperado. Revisa qué conocimientos previos se requieren, qué instrucciones pueden resultar confusas y qué alternativas de participación pueden ofrecerse. La planificación flexible no significa reducir el objetivo: significa revisar los caminos para alcanzarlo."},
 {id:2,title:"Comunicación clara con las familias",category:"Familia",format:"Lista",description:"Una lista práctica para organizar reuniones, acuerdos y seguimiento.",detail:"Usa lenguaje directo, explica términos técnicos, comparte información por más de un canal cuando sea posible y confirma que los acuerdos se comprendieron. Registra únicamente la información necesaria y protege la privacidad del estudiante."},
 {id:3,title:"Revisar la accesibilidad de un material",category:"Accesibilidad",format:"Lista",description:"Criterios iniciales para revisar documentos, imágenes, audio y presentaciones.",detail:"Comprueba contraste, tamaño de letra, estructura de encabezados, texto alternativo en imágenes, subtítulos en videos y transcripciones para audios. No dependas únicamente del color para transmitir información."},
 {id:4,title:"Diseñar instrucciones paso a paso",category:"Docencia",format:"Guía",description:"Cómo dividir una tarea en etapas comprensibles y verificables.",detail:"Presenta primero el propósito. Divide el procedimiento en pasos numerados, utiliza verbos concretos, muestra un ejemplo y permite consultar las instrucciones durante la actividad. Comprueba la comprensión sin exponer al estudiante."},
 {id:5,title:"Acompañar desde casa",category:"Familia",format:"Lectura",description:"Ideas para establecer rutinas de estudio y comunicación con el centro educativo.",detail:"Acuerda horarios realistas, prepara un espacio con los apoyos disponibles y reconoce avances concretos. Si una estrategia no funciona, conversa con el equipo educativo para ajustar el apoyo en lugar de atribuir la dificultad a falta de interés."},
 {id:6,title:"Organizar apoyos en el aula",category:"Planificación",format:"Guía",description:"Una estructura para coordinar recursos, tiempos y responsabilidades.",detail:"Identifica la barrera observada, acuerda el apoyo, define quién lo implementa y establece cuándo se revisará. Evita que el apoyo dependa de una sola persona y documenta los ajustes que resulten útiles."},
 {id:7,title:"Contenido digital comprensible",category:"Accesibilidad",format:"Lectura",description:"Principios para presentar información web de forma clara y navegable.",detail:"Utiliza títulos descriptivos, párrafos breves, enlaces cuyo propósito sea claro, controles con etiquetas y orden lógico de lectura. Asegura que todas las funciones esenciales puedan utilizarse con teclado."},
 {id:8,title:"Observar la participación",category:"Planificación",format:"Lista",description:"Preguntas para revisar si una actividad permite participar de distintas maneras.",detail:"Observa quién puede acceder a la consigna, qué materiales se utilizan, qué formas de respuesta se aceptan y en qué momento aparecen obstáculos. Registra hechos observables y conversa con las personas involucradas antes de decidir cambios."},
 {id:9,title:"Preparar una reunión de seguimiento",category:"Familia",format:"Guía",description:"Temas para conversar sobre avances, barreras y próximos acuerdos.",detail:"Lleva ejemplos concretos, escucha las prioridades de la familia, identifica fortalezas y acuerda acciones específicas. Establece una fecha de revisión y evita compartir información personal por canales no autorizados."}
];
// ===== Utilidades =====
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
// El almacenamiento puede estar bloqueado (modo privado), por eso va protegido.
const store = {
  get(k, def) { try { return JSON.parse(localStorage.getItem("incluye." + k)) ?? def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem("incluye." + k, JSON.stringify(v)); } catch {} }
};
const normalize = t => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
let toastTimer;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 3000); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast("Copiado"); } catch { toast("No se pudo copiar. Selecciona el texto manualmente."); } }
function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/plain;charset=utf-8" }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ===== Biblioteca, búsqueda y guardados =====
const grid = $("#resourceGrid"), search = $("#searchInput"), category = $("#categoryFilter"), format = $("#formatFilter"), dialog = $("#resourceDialog"), favFilter = $("#favFilter");
const savedFavs = store.get("favs", []);
let favs = new Set(Array.isArray(savedFavs) ? savedFavs : []), onlyFavs = false;

function renderResources() {
  const words = normalize(search.value.trim()).split(/\s+/);
  const list = resources.filter(r =>
    (category.value === "Todas" || r.category === category.value) &&
    (format.value === "Todos" || r.format === format.value) &&
    (!onlyFavs || favs.has(r.id)) &&
    words.every(w => normalize(`${r.title} ${r.category} ${r.description} ${r.detail}`).includes(w))
  ).sort((a, b) => a.category.localeCompare(b.category, "es") || a.title.localeCompare(b.title, "es"));
  $("#resultCount").textContent = `Mostrando ${list.length} de ${resources.length} recursos`;
  $("#favCount").textContent = favs.size;
  grid.innerHTML = list.length ? "" : `<div class="empty-state"><strong>No se encontraron recursos.</strong><br>${onlyFavs ? "Guarda recursos con la estrella ☆." : "Prueba otra palabra o limpia los filtros."}</div>`;
  list.forEach(r => {
    const card = document.createElement("article");
    card.className = "resource-card";
    const on = favs.has(r.id);
    card.innerHTML = `<div class="resource-meta"><span>${r.category} · ${r.format}</span><button type="button" class="fav" data-fav="${r.id}" aria-pressed="${on}" aria-label="Guardar ${r.title}">${on ? "★" : "☆"}</button></div><h3>${r.title}</h3><p>${r.description}</p><button type="button" class="open" data-open="${r.id}" aria-label="Consultar ${r.title}">Consultar recurso ↗</button>`;
    grid.appendChild(card);
  });
}
function showResource(r) {
  const text = `${r.title}\n${r.category} · ${r.format}\n\n${r.detail}`;
  dialog.innerHTML = `<button class="modal-close" type="button" aria-label="Cerrar">×</button><p class="eyebrow">${r.category} · ${r.format}</p><h2 id="modalTitle">${r.title}</h2><ul>${r.detail.split(/(?<=\.)\s+/).map(s => `<li>${s}</li>`).join("")}</ul><div class="tool-actions"><button class="btn btn-primary" type="button" data-act="download">Descargar</button><button class="clear-btn" type="button" data-act="copy">Copiar texto</button></div>`;
  dialog.querySelector(".modal-close").onclick = () => dialog.close();
  dialog.querySelector('[data-act="download"]').onclick = () => download(`recurso-${r.id}.txt`, text);
  dialog.querySelector('[data-act="copy"]').onclick = () => copy(text);
  dialog.showModal();
}
grid.addEventListener("click", e => {
  const fav = e.target.closest("[data-fav]"), open = e.target.closest("[data-open]");
  if (fav) {
    const id = Number(fav.dataset.fav);
    favs.has(id) ? favs.delete(id) : favs.add(id);
    store.set("favs", [...favs]); renderResources();
    (grid.querySelector(`[data-fav="${id}"]`) || favFilter).focus();
  }
  if (open) showResource(resources.find(r => r.id === Number(open.dataset.open)));
});
dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
[search, category, format].forEach(el => el.addEventListener("input", renderResources));
favFilter.addEventListener("click", () => { onlyFavs = !onlyFavs; favFilter.setAttribute("aria-pressed", onlyFavs); renderResources(); });
$("#clearFilters").addEventListener("click", () => { search.value = ""; category.value = "Todas"; format.value = "Todos"; onlyFavs = false; favFilter.setAttribute("aria-pressed", false); renderResources(); search.focus(); });

// ===== Pestañas =====
const tabs = $$('[role="tab"]');
function selectTab(tab) {
  tabs.forEach(t => { const on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls")).hidden = !on; });
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => selectTab(t));
  t.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; selectTab(n); n.focus(); } });
});

// ===== Lista de verificación =====
const checks = [
 ["El texto contrasta bien con el fondo", "Usa texto oscuro sobre fondo claro (o al revés)."],
 ["La letra es legible y se puede ampliar", "Elige una letra clara y evita bloques en mayúsculas."],
 ["Tiene títulos y orden claro", "Usa estilos de encabezado y párrafos cortos."],
 ["Las imágenes tienen descripción", "Agrega texto alternativo a cada imagen informativa."],
 ["Los videos tienen subtítulos", "Añade subtítulos revisados. Si no hay video, márcalo como cumplido."],
 ["Los audios tienen transcripción", "Entrega el texto escrito. Si no hay audio, márcalo como cumplido."],
 ["No depende solo del color", "Acompaña el color con palabras, símbolos o patrones."],
 ["Las instrucciones son claras", "Divide en pasos numerados y muestra un ejemplo."]
];
const savedChecks = store.get("checks", []);
let done = new Set(Array.isArray(savedChecks) ? savedChecks : []);
$("#checkList").innerHTML = checks.map((c, i) => `<label><input type="checkbox" value="${i}" ${done.has(i) ? "checked" : ""}> ${c[0]}</label>`).join("");
function updateChecks() {
  const pct = Math.round(done.size / checks.length * 100);
  $("#checkBar").style.width = pct + "%";
  $("#checkScore").textContent = `${done.size} de ${checks.length} criterios cumplidos (${pct}%)`;
  const missing = checks.filter((_, i) => !done.has(i));
  $("#checkAdvice").innerHTML = missing.length ? `<strong>Por mejorar:</strong><ul>${missing.map(c => `<li>${c[1]}</li>`).join("")}</ul>` : "<strong>Cumples todos los criterios iniciales. Pide a quienes usarán el material que lo prueben.</strong>";
}
$("#checkList").addEventListener("change", e => { const i = Number(e.target.value); e.target.checked ? done.add(i) : done.delete(i); store.set("checks", [...done]); updateChecks(); });
$("#checkReset").addEventListener("click", () => { done.clear(); store.set("checks", []); $$("#checkList input").forEach(x => x.checked = false); updateChecks(); });
$("#checkDownload").addEventListener("click", () => download("informe-accesibilidad.txt", "REVISIÓN DE ACCESIBILIDAD\n\n" + checks.map((c, i) => `[${done.has(i) ? "x" : " "}] ${c[0]}${done.has(i) ? "" : "\n    Sugerencia: " + c[1]}`).join("\n")));

// ===== Plan de apoyos =====
const barriers = [
 ["Dificultad para leer el material", "Ofrecer lectura en voz alta, letra ampliada o versión en lectura fácil."],
 ["Dificultad para escuchar las instrucciones", "Entregar instrucciones escritas y visuales; hablar de frente y reducir el ruido."],
 ["Dificultad para ver la pizarra o imágenes", "Describir lo visual, ampliar materiales y revisar la ubicación en el aula."],
 ["Dificultad para mantener la atención", "Dividir la tarea en pasos cortos, con pausas y metas visibles."],
 ["Dificultad para desplazarse o manipular objetos", "Reorganizar el espacio y ofrecer materiales o formas de respuesta alternativas."],
 ["Dificultad para expresar lo aprendido", "Permitir responder de forma oral, escrita, gráfica o con apoyos de comunicación."]
];
$("#barrierList").innerHTML = barriers.map((b, i) => `<label><input type="checkbox" name="barrier" value="${i}"> ${b[0]}</label>`).join("");
$("#planForm").addEventListener("submit", e => {
  e.preventDefault();
  const chosen = $$('[name="barrier"]:checked').map(x => barriers[x.value]);
  const activity = $("#planActivity").value.trim(), goal = $("#planGoal").value.trim();
  if (!activity || !goal || !chosen.length) { $("#planError").textContent = "Completa la actividad, el aprendizaje y marca al menos una barrera."; return; }
  $("#planError").textContent = "";
  const date = $("#planDate").value.split("-").reverse().join("/") || "por definir";
  $("#planText").textContent = `PLAN DE APOYOS\n\nActividad: ${activity}\nAprendizaje esperado: ${goal}\n\n` + chosen.map((b, i) => `${i + 1}. Barrera: ${b[0]}\n   Apoyo sugerido: ${b[1]}\n   Responsable: ______________`).join("\n\n") + `\n\nFecha de revisión: ${date}\n\nSugerencias generales: ajustarlas con el estudiante, su familia y el equipo de apoyo.`;
  $("#planResult").hidden = false; $("#planText").focus();
});
$("#planDownload").addEventListener("click", () => download("plan-de-apoyos.txt", $("#planText").textContent));
$("#planCopy").addEventListener("click", () => copy($("#planText").textContent));
$("#planPrint").addEventListener("click", () => { document.body.classList.add("print-plan"); window.print(); });
window.addEventListener("afterprint", () => document.body.classList.remove("print-plan"));

// ===== Cuestionario: [pregunta, opciones, índice correcto, explicación] =====
const quiz = [
 ["¿Qué busca la planificación flexible?", ["Reducir el objetivo", "Ofrecer distintos caminos hacia el aprendizaje", "Separar estudiantes"], 1, "El objetivo se mantiene; cambian las formas de llegar."],
 ["¿Qué necesita un video para ser más accesible?", ["Subtítulos", "Música más alta", "Colores intensos"], 0, "Los subtítulos dan otra vía de acceso al contenido."],
 ["Un gráfico distingue datos solo con rojo y verde. ¿Qué conviene hacer?", ["Dejarlo igual", "Usar tonos más brillantes", "Agregar etiquetas o patrones"], 2, "La información no debe depender solo del color."],
 ["Al comunicar avances a una familia, lo mejor es:", ["Usar muchos tecnicismos", "Hablar claro y confirmar acuerdos", "Compartirlo en un grupo público"], 1, "La claridad y la privacidad son esenciales."]
];
let q = 0, points = 0;
function renderQuiz() {
  const box = $("#quizBox");
  if (q === quiz.length) {
    box.innerHTML = `<h3 tabindex="-1">Resultado: ${points} de ${quiz.length}</h3><p>${points === quiz.length ? "¡Excelente trabajo!" : "Revisa la biblioteca de recursos y vuelve a intentarlo."}</p><button class="btn btn-primary" type="button">Repetir</button>`;
    box.querySelector("button").onclick = () => { q = 0; points = 0; renderQuiz(); };
    return;
  }
  const [text, opts, ok, why] = quiz[q];
  box.innerHTML = `<p class="eyebrow">PREGUNTA ${q + 1} DE ${quiz.length}</p><h3 tabindex="-1">${text}</h3><div class="options">${opts.map((o, i) => `<button type="button" data-i="${i}">${o}</button>`).join("")}</div><p class="advice"></p>`;
  const buttons = [...box.querySelectorAll("[data-i]")];
  buttons.forEach((b, i) => b.onclick = () => {
    if (i === ok) points++;
    buttons.forEach((x, n) => { x.disabled = true; if (n === ok) { x.classList.add("right"); x.textContent += " ✓"; } });
    if (i !== ok) { b.classList.add("wrong"); b.textContent += " ✗"; }
    box.querySelector(".advice").textContent = `${i === ok ? "Correcto." : "No es correcto."} ${why}`;
    const next = document.createElement("button"); next.type = "button"; next.className = "btn btn-primary"; next.textContent = "Continuar";
    next.onclick = () => { q++; renderQuiz(); box.querySelector("h3").focus(); };
    box.appendChild(next); next.focus();
  });
}

// ===== Menú =====
const menuToggle = $("#menuToggle"), navLinks = $("#navLinks");
const setMenu = open => { navLinks.classList.toggle("open", open); menuToggle.setAttribute("aria-expanded", open); };
menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));

// ===== Accesibilidad (se recuerda entre visitas) =====
const prefs = { size: 16, contrast: false, spacing: false, ...store.get("prefs", {}) };
function applyPrefs() {
  document.documentElement.style.setProperty("--base", prefs.size + "px");
  document.body.classList.toggle("high-contrast", prefs.contrast);
  document.body.classList.toggle("spaced", prefs.spacing);
  $("#contrastToggle").setAttribute("aria-pressed", prefs.contrast);
  $("#spacingToggle").setAttribute("aria-pressed", prefs.spacing);
  store.set("prefs", prefs);
}
$("#accessToggle").addEventListener("click", e => { const p = $("#accessPanel"); p.hidden = !p.hidden; e.currentTarget.setAttribute("aria-expanded", !p.hidden); setMenu(false); });
$("#increaseText").addEventListener("click", () => { prefs.size = Math.min(21, prefs.size + 1); applyPrefs(); });
$("#decreaseText").addEventListener("click", () => { prefs.size = Math.max(14, prefs.size - 1); applyPrefs(); });
$("#contrastToggle").addEventListener("click", () => { prefs.contrast = !prefs.contrast; applyPrefs(); });
$("#spacingToggle").addEventListener("click", () => { prefs.spacing = !prefs.spacing; applyPrefs(); });
const readBtn = $("#readPage");
function stopReading() { window.speechSynthesis?.cancel(); readBtn.setAttribute("aria-pressed", false); readBtn.textContent = "Leer en voz alta"; }
readBtn.addEventListener("click", () => {
  if (!window.speechSynthesis) return toast("Tu navegador no permite lectura en voz alta.");
  if (readBtn.getAttribute("aria-pressed") === "true") return stopReading();
  stopReading();
  // Lee el texto seleccionado o, si no hay, los textos principales.
  const parts = String(getSelection()).trim() ? [String(getSelection())] : $$("main h1, main h2, .hero-lead, .orientation-list h3, .orientation-list p").map(x => x.innerText);
  parts.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = "es-PA"; if (i === parts.length - 1) u.onend = stopReading; speechSynthesis.speak(u); });
  readBtn.setAttribute("aria-pressed", true); readBtn.textContent = "Detener lectura";
});
$("#resetAccess").addEventListener("click", () => { Object.assign(prefs, { size: 16, contrast: false, spacing: false }); applyPrefs(); stopReading(); });
window.addEventListener("pagehide", stopReading);

// ===== Multimedia: reproducir, pausar y reiniciar =====
$$(".player").forEach(box => {
  const m = box.querySelector("[data-media]"), buttons = box.querySelectorAll("button");
  const [play, pause, restart] = buttons;
  const update = () => { play.disabled = !m.paused; pause.disabled = m.paused; };
  const start = () => m.play().catch(() => toast("No se pudo reproducir el archivo."));
  play.addEventListener("click", start);
  pause.addEventListener("click", () => m.pause());
  restart.addEventListener("click", () => { m.currentTime = 0; start(); });
  // Solo suena un reproductor a la vez.
  m.addEventListener("play", () => { $$("[data-media]").forEach(o => { if (o !== m) o.pause(); }); stopReading(); update(); });
  m.addEventListener("pause", update);
  const missing = () => { m.hidden = true; buttons.forEach(x => x.disabled = true); box.querySelector(".media-missing").hidden = false; };
  m.addEventListener("error", missing);
  update();
  if (m.error || m.networkState === 3) missing();
});

// ===== Sugerencias: envío real por correo con FormSubmit =====
$("#suggestionForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget, out = $("#formFeedback"), button = form.querySelector('[type="submit"]');
  const topic = $("#topic").value, message = $("#message").value.trim(), email = $("#replyEmail").value.trim();
  if (!topic || !message) { out.textContent = "Completa el tema y el mensaje."; return; }
  if (!CORREO_CONTACTO) { out.textContent = "El envío aún no está disponible."; console.warn("Falta CORREO_CONTACTO en js/app.js"); return; }
  const data = { _subject: "Sugerencia INCLUYE: " + topic, _honey: $("#honey").value, Tema: topic, Mensaje: message };
  if (email) data.email = email;
  button.disabled = true; out.textContent = "Enviando...";
  try {
    const res = await fetch("https://formsubmit.co/ajax/" + CORREO_CONTACTO.trim(), {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data)
    });
    const reply = await res.json();
    if (!res.ok || String(reply.success) !== "true") throw new Error(reply.message || res.status);
    out.textContent = "¡Gracias! Tu sugerencia fue enviada."; form.reset();
  } catch (err) {
    console.warn("FormSubmit:", err.message);
    out.textContent = "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.";
  } finally { button.disabled = false; }
});

// ===== Volver arriba =====
const toTop = $("#toTop");
window.addEventListener("scroll", () => toTop.hidden = scrollY < 700, { passive: true });
toTop.addEventListener("click", () => scrollTo({ top: 0 }));

renderResources(); updateChecks(); renderQuiz(); applyPrefs();
