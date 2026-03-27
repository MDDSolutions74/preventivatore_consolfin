// ─────────────────────────────────────────────────────────────
// CALCOLI.JS
// Tutte le funzioni di calcolo del preventivatore Quixi
// ─────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────
// UTILITÀ GENERALI
// ─────────────────────────────────────────────────────────────

// Formatta numero in italiano con 2 decimali
// es. 18014.69 → "18.014,69"
export const fmt = (n) =>
  new Intl.NumberFormat("it-IT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

// Restituisce colore e messaggio in base alla % di copertura TFR
// Usato nella barra TFR del form — solo dipendente privato
export const tfrStatus = (pct) => {
  if (pct >= 80)
    return {
      label: "Copertura eccellente — TAN vantaggioso",
      color: "#1A7A4A",
    };
  if (pct >= 50)
    return { label: "Copertura buona — TAN standard", color: "#C9A84C" };
  if (pct >= 20)
    return { label: "Copertura parziale — TAN moderato", color: "#E67E22" };
  return { label: "Copertura bassa — TAN maggiorato", color: "#C0392B" };
};

// ─────────────────────────────────────────────────────────────
// STEP 2 — CALCOLO TAN DINAMICO
//
// DIPENDENTE PUBBLICO
//   Nessun aggiustamento TFR — TAN base fisso
//   < 10 anni alla pensione → TAN base 4.0%
//   > 10 anni alla pensione → TAN base 4.5%
//
// DIPENDENTE PRIVATO
//   TAN base 4.0% + aggiustamento indice TFR/montante
//   indice < 0.30    → +2.0 + indice
//   indice 0.30-0.70 → +1.5 + (indice / 2)
//   indice > 0.70    → +0.5 fisso
//
// PENSIONATO
//   Nessun aggiustamento TFR — TAN base fisso 4.0%
// ─────────────────────────────────────────────────────────────

// Calcola aggiustamento TAN per dipendente privato
// in base all'indice TFR/montante (decimale 0-1)
// Funzione interna — non esportata
const calcolaAggiustamento = (indice) => {
  if (indice < 0.3) {
    return {
      valore: 2.0 + indice,
      fasciaLabel: `Indice ${(indice * 100).toFixed(0)}% < 30% — rischio elevato`,
    };
  }
  if (indice <= 0.7) {
    return {
      valore: 1.5 + indice / 2,
      fasciaLabel: `Indice ${(indice * 100).toFixed(0)}% tra 30%-70% — rischio standard`,
    };
  }
  return {
    valore: 0.5,
    fasciaLabel: `Indice ${(indice * 100).toFixed(0)}% > 70% — rischio basso`,
  };
};

// Funzione principale calcolo TAN
// categoria:    "pubblico" | "privato" | "pensionato"
// tfrPct:       % TFR/montante (0-100) — solo per privato
// dataPensione: Date object — solo per pubblico
export const calcolaTAN = (categoria, tfrPct, dataPensione = null) => {
  // ── 1. Anni mancanti alla pensione (solo pubblico) ──────────
  let anniAPensione = null;
  if (categoria === "pubblico" && dataPensione) {
    const diff = new Date(dataPensione) - new Date();
    anniAPensione = diff / (1000 * 60 * 60 * 24 * 365.25);
  }

  // ── 2. TAN base per categoria ────────────────────────────────
  let tanBase;
  let tanBaseLabel;

  if (categoria === "pubblico") {
    if (anniAPensione !== null && anniAPensione <= 10) {
      tanBase = 4.0;
      tanBaseLabel = `Dip. pubblico — pensione tra ${anniAPensione.toFixed(1)} anni (< 10) → TAN agevolato 4.0%`;
    } else {
      tanBase = 4.5;
      tanBaseLabel = `Dip. pubblico — pensione tra ${anniAPensione?.toFixed(1) ?? "?"} anni (> 10) → TAN base 4.5%`;
    }
  } else if (categoria === "privato") {
    tanBase = 4.0;
    tanBaseLabel = "Dipendente privato → TAN base 4.0%";
  } else {
    tanBase = 4.0;
    tanBaseLabel = "Pensionato INPS → TAN base 4.0%";
  }

  // ── 3. Aggiustamento TFR ─────────────────────────────────────
  // Solo per privato — pubblico e pensionato hanno aggiustamento 0
  const indice = tfrPct / 100;

  let aggiust;
  if (categoria === "privato") {
    aggiust = calcolaAggiustamento(indice);
  } else {
    aggiust = {
      valore: 0.0,
      fasciaLabel:
        categoria === "pubblico"
          ? "Dipendente pubblico — nessun aggiustamento TFR"
          : "Pensionato INPS — nessun aggiustamento TFR",
    };
  }

  // ── 4. TAN finale arrotondato a 2 decimali ──────────────────
  const tanFinale = Math.round((tanBase + aggiust.valore) * 100) / 100;

  // ── 5. Messaggio personalizzato ─────────────────────────────
  let messaggio;
  if (categoria === "pubblico") {
    messaggio =
      anniAPensione !== null && anniAPensione <= 10
        ? `Pensione entro ${anniAPensione.toFixed(1)} anni — TAN agevolato ${tanBase.toFixed(2)}% senza aggiustamenti`
        : `Pensione oltre 10 anni — TAN base ${tanBase.toFixed(2)}% senza aggiustamenti`;
  } else if (categoria === "pensionato") {
    messaggio = `Pensionato INPS — rata trattenuta direttamente dall'INPS, rischio minimo`;
  } else {
    messaggio =
      indice > 0.7
        ? `TFR elevato — aggiustamento ridotto al minimo (+0.5 punti)`
        : indice >= 0.3
          ? `TFR nella norma — aggiustamento standard (+${(1.5 + indice / 2).toFixed(2)} punti)`
          : `TFR basso — aggiustamento elevato (+${(2.0 + indice).toFixed(2)} punti)`;
  }

  return {
    tanBase,
    tanBaseLabel,
    indice,
    aggiustamento: Math.round(aggiust.valore * 100) / 100,
    fasciaLabel: aggiust.fasciaLabel,
    tanFinale,
    anniAPensione,
    messaggio,
  };
};

// ─────────────────────────────────────────────────────────────
// PENSIONATI — Tabelle INPS Marzo 2026
//
// TAEG massimi per fascia d'età e classe di importo
// TAN di mercato per fascia d'età (per confronto)
// CPI solo polizza Caso Morte
// Età massima a fine piano: 85 anni
// ─────────────────────────────────────────────────────────────

// TAEG massimi tabella INPS marzo 2026 — modificabili
const TAEG_PENSIONATI = {
  fino59: { label: "fino a 59 anni", fino15k: 9.52, oltre15k: 7.68 },
  f60_64: { label: "60–64 anni", fino15k: 10.32, oltre15k: 8.48 },
  f65_69: { label: "65–69 anni", fino15k: 11.52, oltre15k: 9.68 },
  f70_74: { label: "70–74 anni", fino15k: 12.22, oltre15k: 10.38 },
  f75_79: { label: "75–79 anni", fino15k: 12.92, oltre15k: 11.08 },
  oltre80: { label: "oltre 80 anni", fino15k: 13.62, oltre15k: 11.78 },
};

// TAN di mercato per fascia d'età pensionati
// Usato per il confronto con Consolfin nel riepilogo
const TAN_MERCATO_PENSIONATI = {
  fino59: { medio: 6.5, minimo: 5.9, label: "fino a 59 anni" },
  f60_64: { medio: 6.9, minimo: 6.2, label: "60–64 anni" },
  f65_69: { medio: 7.2, minimo: 6.6, label: "65–69 anni" },
  f70_74: { medio: 7.8, minimo: 7.1, label: "70–74 anni" },
  f75_79: { medio: 8.5, minimo: 7.9, label: "75–79 anni" },
  oltre80: { medio: 9.2, minimo: 8.5, label: "oltre 80 anni" },
};

// Commissioni altre finanziarie per pensionati — range 1%–5%
const COMM_MERCATO_PENSIONATI = { min: 1.0, max: 5.0 };

// Aliquota CPI per fascia d'età pensionati
// Cresce con l'età per il maggior rischio attuariale
const CPI_PENSIONATI = {
  fino59: 0.05,
  f60_64: 0.06,
  f65_69: 0.07,
  f70_74: 0.1,
  f75_79: 0.12,
  oltre80: 0.15,
};

// Età massima consentita a fine piano
const ETA_MAX_PENSIONATO = 85;

// Determina la fascia d'età del pensionato
export const getFasciaPensionato = (eta) => {
  if (eta < 60) return "fino59";
  if (eta <= 64) return "f60_64";
  if (eta <= 69) return "f65_69";
  if (eta <= 74) return "f70_74";
  if (eta <= 79) return "f75_79";
  return "oltre80";
};

// Label leggibile della fascia
export const getLabelFasciaPensionato = (eta) => {
  const fascia = getFasciaPensionato(eta);
  return TAEG_PENSIONATI[fascia]?.label ?? "—";
};

// Calcola TAEG massimo per pensionato
// in base all'età e al capitale finanziato
export const calcolaTAEGMaxPensionato = (eta, capitale) => {
  const fascia = getFasciaPensionato(eta);
  const t = TAEG_PENSIONATI[fascia];
  if (!t) return 9.0;
  return capitale <= 15000 ? t.fino15k : t.oltre15k;
};

// Restituisce l'aliquota CPI corretta per età
export const getAliquotaCPIPensionato = (eta) => {
  const fascia = getFasciaPensionato(eta);
  return CPI_PENSIONATI[fascia] ?? 0.1;
};

// Restituisce i dati TAN di mercato per età
export const getTANMercatoPensionato = (eta) => {
  const fascia = getFasciaPensionato(eta);
  return (
    TAN_MERCATO_PENSIONATI[fascia] ?? { medio: 7.5, minimo: 6.5, label: "—" }
  );
};

// Restituisce le commissioni di mercato per pensionati
export const getCommMercatoPensionati = () => COMM_MERCATO_PENSIONATI;

// Verifica se il pensionato può accedere alla CQS
export const verificaEtaPensionato = (eta, durataAnni) => {
  const etaFinePiano = eta + durataAnni;
  const ok = etaFinePiano <= ETA_MAX_PENSIONATO;
  return {
    ok,
    etaFinePiano,
    etaMax: ETA_MAX_PENSIONATO,
    durataMaxAnni: ETA_MAX_PENSIONATO - eta,
    durataMaxMesi: (ETA_MAX_PENSIONATO - eta) * 12,
    messaggio: ok
      ? `A fine piano avrà ${etaFinePiano} anni — nei limiti (max ${ETA_MAX_PENSIONATO})`
      : `A fine piano avrebbe ${etaFinePiano} anni — supera il limite di ${ETA_MAX_PENSIONATO} anni`,
  };
};

// ─────────────────────────────────────────────────────────────
// STEP 3 — CALCOLO CAPITALE FINANZIATO E CPI
// ─────────────────────────────────────────────────────────────

// Calcola il capitale finanziato con ammortamento francese
export const calcolaCapitale = (rata, mesi, tan) => {
  const i = tan / 100 / 12;
  return (rata * (1 - Math.pow(1 + i, -mesi))) / i;
};

// Calcola gli interessi totali
export const calcolaInteressi = (montante, capitale) => {
  return montante - capitale;
};

// Calcola il premio CPI secondo il modello IFB
// Base = max(0, capitale - TFR)
// Premio = base × aliquota
export const calcolaCPI = (capitale, tfr, aliquota = 0.08) => {
  const base = Math.max(0, capitale - tfr);
  const premio = base * aliquota;
  return { base, premio };
};

// Calcola TAEG approssimato
// Nel modello Quixi la CPI non è a carico del cliente
export const calcolaTAEG = (tan) => {
  return tan + 0.3;
};

// Funzione principale step 3
export const calcolaStep3 = (dati) => {
  const { rata, durata, tfr, montante, tan, categoria, eta } = dati;

  const capitale = calcolaCapitale(rata, durata, tan);
  const interessi = calcolaInteressi(montante, capitale);

  // Aliquota CPI: per pensionato dipende dall'età
  const aliquotaCPI =
    categoria === "pensionato" && eta ? getAliquotaCPIPensionato(eta) : 0.08;

  const cpi = calcolaCPI(capitale, tfr, aliquotaCPI);
  const taeg = calcolaTAEG(tan);

  // CPI di mercato per confronto nello step 3
  const cpiPctMercato =
    {
      pubblico: 0.06,
      privato: 0.08,
      pensionato:
        categoria === "pensionato" && eta
          ? getAliquotaCPIPensionato(eta)
          : 0.07,
    }[categoria] ?? 0.08;

  const cpiMercato = montante * cpiPctMercato;
  const nettoMercato = capitale - cpiMercato;
  const vantaggioCliente = capitale - nettoMercato;

  return {
    capitale,
    interessi,
    cpiBase: cpi.base,
    cpiPremio: cpi.premio,
    aliquotaCPI,
    taeg,
    cpiMercato,
    nettoMercato,
    vantaggioCliente,
  };
};

// ─────────────────────────────────────────────────────────────
// STEP 4 — CESSIONE DEL CREDITO
// ─────────────────────────────────────────────────────────────

const CESSIONE_DEFAULT = {
  pubblico: 0.88,
  privato: 0.87,
  pensionato: 0.9,
};

export const calcolaStep4 = (dati, pctCessioneOverride = null) => {
  const { rata, durata, capitale, tan, cpiPremio, categoria } = dati;

  const pctCessione =
    pctCessioneOverride ?? CESSIONE_DEFAULT[categoria] ?? 0.87;
  const residuo = rata * (durata - 1);
  const incassoCessione = residuo * pctCessione;
  const incassoTotale = incassoCessione + rata;
  const costoFunding = capitale * (tan / 100 / 12);
  const gainLordo = incassoTotale - capitale;
  const gainNetto = gainLordo - cpiPremio - costoFunding;
  const pctGain = (gainNetto / (rata * durata)) * 100;

  return {
    pctCessione,
    residuo,
    incassoCessione,
    incassoTotale,
    costoFunding,
    gainLordo,
    gainNetto,
    pctGain,
  };
};

// ─────────────────────────────────────────────────────────────
// STEP 5 — COMMISSIONI MEDIATORE
// ─────────────────────────────────────────────────────────────

const TAEG_MEDIO_MERCATO = {
  pubblico: 6.5,
  privato: 9.0,
  pensionato: 7.5,
};

const TAEG_SOVRAPPREZZO = 1.5;
const SPLIT_MEDIATORE = 0.6;
const SPLIT_FINANZIARIA = 0.4;

export const calcolaTAEGMax = (categoria, eta = null, capitale = null) => {
  if (categoria === "pensionato" && eta !== null && capitale !== null) {
    return calcolaTAEGMaxPensionato(eta, capitale);
  }
  const taegMedio = TAEG_MEDIO_MERCATO[categoria] ?? 9.0;
  return taegMedio + TAEG_SOVRAPPREZZO;
};

export const calcolaTAEGConComm = (rata, mesi, capitaleNetto) => {
  if (capitaleNetto <= 0) return 999;

  let lo = 0.0001;
  let hi = 10;

  for (let j = 0; j < 200; j++) {
    const mid = (lo + hi) / 2;
    const pv = (rata * (1 - Math.pow(1 + mid, -mesi))) / mid;
    if (pv > capitaleNetto) lo = mid;
    else hi = mid;
  }

  return ((lo + hi) / 2) * 12 * 100;
};

export const calcolaStep5 = (dati, pctComm) => {
  const { rata, durata, montante, capitale, categoria, eta, gainNetto } = dati;

  const commTotale = montante * (pctComm / 100);
  const commMediatore = commTotale * SPLIT_MEDIATORE;
  const commFinanziaria = commTotale * SPLIT_FINANZIARIA;

  // ── Compensazione perdita cessione ──────────────────────────
  // Se il gain dalla cessione è negativo la perdita viene
  // assorbita dalla quota mediatore — la finanziaria è protetta
  const perdutaCessione = gainNetto < 0 ? Math.abs(gainNetto) : 0;
  const commMediatoreEffettiva = Math.max(0, commMediatore - perdutaCessione);
  const perdutaNonCoperta = Math.max(0, perdutaCessione - commMediatore);

  // ── Il modello è sostenibile se la perdita è coperta ────────
  const modelloSostenibile = perdutaNonCoperta === 0;

  const nettoCliente = capitale - commTotale;
  const taegEffettivo = calcolaTAEGConComm(rata, durata, nettoCliente);
  const taegMax = calcolaTAEGMax(categoria, eta ?? null, capitale);
  const taegOk = taegEffettivo <= taegMax;
  const taegSforato = taegEffettivo - taegMax;

  let loC = 0;
  let hiC = 30;
  for (let j = 0; j < 200; j++) {
    const midC = (loC + hiC) / 2;
    const nettoTest = capitale - (montante * midC) / 100;
    const taegTest = calcolaTAEGConComm(rata, durata, nettoTest);
    if (taegTest < taegMax) loC = midC;
    else hiC = midC;
  }

  const commMaxPct = Math.floor(((loC + hiC) / 2) * 100) / 100;
  const commMaxEuro = montante * (commMaxPct / 100);

  return {
    pctComm,
    commTotale,
    commMediatore, // quota originale 60%
    commMediatoreEffettiva, // quota dopo eventuale compensazione
    commFinanziaria, // quota finanziaria 40% — invariata
    perdutaCessione, // quanto il gain negativo ha eroso
    perdutaNonCoperta, // quanto non è stato coperto (modello in perdita)
    modelloSostenibile, // true se la perdita è stata assorbita
    nettoCliente,
    taegEffettivo,
    taegMax,
    taegOk,
    taegSforato,
    commMaxPct,
    commMaxEuro,
    taegMedioMercato: TAEG_MEDIO_MERCATO[categoria] ?? 9.0,
    taegSovrapprezzo: TAEG_SOVRAPPREZZO,
    splitMediatore: SPLIT_MEDIATORE,
    splitFinanziaria: SPLIT_FINANZIARIA,
  };
};

// ─────────────────────────────────────────────────────────────
// STEP 6 — RIEPILOGO FINALE
// Dati reali: Fiditalia, Santander, IBL Banca, ADV Finance 2025/2026
// ─────────────────────────────────────────────────────────────

const MERCATO_REALE = {
  pubblico: {
    label: "Dipendente Pubblico / Statale",
    tanMin: 4.7,
    tanMax: 6.49,
    taegMin: 6.17,
    taegMax: 6.71,
    cpiPct: 0.06,
    commPct: 0.12,
    istr: 400,
    fonte: "Santander, IBL Banca, Fiditalia 2026",
  },
  privato: {
    label: "Dipendente Privato",
    tanMin: 6.5,
    tanMax: 9.77,
    taegMin: 8.5,
    taegMax: 10.24,
    cpiPct: 0.08,
    commPct: 0.15,
    istr: 500,
    fonte: "Fiditalia, ADV Finance 2026",
  },
  pensionato: {
    label: "Pensionato INPS",
    tanMin: 5.44,
    tanMax: 8.15,
    taegMin: 7.02,
    taegMax: 8.74,
    cpiPct: 0.07,
    commPct: 0.13,
    istr: 400,
    fonte: "Santander, ADV Finance, Fiditalia 2026",
  },
};

export const calcolaRiepilogo = (dati) => {
  const {
    rata,
    durata,
    montante,
    nettoCliente,
    taegEffettivo,
    categoria,
    tan,
    eta,
  } = dati;

  const mercato = MERCATO_REALE[categoria];

  // ── Capitale mercato ─────────────────────────────────────────
  // Stessa rata e durata ma con il TAN medio di mercato
  // Per pensionati usa il TAN medio della fascia d'età
  let tanMedioMercato;
  if (categoria === "pensionato" && eta) {
    tanMedioMercato = getTANMercatoPensionato(eta).medio;
  } else {
    tanMedioMercato = (mercato.tanMin + mercato.tanMax) / 2;
  }

  const i = tanMedioMercato / 100 / 12;
  const capitaleMercato = (rata * (1 - Math.pow(1 + i, -durata))) / i;

  // ── CPI mercato ──────────────────────────────────────────────
  // CORREZIONE: la CPI nel mercato si calcola sul capitaleMercato
  // non sul montante — è una % del capitale finanziato
  const cpiPctMercato =
    categoria === "pensionato" && eta
      ? getAliquotaCPIPensionato(eta)
      : mercato.cpiPct;

  const cpiMercato = capitaleMercato * cpiPctMercato;

  // ── Commissioni mercato ──────────────────────────────────────
  // Le commissioni si calcolano sempre sul montante
  // Per pensionati range 1-5%, usiamo il medio (3%)
  const commPctMercato =
    categoria === "pensionato"
      ? (COMM_MERCATO_PENSIONATI.min + COMM_MERCATO_PENSIONATI.max) / 2 / 100
      : mercato.commPct;

  const commMercato = montante * commPctMercato;

  // ── Netto mercato ────────────────────────────────────────────
  // Capitale mercato meno i costi a carico del cliente
  const nettoMercato =
    capitaleMercato - cpiMercato - commMercato - mercato.istr;

  // ── Confronto TAN ────────────────────────────────────────────
  let tanMercatoMin, tanMercatoMax;
  if (categoria === "pensionato" && eta) {
    const tanDati = getTANMercatoPensionato(eta);
    tanMercatoMin = tanDati.minimo;
    tanMercatoMax = tanDati.medio;
  } else {
    tanMercatoMin = mercato.tanMin;
    tanMercatoMax = mercato.tanMax;
  }

  const tanRisparmioMin = tanMercatoMin - tan;
  const tanRisparmioMax = tanMercatoMax - tan;

  // ── Confronto TAEG ───────────────────────────────────────────
  const taegRisparmioMin = mercato.taegMin - taegEffettivo;
  const taegRisparmioMax = mercato.taegMax - taegEffettivo;

  // ── Vantaggio netto al cliente ───────────────────────────────
  const vantaggioNetto = nettoCliente - nettoMercato;

  // ── Risparmi analitici ───────────────────────────────────────
  // Il cliente Quixi non paga CPI — risparmia l'intera CPI mercato
  const risparmioCPI = cpiMercato;
  const risparmioComm = commMercato;
  const risparmioIstr = mercato.istr;
  const risparmioTotale = risparmioCPI + risparmioComm + risparmioIstr;

  // ── Info fascia pensionato ───────────────────────────────────
  const fasciaPensionato =
    categoria === "pensionato" && eta ? getFasciaPensionato(eta) : null;

  const fasciaLabel = fasciaPensionato
    ? (TAEG_PENSIONATI[fasciaPensionato]?.label ?? null)
    : null;

  const tanMercatoPensionato =
    categoria === "pensionato" && eta ? getTANMercatoPensionato(eta) : null;

  const commMercatoPensionato =
    categoria === "pensionato" ? COMM_MERCATO_PENSIONATI : null;

  return {
    mercato,
    capitaleMercato,
    cpiMercato,
    commMercato,
    nettoMercato,
    tanMercatoMin,
    tanMercatoMax,
    tanRisparmioMin,
    tanRisparmioMax,
    taegRisparmioMin,
    taegRisparmioMax,
    vantaggioNetto,
    risparmioCPI,
    risparmioComm,
    risparmioIstr,
    risparmioTotale,
    fasciaPensionato,
    fasciaLabel,
    tanMercatoPensionato,
    commMercatoPensionato,
    cpiPctMercato,
    commPctMercato,
  };
};
