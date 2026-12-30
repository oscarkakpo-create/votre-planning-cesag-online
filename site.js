/* Un seul modèle pour les deux promotions. Les données restent dans les dossiers data/ (inchangés).
   <body data-page="accueil|classe" data-promo="25|26" data-slug="mba-gp"> */
(() => {
  const B = document.body.dataset;
  const RACINE = new URL("./", document.currentScript.src).href;
  const PROMOS = {
    25: { nom: "Promotion 2025–2026", base: "", classes: [
      ["mba-gp", "MBA Gestion de Projets"], ["mba-gp-auf", "MBA Gestion de Projets AUF"],
      ["mba-msch", "MBA Management du Capital Humain"]], archives: [
      ["gestion-entreprises", "MBA AG · Gestion des entreprises"], ["administration-publique", "MBA AG · Administration publique"],
      ["mba-ag-classique", "MBA AG Classique"], ["mba-ag-auf", "MBA AG AUF"]] },
    26: { nom: "Promotion 2026–2027", base: "26-27/", classes: [
      ["mba-ag", "MBA Administration et Gestion"], ["mba-gp", "MBA Gestion de Projets"],
      ["mba-msch", "MBA Management du Capital Humain"]], archives: [] }
  };
  const promo = PROMOS[B.promo];
  const COULEURS = { "mba-gp": "#1f5fbf", "mba-gp-auf": "#b4530a", "mba-msch": "#6b46c1", "mba-ag": "#0f7a5a" };
  const teinte = slug => COULEURS[slug] || "#0e7490";
  document.body.style.setProperty("--c", B.slug ? teinte(B.slug) : B.promo === "26" ? "#0f7a5a" : "#1f5fbf");
  const STATUTS = { pending: "Programmé", confirmed: "Confirmée", advanced: "Avancée", rescheduled: "Reportée", cancelled: "Annulée" };
  const HORS_AGENDA = ["cancelled", "rescheduled", "advanced"];
  const e = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const aujourdhui = () => new Date().toISOString().slice(0, 10);
  const statutBrut = s => STATUTS[String(s.status || "").toLowerCase()] ? String(s.status).toLowerCase() : "pending";
  /* Même règle qu'avant : une séance « programmée » est confirmée le jour même à 15 h GMT. */
  const statut = s => { const v = statutBrut(s); return v === "pending" && s.date && new Date() >= new Date(s.date + "T15:00:00Z") ? "confirmed" : v; };
  const trier = l => [...(l || [])].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  const jour = (iso, o) => new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", ...o }).format(new Date(iso + "T00:00:00Z"));
  const ICONES = { "mba-gp": "📊", "mba-gp-auf": "🌍", "mba-msch": "🤝", "mba-ag": "🏛️" };
  const PAYS = [["SN", "Sénégal", "Dakar", "Africa/Dakar"], ["CI", "Côte d’Ivoire", "Abidjan", "Africa/Abidjan"], ["BF", "Burkina Faso", "Ouaga", "Africa/Ouagadougou"],
    ["TG", "Togo", "Lomé", "Africa/Lome"], ["ML", "Mali", "Bamako", "Africa/Bamako"], ["BJ", "Bénin", "Cotonou", "Africa/Porto-Novo"],
    ["NE", "Niger", "Niamey", "Africa/Niamey"], ["CM", "Cameroun", "Yaoundé", "Africa/Douala"]];
  const FR = { "New Year's Day": "Jour de l’an", "Fête du Nouvel An": "Jour de l’an", "Revolution Day": "Fête de la Révolution", "Independence Day": "Fête de l’indépendance",
    "Labour Day": "Fête du travail", "Labor Day": "Fête du travail", "Youth Day": "Fête de la jeunesse", "Easter Monday": "Lundi de Pâques", "Good Friday": "Vendredi saint",
    "Ascension Day": "Ascension", "Whit Monday": "Lundi de Pentecôte", "Assumption Day": "Assomption", "All Saints' Day": "Toussaint", "All Saints Day": "Toussaint",
    "Christmas Day": "Noël", "Eid al-Fitr": "Korité (Aïd el-Fitr)", "Eid al-Adha": "Tabaski (Aïd el-Adha)", "Martyrs' Day": "Journée des martyrs", "National Day": "Fête nationale" };
  const json = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
  const compte = s => {
    const m = Math.round((new Date(`${s.date}T${s.start}:00Z`) - Date.now()) / 60000);
    if (m <= 0) return new Date() < new Date(`${s.date}T${s.end}:00Z`) ? "En cours" : "";
    return m < 60 ? `dans ${m} min` : m < 1440 ? `dans ${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}` : `dans ${Math.ceil(m / 1440)} jours`;
  };
  /* Météo (Open-Meteo), jours fériés (Nager.Date) : services gratuits, sans clé. Si l'un ne répond pas, le reste s'affiche. */
  async function direct() {
    const heures = () => PAYS.map(([, , ville, zone]) => `<div><span>${ville}</span><b>${new Intl.DateTimeFormat("fr-FR", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(new Date())}</b></div>`).join("");
    const h = document.getElementById("horloges"); h.innerHTML = heures(); setInterval(() => h.innerHTML = heures(), 30000);
    json("https://api.open-meteo.com/v1/forecast?latitude=14.6928&longitude=-17.4467&current=temperature_2m,weather_code&timezone=GMT").then(m => {
      const c = m?.current, k = c?.weather_code;
      const ciel = k === 0 ? "☀️ Ensoleillé" : k <= 3 ? "⛅ Nuageux" : k <= 48 ? "🌫️ Brume" : k <= 82 ? "🌧️ Pluie" : "⛈️ Orage";
      document.getElementById("meteo").innerHTML = c ? `<div class="gros">${Math.round(c.temperature_2m)} °C</div><p>${ciel}</p>` : "<p>Météo indisponible</p>";
    });
    const listes = await Promise.all(PAYS.map(([code, nom]) => json(`https://date.nager.at/api/v3/NextPublicHolidays/${code}`).then(l => (l || []).filter(j => j.global !== false).map(j => ({ date: j.date, titre: FR[j.localName] || FR[j.name] || j.localName, nom })))));
    const prochains = new Map();
    listes.flat().filter(j => j.date >= aujourdhui()).sort((a, b) => a.date.localeCompare(b.date)).forEach(j => {
      const cle = j.date + j.titre; prochains.has(cle) ? prochains.get(cle).noms.push(j.nom) : prochains.set(cle, { ...j, noms: [j.nom] });
    });
    document.getElementById("feries").innerHTML = [...prochains.values()].slice(0, 4).map(j =>
      `<div><span>${e(j.titre)} <small>(${j.noms.length > 3 ? j.noms.length + " pays" : e(j.noms.join(", "))})</small></span><b>${e(jour(j.date, { day: "numeric", month: "short" }))}</b></div>`).join("") || "<p>Indisponible</p>";
  }
  const lire = slug => fetch(`${RACINE}${promo.base}data/${slug}.json`, { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null);
  /* 25-26 : la semaine « à venir » remplace la semaine courante quand elle existe (règle déjà en place). */
  const semaine = d => {
    const suivante = B.promo === "25" && aujourdhui() >= "2026-10-12" && (d.upcoming_sessions || []).length > 0;
    return suivante
      ? { libelle: d.upcoming_week_label, message: d.upcoming_week_message, fichier: d.upcoming_week_file_label, seances: trier(d.upcoming_sessions) }
      : { libelle: d.week_label, message: d.week_message, fichier: d.week_file_label, seances: trier(d.sessions) };
  };

  const onglet = (n, t) => `<a href="${RACINE}${PROMOS[n].base}"${String(n) === B.promo ? ' aria-current="page"' : ""}>${t}</a>`;
  document.body.insertAdjacentHTML("afterbegin", `<header class="barre"><div class="cadre">
    <a class="marque" href="${RACINE}${promo.base}"><img src="${RACINE}assets/logo-cesag.png" alt=""><div>CESAG ONLINE<span>Planning de la semaine</span></div></a>
    <nav class="onglets" aria-label="Choisir la promotion">${onglet(25, "2025–2026")}${onglet(26, "2026–2027")}</nav>
    <button class="bouton" type="button" id="qrOuvrir">📱 QR code</button>
  </div></header><div class="qr" id="qr" hidden><div class="carte" role="dialog" aria-label="QR code de cette page"><h3>Ouvrir sur mon téléphone</h3><img alt="QR code de cette page" width="220" height="220"><button class="bouton" type="button">Fermer</button></div></div>`);
  const qr = document.getElementById("qr");
  document.getElementById("qrOuvrir").onclick = () => { qr.querySelector("img").src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(location.href)}`; qr.hidden = false; qr.querySelector("button").focus(); };
  qr.onclick = ev => { if (ev.target === qr || ev.target.closest("button")) qr.hidden = true; };
  addEventListener("keydown", ev => { if (ev.key === "Escape") qr.hidden = true; });
  const main = document.querySelector("main");
  document.body.insertAdjacentHTML("beforeend", `<footer><div class="cadre">CESAG ONLINE · Horaires en GMT</div></footer>`);

  async function accueil() {
    const carte = async ([slug, nom]) => {
      const d = await lire(slug);
      const s = d && semaine(d).seances.find(x => x.date >= aujourdhui() && !HORS_AGENDA.includes(statutBrut(x)));
      const resume = s ? `Prochaine séance : ${e(jour(s.date, { weekday: "long", day: "numeric", month: "long" }))} à ${e(s.start)}<span class="compte">${compte(s)}</span>`
        : "Aucune séance à venir pour le moment";
      return `<a class="carte" style="--c:${teinte(slug)}" href="./${slug}/"><span class="icone" aria-hidden="true">${ICONES[slug] || "🗂️"}</span><h3>${e(nom)}</h3><p>${resume}</p><span class="suite">Voir mon planning →</span></a>`;
    };
    const [actives, anciennes] = await Promise.all([Promise.all(promo.classes.map(carte)), Promise.all(promo.archives.map(carte))]);
    const outils = [["Aller sur Moodle", "https://formations.cesagonline.com/"], ...(B.promo === "25" ? [
      ["Calendrier", RACINE + "calendrier/"], ["Travaux de fin de formation", RACINE + "tff/"], ["Documents TFF", RACINE + "documents-tff/"],
      ["FutureLearn", RACINE + "futurelearn/"], ["Aide", RACINE + "aide/"]] : [])];
    document.title = `${promo.nom} — CESAG ONLINE`;
    main.innerHTML = `<div class="bandeau"><h1>${promo.nom}</h1><p class="chapo">${new Date().getUTCHours() < 17 ? "Bonjour" : "Bonsoir"} 👋 Choisissez votre classe pour voir vos cours, vos examens et vos liens d’accès.</p>${aujourdhui() <= "2027-01-15" ? '<p class="chapo"><strong>🎉 Bonne et heureuse année 2027 ! Santé, bonheur et réussite à toutes et à tous.</strong></p>' : ""}</div>
      <h2>Ma classe</h2><div class="grille">${actives.join("")}</div>
      ${anciennes.length ? `<details><summary>Archives : MBA Administration et Gestion (formation terminée)</summary><div class="grille">${anciennes.join("")}</div></details>` : ""}
      <h2>En direct</h2><div class="direct">
        <div class="carte" style="--t:#d9730d"><strong>Météo au campus de Dakar</strong><div id="meteo"><p>Chargement…</p></div></div>
        <div class="carte" style="--t:#1f5fbf"><strong>Heure dans vos villes</strong><div class="horloges" id="horloges"></div></div>
        <div class="carte" style="--t:#6b46c1"><strong>Prochains jours fériés</strong><div class="feries" id="feries"><p>Chargement…</p></div></div></div>
      <h2>Liens utiles</h2><div class="liens">${outils.map(([t, u]) => `<a class="bouton" href="${u}">${t}</a>`).join("")}</div>`;
    direct();
  }

  function seanceHTML(s, i) {
    const examen = String(s.type).toLowerCase() === "examen", st = statut(s), passee = s.date < aujourdhui();
    const lien = (u, t, plein) => u ? `<a class="bouton${plein ? " plein" : ""}" href="${e(u)}" target="_blank" rel="noopener">${t}</a>` : "";
    const actions = st === "cancelled" ? "" : [lien(s.room, "Rejoindre la salle", true), lien(s.moodle, "Ouvrir Moodle"),
      lien(s.teams, "Surveillance Teams"), HORS_AGENDA.includes(st) ? "" : `<button class="bouton" type="button" data-agenda="${i}">Ajouter à mon agenda</button>`].join("");
    return `<article class="carte seance${passee ? " passe" : ""}${st === "cancelled" ? " annulee" : ""}">
      <div class="date"><span>${e(jour(s.date, { weekday: "short" }))}</span><b>${e(jour(s.date, { day: "numeric" }))}</b><span>${e(jour(s.date, { month: "short" }))}</span></div>
      <div><div class="liens" style="margin:0 0 8px"><span class="etiquette${examen ? " examen" : ""}">${examen ? "Examen" : "Cours"}</span>
        <span class="etiquette ${["cancelled", "rescheduled"].includes(st) ? "annule" : "neutre"}">${STATUTS[st]}</span>
        ${s.date === aujourdhui() ? '<span class="etiquette">Aujourd’hui</span>' : ""}</div>
      <h3>${e(s.title)}${!passee && !HORS_AGENDA.includes(st) ? `<span class="compte">${compte(s)}</span>` : ""}</h3>
      <p class="infos">${e(s.start)}–${e(s.end)} GMT · ${e(s.teacher)}${s.duration ? ` · Durée : ${e(s.duration)}` : ""}</p>
      ${s.notes ? `<p class="note">${e(s.notes)}</p>` : ""}
      ${actions ? `<div class="liens">${actions}</div>` : ""}</div></article>`;
  }

  function agenda(d, seances, nom) {
    const t = v => String(v).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
    const h = (date, heure) => date.replace(/-/g, "") + "T" + heure.replace(":", "") + "00Z";
    const l = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CESAG ONLINE//Agenda FOAD//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    const rappel = (decl, texte) => ["BEGIN:VALARM", decl, "ACTION:DISPLAY", "DESCRIPTION:" + texte, "END:VALARM"];
    seances.filter(s => !HORS_AGENDA.includes(statutBrut(s))).forEach((s, i) => {
      const veille = new Date(s.date + "T00:00:00Z"); veille.setUTCDate(veille.getUTCDate() - 1);
      const desc = [`Programme : ${d.program_name}`, `Enseignant : ${s.teacher}`, s.duration && `Durée : ${s.duration}`, s.moodle && `Moodle : ${s.moodle}`,
        s.room && `Salle virtuelle : ${s.room}`, s.teams && `Surveillance Teams : ${s.teams}`, s.notes && `Information : ${s.notes}`].filter(Boolean).join("\n");
      l.push("BEGIN:VEVENT", `UID:${d.slug}-${s.date}-${s.start.replace(":", "")}-${s.id || i}@cesag-online`, "DTSTAMP:" + h(s.date, "00:00"),
        "DTSTART:" + h(s.date, s.start), "DTEND:" + h(s.date, s.end), "SUMMARY:" + t(`${String(s.type).toUpperCase()} - ${s.title}`), "DESCRIPTION:" + t(desc),
        ...rappel("TRIGGER:-PT15M", "Rappel CESAG ONLINE - 15 minutes"), ...rappel("TRIGGER:-PT2H", "Rappel CESAG ONLINE - 2 heures"),
        ...rappel("TRIGGER;VALUE=DATE-TIME:" + h(veille.toISOString().slice(0, 10), "20:00"), "Rappel CESAG ONLINE - veille à 20h00 GMT"), "END:VEVENT");
    });
    l.push("END:VCALENDAR");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([l.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
    a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function classe() {
    const d = await lire(B.slug);
    if (!d) { main.innerHTML = '<h1>Planning indisponible</h1><p class="chapo">Rechargez la page dans quelques instants.</p>'; return; }
    const w = semaine(d), tous = [...promo.classes, ...promo.archives];
    const nom = (tous.find(c => c[0] === B.slug) || [0, d.program_name])[1];
    const blocs = (d.information_blocks || []).map(b => `<article class="carte bloc"><h3>${e(b.title)}</h3><p class="texte">${e(b.text)}</p>
      ${b.link ? `<div class="liens" style="margin-top:10px"><a class="bouton" href="${e(b.link)}" target="_blank" rel="noopener">${e(b.link_label || "Consulter")}</a></div>` : ""}</article>`).join("");
    const exportable = w.seances.some(s => !HORS_AGENDA.includes(statutBrut(s)));
    document.title = `${nom} — CESAG ONLINE`;
    main.innerHTML = `<div class="bandeau"><h1>${e(nom)}</h1><p class="chapo">${promo.nom} · <a href="${RACINE}${promo.base}">changer de classe</a></p></div>
      ${w.message ? `<p class="message">${e(w.message)}</p>` : ""}
      <div class="entete-semaine"><div><h2>${e(w.libelle || "Cette semaine")}</h2><p>Mise à jour : ${e(d.updated_label || "—")} · horaires en GMT</p></div>
        <div class="liens">${exportable ? '<button class="bouton" type="button" data-agenda="tout">Agenda de la semaine</button>' : ""}
        <button class="bouton" type="button" data-pdf>Imprimer / PDF</button></div></div>
      <div class="seances">${w.seances.map(seanceHTML).join("") || '<div class="carte"><p>Aucune séance programmée cette semaine.</p></div>'}</div>
      ${blocs ? `<h2>Informations</h2>${blocs}` : ""}`;
    main.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return;
      if ("pdf" in b.dataset) return window.print();
      const k = b.dataset.agenda; if (k === undefined) return;
      agenda(d, k === "tout" ? w.seances : [w.seances[+k]], `Agenda_${d.slug}_${w.fichier || "semaine"}.ics`);
    });
  }

  (B.page === "accueil" ? accueil : classe)();
})();
