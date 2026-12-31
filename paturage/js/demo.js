/* Données de démonstration (bouton Réglages → Charger une démo), comme dans la v8. */
import { addDays, todayISO } from "./util.js";
import { OUT } from "./domain.js";

export function demoRecords() {
  const t = todayISO(), now = Date.now();
  const st = (r) => Object.assign(r, { updatedAt: now, deleted: false });
  const cats = [["adulte", "Adulte", 0.7], ["jument_suitee", "Jument suitée", 1.2], ["demi_trait", "Demi-trait", 0.8], ["trait", "Trait", 1.0], ["jeune", "Jeune", 0.9]]
    .map(([id, name, ugb]) => st({ id, name, ugb }));
  const lots = [["demo_jum", "Juments", "#6D4AB0"], ["demo_tra", "Traits", "#0E7C86"], ["demo_jeu", "Jeunes", "#B83280"], ["demo_pon", "Poneys", "#5A6473"]]
    .map(([id, name, color]) => st({ id, name, color, archived: false }));
  const y0 = addDays(t, -205);
  const comps = [
    st({ id: "demo_jum@" + y0, lotId: "demo_jum", eff: y0, items: { jument_suitee: 4, adulte: 5 } }),
    st({ id: "demo_tra@" + y0, lotId: "demo_tra", eff: y0, items: { trait: 6 } }),
    st({ id: "demo_jeu@" + y0, lotId: "demo_jeu", eff: y0, items: { jeune: 5 } }),
    st({ id: "demo_pon@" + y0, lotId: "demo_pon", eff: y0, items: { adulte: 4 } })
  ];
  const plan = {
    demo_jum: [["COTEAU NORD_3", 0], ["COTEAU NORD_12", 14], ["CLOS DU JONC_60", 31], ["LANDE_52", 52], ["SAULAIE_103", 80], ["NORD_128", 101], ["QG_95", 130], ["COTEAU NORD_3", 158], ["PYLONE_72", 178], ["COTEAU NORD_7", 200]],
    demo_tra: [["SAULAIE_32", 10], ["KERVITO_80", 40], ["LANDE_55", 75], ["QG_92", 110], ["SAULAIE_45", 150], ["SAULAIE_41", 193]],
    demo_jeu: [["KERVITO_78", 20], ["PYLONE_74", 60], ["NORD_131", 95], ["CLOS DU JONC_65", 140], ["KERVITO_86", 172], ["KERVITO_83", 203]],
    demo_pon: [["LANDE_50", 0], ["QG_99", 60], ["NORD_134", 120], [OUT, 196]]
  };
  const moves = [];
  let seq = 1;
  for (const lotId in plan) for (const [to, d] of plan[lotId]) moves.push(st({ id: "demo_mv" + seq, lotId, date: addDays(y0, d), to, createdAt: seq++ }));
  /* Foin simulé sur 18 mois : rentrées l'été (foin + enrubanné), distributions l'hiver dernier,
     pendant une sécheresse d'août et cet hiver. Chaque round-baller est pris dans le lot de fauche
     le plus ancien encore en stock (1 sur 4 en enrubanné s'il en reste). */
  const y = +t.slice(0, 4), D = (n) => addDays(t, n);
  const stocks = [
    [-560, "enrubanne", y - 1, 25], [-545, "foin", y - 1, 80], [-530, "foin", y - 1, 40],
    [-190, "enrubanne", y, 18], [-180, "foin", y, 60], [-170, "foin", y, 45]
  ].map(([d, type, year, n], i) => st({ id: "demo_st" + i, date: D(d), type, year, n, createdAt: seq++ }));
  const left = {};
  for (const r of stocks) left[r.type + r.year] = (left[r.type + r.year] || 0) + r.n;
  const periods = [
    [-405, -275, { demo_jum: 3, demo_tra: 3, demo_jeu: 5, demo_pon: 6 }],
    [-150, -115, { demo_jum: 5, demo_tra: 5 }],
    [-37, 0, { demo_jum: 3, demo_tra: 3, demo_pon: 4, demo_jeu: 6 }]
  ];
  const days = [];
  periods.forEach(([from, to, every]) => Object.entries(every).forEach(([lotId, k], j) => { for (let d = from + j; d <= to; d += k) days.push([d, lotId]); }));
  days.sort((p, q) => p[0] - q[0]);
  const foins = [];
  days.forEach(([d, lotId], i) => {
    const date = D(d), open = (type) => stocks.filter((r) => r.type === type && r.date <= date && left[type + r.year] > 0).map((r) => r.year).sort()[0];
    let type = i % 4 === 3 ? "enrubanne" : "foin", year = open(type);
    if (year === undefined) { type = type === "foin" ? "enrubanne" : "foin"; year = open(type); }
    if (year === undefined) return;
    left[type + year]--;
    foins.push(st({ id: "demo_fo" + i, lotId, date, type, year, createdAt: seq++ }));
  });
  return { lots, cats, comps, moves, foins, stocks };
}
