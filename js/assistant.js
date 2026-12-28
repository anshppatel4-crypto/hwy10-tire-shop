/* Hwy 10 shop assistant. Runs entirely in the browser and only says what is written here.
   Shop facts (phone, hours, address) come from build.py. To teach it something new, add a topic. */
{
  const F = JSON.parse(document.getElementById("facts").textContent);
  const page = document.documentElement.lang === "es" ? "es" : "en";
  const UI = {
    en: { title: "Ask the shop", sub: "Automatic answers. For prices and stock, call.", open: "Ask a question", close: "Close", ph: "Type your question", send: "Send", again: "Start over",
      hello: "Hi. What’s going on with your tires or wheels? Pick one or type your own question.", call: "Call ", dir: "Get directions" },
    es: { title: "Pregunte al taller", sub: "Respuestas automáticas. Para precios y existencias, llame.", open: "Haga una pregunta", close: "Cerrar", ph: "Escriba su pregunta", send: "Enviar", again: "Empezar de nuevo",
      hello: "Hola. ¿Qué pasa con sus llantas o rines? Escoja una opción o escriba su pregunta.", call: "Llame al ", dir: "Cómo llegar" },
  };
  const START = ["flat", "price", "size", "hours"];

  /* id: { en/es: [chip label, keywords, answer], act: buttons, next: follow-up chips } */
  const T = {
    hours: { act: ["call", "dir"],
      en: ["Are you open?", "hours,open,opened,close,closed,closing,what time,today,tomorrow,sunday,saturday,weekend,monday,holiday,schedule", () => `${shopStatus("en")}. Regular hours are Monday to Saturday, ${F.hours}, closed Sunday. On a holiday, call before you drive over.`],
      es: ["¿Están abiertos?", "horario,horarios,abierto,abiertos,abren,cierran,cerrado,hora,que hora,hoy,manana,domingo,sabado,lunes,fin de semana,festivo", () => `${shopStatus("es")}. El horario normal es de lunes a sábado, ${F.hours}, domingo cerrado. Si es día festivo, llame antes de venir.`] },
    place: { act: ["dir", "call"],
      en: ["Where are you?", "where,address,location,located,directions,map,find you,near,how do i get", `We’re at ${F.address}, on Highway 10 just west of Main Street. Look for the red sign and the green building.`],
      es: ["¿Dónde están?", "donde,direccion,ubicacion,ubicados,mapa,como llego,llegar,cerca", `Estamos en ${F.address}, sobre la Highway 10, al oeste de Main Street. Busque el letrero rojo y el edificio verde.`] },
    price: { act: ["call"], next: ["size", "used", "new"],
      en: ["Get a price", "price,prices,pricing,cost,costs,how much,quote,estimate,charge,cheap,cheapest,expensive,rate,rates,deal,discount", "Prices depend on your size, the brand, and new or used, so the shop quotes them by phone. Type your tire size here, like 225/65R17, and I’ll tell you exactly what to ask for. Ask for the total with installation."],
      es: ["Cotizar", "precio,precios,costo,cuesta,cuestan,cuanto,cotizar,cotizacion,presupuesto,cobran,barato,baratas,caro,descuento", "El precio depende de la medida, la marca y si es nueva o usada, así que se cotiza por teléfono. Escriba aquí su medida, por ejemplo 225/65R17, y le digo qué pedir. Pregunte por el total ya instalado."] },
    flatprice: { act: ["call"], next: ["tread", "side", "leak"],
      en: ["Flat repair price", "how much is a flat,flat repair price,flat repair cost,patch cost,how much to patch,how much to fix a flat,how much for a patch,how much is a patch,how much is a flat repair,cost to fix a flat,how much to plug", "The shop quotes that by phone, because it depends on where the damage is and whether the tire can be saved. Call, say where the hole is, and ask for the total before they start."],
      es: ["Precio de ponchadura", "cuanto cuesta una ponchadura,cuanto cobran por ponchadura,cuanto cuesta un parche,cuanto cobran por un parche,precio de ponchadura,cuanto por parchar", "Se cotiza por teléfono, porque depende de dónde está el daño y si la llanta tiene arreglo. Llame, diga dónde está el hoyo y pregunte el total antes de empezar."] },
    any: { act: ["call"], next: ["new", "used", "flat", "size"],
      en: ["Tires", "tire,tires", "We sell new and used tires and fix flats. What do you need?"],
      es: ["Llantas", "llanta,llantas", "Vendemos llantas nuevas y usadas, y reparamos ponchaduras. ¿Qué necesita?"] },
    size: { next: ["price", "used", "new"],
      en: ["Find my tire size", "size,sizes,sidewall numbers,what tire do i need,what tires do i need,which tire,fit my,numbers mean", "Look at the side of your tire for something like 225/65R17. It’s also on the sticker inside the driver’s door. Type it here and I’ll tell you what to ask for."],
      es: ["Mi medida", "medida,medidas,tamano,numeros,que llanta necesito,que llantas necesito,cual llanta", "Busque en el costado de la llanta algo como 225/65R17. También está en la etiqueta de la puerta del conductor. Escríbala aquí y le digo qué pedir."] },
    new: { act: ["call"], next: ["size", "used"], link: "tires.html",
      en: ["New tires", "new tire,new tires,brand,brands,michelin,pirelli,bridgestone,goodyear,nexen,falken,falcon,firestone,continental,hankook,all season,winter tires,buy tires,need tires,need a tire,set of tires,replace my tires", `We sell ${F.brands}, and can get other major brands. Call with your size to check what’s in stock.`],
      es: ["Llantas nuevas", "llantas nuevas,llanta nueva,nuevas,marca,marcas,michelin,pirelli,bridgestone,goodyear,nexen,falken,firestone,continental,hankook,comprar llantas,necesito llantas,necesito una llanta,juego de llantas", `Vendemos ${F.brands}, y conseguimos otras marcas principales. Llame con su medida para ver qué hay.`] },
    used: { act: ["call"], next: ["size", "price"], link: "tires.html#used",
      en: ["Used tires", "used,used tire,used tires,second hand,secondhand,tread left,tread depth,old tire,dot code,how old", "Yes, we sell used tires, one or a full set. Call with your size to see what’s on the racks. On any used tire, check the tread (Texas requires at least 2/32 inch), the date code, and that the sidewalls have no bulges or cracks."],
      es: ["Llantas usadas", "usada,usadas,llanta usada,llantas usadas,segunda mano,medio uso,dibujo,que tan vieja", "Sí, vendemos llantas usadas, una o el juego completo. Llame con su medida para ver qué hay. En cualquier llanta usada revise el dibujo (Texas exige mínimo 2/32 de pulgada), la fecha y que los costados no tengan bolas ni grietas."] },
    flat: { next: ["tread", "side", "leak", "road"],
      en: ["I have a flat", "flat,flats,puncture,punctured,nail,screw,patch,plug,hole,fix my tire,repair my tire,repair tire,tire repair,popped", "We patch and plug flats. Whether yours can be saved depends on where the damage is. Where is it?"],
      es: ["Tengo una ponchadura", "ponchada,ponchadura,ponchadas,ponche,ponchado,clavo,tornillo,parche,parchar,tapon,hoyo,reparar llanta,arreglar llanta,vulcanizar", "Reparamos ponchaduras con parche o tapón. Depende de dónde está el daño. ¿Dónde está?"] },
    tread: { act: ["call", "dir"],
      en: ["In the tread", "in the tread,tread,middle of the tire,nail in the tread", "Good news: a hole in the tread up to about 1/4 inch wide can usually be repaired. Leave the nail in, since pulling it lets the air out, and try not to drive on it flat. We’ll inspect it first."],
      es: ["En el dibujo", "en el dibujo,en medio de la llanta,clavo en el dibujo", "Buenas noticias: un hoyo en el dibujo de hasta 1/4 de pulgada normalmente se puede reparar. No saque el clavo, porque se sale el aire, y evite manejar con la llanta desinflada. Primero la revisamos."] },
    side: { act: ["call"], next: ["used", "new", "size"],
      en: ["In the sidewall", "sidewall,side wall,side of the tire,shoulder,bulge,bubble,cords,wires showing,blowout,blew,blew a tire,blew out,blown,shredded", "Damage on the sidewall or shoulder, a bulge, or a blowout usually means the tire has to be replaced. It isn’t safe to keep driving on it. Call with your size and ask about a new or used one."],
      es: ["En el costado", "costado,al lado de la llanta,bola,chipote,alambres,trono,reventada,revento,exploto", "Un daño en el costado, una bola o una llanta reventada normalmente significa cambiarla. No es seguro seguir manejando así. Llame con su medida y pregunte por una nueva o usada."] },
    leak: { act: ["call", "dir"],
      en: ["It loses air slowly", "slow leak,leak,leaking,losing air,loses air,low pressure,tpms,tire light,pressure light,air pressure,keeps going down,low tire", "A slow leak is often a small nail, or air escaping where the tire meets the rim. We can find it, then patch it or clean and reseal the rim. Keep it at the pressure on your driver’s door sticker until you get here."],
      es: ["Pierde aire poco a poco", "fuga,pierde aire,baja sola,se baja,presion,luz de la llanta,testigo,aire", "Una fuga lenta suele ser un clavo pequeño o aire que sale entre la llanta y el rin. La encontramos y ponemos parche o sellamos el rin. Mientras, manténgala a la presión que indica la puerta del conductor."] },
    road: { act: ["call"],
      en: ["I’m stuck on the road", "stuck,stranded,side of the road,roadside,tow,towing,mobile,come to me,come out,highway right now,emergency,spare,jack", "Get well off the road, turn on your hazards and stay away from traffic. If you’re in danger, call 911. The site doesn’t list towing or mobile service, so call the shop and ask what they can do. If you have a good spare, you can put it on and drive in slowly."],
      es: ["Estoy en la carretera", "varado,varada,tirado,carretera,grua,emergencia,a domicilio,servicio movil,vienen,refaccion,gato", "Sálgase bien del camino, prenda las intermitentes y aléjese del tráfico. Si hay peligro, llame al 911. El sitio no menciona grúa ni servicio a domicilio, así que llame al taller y pregunte. Si trae una buena refacción, póngala y venga despacio."] },
    shake: { act: ["call"], next: ["bent", "rotate"], link: "tires.html#balance",
      en: ["My car shakes", "shake,shakes,shaking,vibrate,vibrates,vibration,vibrating,wobble,wobbles,balance,balancing,steering wheel", "A shake at highway speed is often a wheel out of balance, which we fix with computerized balancing. It can also be a bent rim or a damaged tire. If it’s strong or came on suddenly, slow down and have it checked before driving further."],
      es: ["Mi carro vibra", "vibra,vibracion,tiembla,brinca,balanceo,balancear,volante", "Si vibra en la autopista, muchas veces es falta de balanceo, y lo hacemos por computadora. También puede ser un rin doblado o una llanta dañada. Si es fuerte o empezó de repente, baje la velocidad y revíselo antes de seguir."] },
    rotate: { act: ["call"],
      en: ["Tire rotation", "rotate,rotation,rotating,uneven wear,wearing", "Yes, we rotate tires. Every 5,000 to 8,000 miles is typical, but your owner’s manual has the right number for your car."],
      es: ["Rotación", "rotar,rotacion,desgaste,gastan", "Sí, hacemos rotación. Lo normal es cada 5,000 a 8,000 millas, pero el manual de su carro tiene el dato correcto."] },
    bent: { act: ["call"], next: ["crack", "curb", "powder"], link: "wheels.html#repair",
      en: ["Bent rim", "bent,bent rim,bent wheel,pothole,rim repair,wheel repair,fix my rim,straighten,rim,rims damaged", "We repair bent, cracked and curb-rashed rims. Bring the wheel in and the shop will tell you whether it can be saved. Call for a price."],
      es: ["Rin doblado", "doblado,rin doblado,bache,reparar rin,arreglar rin,enderezar,rin,reparacion de rines", "Reparamos rines doblados, rotos y raspados. Tráigalo y le decimos si tiene arreglo. Llame para cotizar."] },
    crack: { act: ["call"], link: "wheels.html#repair",
      en: ["Cracked rim", "crack,cracked,cracked rim,broken rim,broken wheel", "We repair cracked rims, depending on the crack. Don’t keep driving on it, because a cracked wheel can lose air or fail. Call and describe where the crack is."],
      es: ["Rin roto", "roto,rin roto,quebrado,rajado,grieta,fisura", "Reparamos rines rotos, según la grieta. No siga manejando así, porque puede perder aire o fallar. Llame y diga dónde está la grieta."] },
    curb: { act: ["call"], next: ["powder"], link: "wheels.html#repair",
      en: ["Curb rash", "curb,curb rash,curbed,scratch,scratched,scrape,scraped,scuffed,rash", "Yes, we fix curb rash. If the whole set looks worn, ask about refinishing or powder coating too."],
      es: ["Rin raspado", "raspado,raspon,raspones,rayado,banqueta,rayones", "Sí, arreglamos rines raspados. Si todo el juego se ve gastado, pregunte también por acabado o pintura en polvo."] },
    powder: { act: ["call"], link: "wheels.html#finish",
      en: ["Powder coating", "powder,powder coat,powder coating,refinish,refinishing,paint,painted,color,black rims,restore", "We refinish and powder coat wheels. Call for colors, how long it takes and a price for your set."],
      es: ["Pintura en polvo", "polvo,pintura en polvo,pintar,pintura,acabado,color,restaurar", "Hacemos acabado y pintura en polvo para rines. Llame para ver colores, tiempo y precio."] },
    wheels: { act: ["call"], link: "wheels.html",
      en: ["Buy wheels", "buy rims,buy wheels,used rims,used wheels,new rims,new wheels,custom rims,chrome,mag,mags,custom wheels,sell rims,rims for sale,wheels", "We sell new and used wheels: chrome, mag and custom. When you call, have your year, make, model and rim size ready."],
      es: ["Comprar rines", "comprar rines,rines nuevos,rines usados,rines cromados,cromados,magnesio,rines,venden rines", "Vendemos rines nuevos y usados: cromados, de magnesio y personalizados. Cuando llame, tenga el año, marca, modelo y medida del rin."] },
    trade: { act: ["call"],
      en: ["Sell or trade tires", "sell my,trade,trade in,buy my tires,do you buy,dispose,recycle", "Call and ask if they’re buying or trading right now. Have the size and condition ready."],
      es: ["Vender llantas", "vender mis,compran llantas,compran rines,intercambio,cambalache,reciclar", "Llame y pregunte si están comprando o cambiando ahora. Tenga lista la medida y la condición."] },
    pay: { act: ["call"],
      en: ["Payment", "pay,payment,credit card,card,cards,cash,debit,apple pay,financing,finance,payment plan,insurance", "The shop is listed as taking credit cards, Apple Pay and contactless. I don’t have anything on financing, so ask when you call."],
      es: ["Pagos", "pagar,pago,pagos,tarjeta,tarjetas,efectivo,debito,credito,financiamiento,a plazos,seguro", "El taller aparece como que acepta tarjetas, Apple Pay y pago sin contacto. No tengo datos de financiamiento, pregunte al llamar."] },
    wait: { act: ["call"],
      en: ["Do I need an appointment?", "appointment,appointments,walk in,walkin,book,reserve,wait,how long,line,busy,same day,right now", "Call before you head over. They can tell you how busy it is and set the right tire aside if they have it."],
      es: ["¿Necesito cita?", "cita,citas,esperar,espera,cuanto tarda,cuanto tiempo,reservar,ocupados,mismo dia", "Llame antes de venir. Le dicen qué tan ocupados están y si tienen su llanta."] },
    other: { act: ["call"],
      en: ["Other services", "alignment,align,brake,brakes,oil,oil change,inspection,battery,engine,transmission,suspension,mechanic,warranty,guarantee,refund,return,hiring,job", "I don’t have that listed. This shop’s work is tires, flats, balancing, rotation, and rim repair. Call and they’ll give you a straight answer."],
      es: ["Otros servicios", "alineacion,alinear,frenos,aceite,cambio de aceite,inspeccion,bateria,motor,suspension,mecanico,garantia,devolucion,trabajo,empleo", "No tengo eso en la lista. Aquí se trabaja con llantas, ponchaduras, balanceo, rotación y rines. Llame y le confirman."] },
    area: { act: ["dir"],
      en: ["Areas served", "irving,grapevine,colleyville,southlake,bedford,hurst,mid cities,area,serve,fort worth,dallas,arlington,airport,dfw", `Customers come from Euless and the Mid-Cities, Irving, Grapevine, Colleyville, Southlake and across Tarrant County. The shop is at ${F.address}.`],
      es: ["Zonas", "irving,grapevine,colleyville,southlake,bedford,hurst,zona,atienden,fort worth,dallas,arlington,aeropuerto", `Vienen clientes de Euless y las Mid-Cities, Irving, Grapevine, Colleyville, Southlake y todo Tarrant. El taller está en ${F.address}.`] },
    person: { act: ["call"],
      en: ["Talk to a person", "phone,number,call,talk,person,human,someone,contact,speak,email,text,owner,manager,spanish,espanol", `Call ${F.phone}. Para español, ${F.phoneEs}.`],
      es: ["Hablar con alguien", "telefono,numero,llamar,hablar,persona,alguien,contacto,correo,dueno,gerente,ingles,hablan espanol,habla espanol,en espanol", `Llame al ${F.phoneEs}. For English, ${F.phone}.`] },
    bot: { next: START,
      en: ["", "are you real,are you a robot,are you a bot,robot,bot,ai,chatbot,who are you", "I’m an automatic assistant, not a person. I know the shop’s services, hours and location. For prices and stock, call."],
      es: ["", "eres real,robot,bot,ia,chatbot,quien eres", "Soy un asistente automático, no una persona. Conozco los servicios, el horario y la ubicación. Para precios y existencias, llame."] },
    hi: { next: START,
      en: ["", "hi,hello,hey,good morning,good afternoon,howdy,help", "Hi. Tell me what’s going on, or type your tire size."],
      es: ["", "hola,buenas,buenos dias,buenas tardes,ayuda", "Hola. Cuénteme qué pasa, o escriba la medida de su llanta."] },
    thanks: {
      en: ["", "thanks,thank you,thx,appreciate,ok,okay,great,cool,bye", "You’re welcome. Drive safe."],
      es: ["", "gracias,muchas gracias,vale,bueno,adios", "De nada. Maneje con cuidado."] },
  };
  const WEAK = { any: 0.6, area: 1, hi: 0.4, thanks: 0.4 };   // only win when little else matches
  const NONE = { act: ["call"], next: START,
    en: "I don’t know that one, and I’d rather not guess. The shop can tell you by phone, or try one of these:",
    es: "Eso no lo sé, y prefiero no adivinar. En el taller le contestan por teléfono, o pruebe una de estas:" };

  const norm = (s) => ` ${s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "").replace(/[^a-z0-9/ ]/g, " ").replace(/\s+/g, " ").trim()} `;
  const near = (a, b) => {                        // one typo allowed in words of 5+ letters
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  };

  const match = (text, lean) => {
    const t = norm(text), words = t.trim().split(" ");
    let best = { score: 0 };
    for (const lang of ["en", "es"]) for (const [id, topic] of Object.entries(T)) {
      let score = 0;
      for (const k of topic[lang][1].split(",")) {
        if (k.includes(" ")) { if (t.includes(` ${k} `)) score += 2.2 * k.split(" ").length - 1; }
        else if (words.includes(k)) score += 2;
        else if (words.some((w) => near(w, k))) score += 1.5;
      }
      if (!score) continue;
      if (WEAK[id]) score = WEAK[id];
      if (lang === lean) score += 0.3;
      if (score > best.score) best = { id, lang, score };
    }
    return best;
  };
  const tireSize = (s) => {
    const m = s.match(/(?:^|[^\d])(\d{3})\s*[\/\-. x]?\s*(\d{2})\s*[\/\-. x]?\s*z?r?\s*(\d{2})(?!\d)/i);
    if (!m) return null;
    const [w, a, r] = m.slice(1).map(Number);
    return w >= 125 && w <= 395 && w % 5 === 0 && a >= 20 && a <= 90 && a % 5 === 0 && r >= 12 && r <= 30 ? `${w}/${a}R${r}` : null;
  };
  const say = (id, lang) => { const x = T[id][lang][2]; return typeof x === "function" ? x() : x; };

  /* Returns { text, act, next, link, lang } for any message */
  window.shopAnswer = (text, lean = page) => {
    const m = match(text, lean), lang = m.lang || lean, size = tireSize(text);
    if (size) {
      const n = norm(text), kind = / (used|usadas?) /.test(n) ? 1 : / (new|nuevas?) /.test(n) ? 2 : 0;
      const q = n.match(/ (one|two|three|four|una|dos|tres|cuatro|[1-4]) /)?.[1];
      const num = { one: 1, two: 2, three: 3, four: 4, una: 1, dos: 2, tres: 3, cuatro: 4 }[q] || +q || 0;
      const en = [num || "", ["new or used", "used", "new"][kind], num === 1 ? "tire" : "tires"].filter(Boolean).join(" ");
      const es = [num || "", num === 1 ? "llanta" : "llantas", num === 1 ? ["nueva o usada", "usada", "nueva"][kind] : ["nuevas o usadas", "usadas", "nuevas"][kind]].filter(Boolean).join(" ");
      return { lang, act: ["call"], next: ["hours", "place"], text: lang === "es"
        ? `Entendido, ${size}. Cuando llame, diga: “Necesito ${es} en ${size}. ¿Qué tienen y cuánto sale ya instalado?”`
        : `Got it, ${size}. When you call, say: “I need ${en} in ${size}. What do you have, and what’s the total installed?”` };
    }
    if (!m.id) return { ...NONE, text: NONE[lang], lang };
    return { ...T[m.id], id: m.id, text: say(m.id, m.lang), lang: m.lang };
  };

  /* ---------- panel ---------- */
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  let lang = page, log = [];
  const save = () => { try { sessionStorage.setItem("hwy10-chat-" + page, JSON.stringify(log.slice(-30))); } catch {} };
  const list = el("div", { className: "log" });
  list.setAttribute("role", "log"); list.setAttribute("aria-live", "polite");
  const input = el("input", { id: "ask-input", type: "text", autocomplete: "off", maxLength: 300, placeholder: UI[page].ph });
  input.setAttribute("aria-label", UI[page].ph);
  const form = el("form", {}, input, el("button", { className: "btn red", type: "submit", textContent: UI[page].send }));
  const shut = el("button", { type: "button", className: "x", textContent: UI[page].close });
  const again = el("button", { type: "button", className: "x", textContent: UI[page].again });
  const panel = el("section", { className: "chat", id: "chat", hidden: true },
    el("div", { className: "chat-top" }, el("div", {}, el("h2", { textContent: UI[page].title }), el("p", { textContent: UI[page].sub })), shut), list, form, again);
  panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", UI[page].title);
  document.body.append(panel);

  const chips = (ids, l) => el("div", { className: "chips" }, ...ids.map((id) => {
    const b = el("button", { type: "button", textContent: T[id][l][0] });
    b.onclick = () => { add({ me: true, text: T[id][l][0] }); reply({ ...T[id], text: say(id, l), lang: l }); };
    return b;
  }));
  const draw = (m, last) => {
    const box = el("div", { className: m.me ? "msg me" : "msg" }, el("p", { textContent: m.text }));
    const acts = (m.act || []).map((a) => a === "call"
      ? el("a", { className: "btn red", href: "tel:+1" + (m.lang === "es" ? F.phoneEs : F.phone).replace(/-/g, ""), textContent: UI[m.lang].call + (m.lang === "es" ? F.phoneEs : F.phone) })
      : el("a", { className: "btn line dark", href: F.directions, textContent: UI[m.lang].dir }));
    if (m.link) acts.push(el("a", { className: "more", href: (m.lang === page ? "" : page === "es" ? "../" : "es/") + m.link, textContent: m.lang === "es" ? "Más información" : "Read more" }));
    if (acts.length) box.append(el("div", { className: "acts" }, ...acts));
    if (last && m.next) box.append(chips(m.next, m.lang));
    return box;
  };
  const paint = () => {
    list.replaceChildren(...log.map((m, i) => draw(m, i === log.length - 1)));
    const end = list.lastElementChild;
    if (end) list.scrollTop = end.offsetTop - list.offsetTop - (log.length > 1 ? list.children[log.length - 2].offsetHeight + 24 : 0);
  };
  const add = (m) => { log.push(m); save(); paint(); };
  const reply = ({ text, act, next, link, lang: l }) => { lang = l; add({ text, act, next, link, lang: l }); };
  const start = () => { log = []; lang = page; reply({ text: UI[page].hello, next: START, lang: page }); };

  form.onsubmit = (e) => {
    e.preventDefault();
    const q = input.value.trim(); if (!q) return;
    input.value = ""; add({ me: true, text: q }); reply(shopAnswer(q, lang));
  };
  const openers = document.querySelectorAll("[data-ask]");
  const toggle = (on) => {
    panel.hidden = !on; document.body.classList.toggle("chatting", on);
    openers.forEach((o) => o.setAttribute("aria-expanded", on));
    if (on) { paint(); if (matchMedia("(hover:hover)").matches) input.focus(); else shut.focus({ preventScroll: true }); }
    else [...openers].find((o) => o.offsetParent || getComputedStyle(o).position === "fixed")?.focus({ preventScroll: true });
  };
  openers.forEach((o) => o.addEventListener("click", () => toggle(panel.hidden)));
  shut.onclick = () => toggle(false); again.onclick = () => { start(); input.focus(); };
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) toggle(false); });
  try { log = JSON.parse(sessionStorage.getItem("hwy10-chat-" + page)) || []; } catch {}
  if (!log.length) start();
}
