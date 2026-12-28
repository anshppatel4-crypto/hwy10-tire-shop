const es = document.documentElement.lang === "es";
const $ = (s) => document.querySelector(s);

/* Mobile menu */
const menu = $(".menu"), nav = $("nav");
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", nav.classList.toggle("on"));
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("on")) { menu.click(); menu.focus(); }
});

/* Open / closed right now, always in Texas time. Hours come from build.py. Also used by the assistant. */
const FACTS = JSON.parse($("#facts").textContent);
const isOpenNow = (at = new Date()) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" })
      .formatToParts(at).map((x) => [x.type, x.value]));
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), now = +p.hour + p.minute / 60;
  return { day, now, open: FACTS.days.includes(day) && now >= FACTS.open && now < FACTS.close };
};
window.shopStatus = (lang, at) => {
  const { day, now, open } = isOpenNow(at), sp = lang === "es", days = FACTS.days;
  const h = (n) => `${n % 12 || 12} ${n < 12 ? "am" : "pm"}`;
  if (open) return sp ? `Abierto hasta las ${h(FACTS.close)}` : `Open now until ${h(FACTS.close)}`;
  let add = days.includes(day) && now < FACTS.open ? 0 : 1;
  while (!days.includes((day + add) % 7)) add++;
  const name = (sp ? ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
    : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"])[(day + add) % 7];
  const when = add === 0 ? (sp ? "hoy" : "today") : add === 1 ? (sp ? "mañana" : "tomorrow") : (sp ? `el ${name}` : name);
  return sp ? `Cerrado. Abrimos ${when} a las ${h(FACTS.open)}` : `Closed now. Opens ${when} at ${h(FACTS.open)}`;
};
const status = $(".status");
if (status) {
  const paint = () => {
    status.className = `status ${isOpenNow().open ? "open" : "shut"}`;
    status.querySelector("span").textContent = shopStatus(es ? "es" : "en");
  };
  paint();
  setInterval(paint, 60000);
}

/* Tire size tool: the tire is redrawn to scale for the chosen size */
const tire = $("svg.tire");
if (tire) {
  const w = $("#width"), a = $("#aspect"), r = $("#rim");
  const wheel = tire.querySelector("#wheel"), chalk = tire.querySelector("#chalk"), arc = tire.querySelector("#arc");
  const R = 236;                                    // drawn outer radius
  const draw = () => {
    const sidewall = (w.value * a.value) / 100 / 25.4;     // inches
    const rim = (R * (r.value / 2)) / (r.value / 2 + sidewall);
    wheel.setAttribute("transform", `scale(${rim / 150})`);
    const mid = (R - 14 + rim) / 2, size = Math.min(56, (R - 14 - rim) * 0.74), rad = mid - size * 0.34;
    arc.setAttribute("d", `M${-rad} 0A${rad} ${rad} 0 0 1 ${rad} 0`);
    chalk.setAttribute("font-size", size);
    const label = `${w.value}/${a.value}R${r.value}`;
    chalk.querySelector("textPath").textContent = label;
    const kind = $('input[name="kind"]:checked').value;
    const noun = es ? { new: "Llantas nuevas", used: "Llantas usadas", either: "Llantas nuevas o usadas" }
                    : { new: "New tires", used: "Used tires", either: "New or used tires" };
    $("#ask").textContent = `${noun[kind]}, ${label}`;
  };
  $("#sizer").addEventListener("change", draw);
  $("#sizer").addEventListener("submit", (e) => e.preventDefault());
  draw();
}
