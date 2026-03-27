// Colori del tema Quixi
export const GOLD = "#C9A84C";
export const NAVY = "#0D1B2A";
export const MID = "#1B3A5C";
export const MUTED = "#8A9BB0";

// Opzioni durata finanziamento
export const DURATE = [
  { mesi: 24, label: "2 anni" },
  { mesi: 36, label: "3 anni" },
  { mesi: 48, label: "4 anni" },
  { mesi: 60, label: "5 anni" },
  { mesi: 72, label: "6 anni" },
  { mesi: 84, label: "7 anni" },
  { mesi: 96, label: "8 anni" },
  { mesi: 120, label: "10 anni" },
];

// Categorie professionali del richiedente
export const CATEGORIE = [
  { id: "pubblico", icon: "🏛", name: "Dip. Pubblico", sub: "Statale / Ente" },
  { id: "privato", icon: "🏢", name: "Dip. Privato", sub: "Azienda privata" },
  {
    id: "pensionato",
    icon: "🎖",
    name: "Pensionato",
    sub: "INPS / Ente prev.",
  },
];

// Nomi degli step del preventivatore
export const STEPS = [
  "Dati cliente",
  "TAN dinamico",
  "Capitale & CPI",
  "Cessione",
  "Cashback",
  "Confronto",
];

// ─────────────────────────────────────────────────────────────
// PARAMETRI COMMISSIONI MEDIATORE
// Queste variabili si possono cambiare in qualsiasi momento
// ─────────────────────────────────────────────────────────────

// TAEG medi di mercato per categoria
export const TAEG_MEDIO_MERCATO = {
  pubblico: 6.5,
  privato: 9.0,
  pensionato: 7.5,
};

// Punti percentuali aggiuntivi sopra il TAEG medio
// Questo definisce il TAEG massimo applicabile
export const TAEG_SOVRAPPREZZO = 1.5;

// Split commissioni: quanto va al mediatore e quanto alla finanziaria
export const SPLIT_MEDIATORE = 0.6; // 60% al mediatore
export const SPLIT_FINANZIARIA = 0.4; // 40% alla finanziaria

// Range commissioni applicabili sul montante
export const COMM_MIN = 2.0; // minimo 2%
export const COMM_MAX = 15.0; // massimo 15%
export const COMM_STEP = 0.15; // step 0.15%

// ─────────────────────────────────────────────────────────────
// PENSIONATI — Logica età e tabelle INPS
// ─────────────────────────────────────────────────────────────

// Costanti tabelle INPS marzo 2026 — modificabili
const TAEG_PENSIONATI = {
  fascia_65_69: { label: "65–69 anni", fino15k: 11.52, oltre15k: 9.68 },
  fascia_70_74: { label: "70–74 anni", fino15k: 12.22, oltre15k: 10.38 },
};

const CPI_PENSIONATI = {
  fascia_65_69: 0.07,
  fascia_70_74: 0.1,
};

const ETA_MAX_PENSIONATO = 85;

// Determina la fascia d'età del pensionato
// eta: età attuale in anni
// ritorna: "fascia_65_69" | "fascia_70_74" | null se fuori range
export const getFasciaPensionato = (eta) => {
  if (eta >= 65 && eta <= 69) return "fascia_65_69";
  if (eta >= 70 && eta <= 74) return "fascia_70_74";
  return null;
};

// Calcola TAEG massimo per pensionato
// in base all'età e al capitale finanziato
export const calcolaTAEGMaxPensionato = (eta, capitale) => {
  const fascia = getFasciaPensionato(eta);
  if (!fascia) return 9.0; // fuori range — usa default conservativo
  const t = TAEG_PENSIONATI[fascia];
  return capitale <= 15000 ? t.fino15k : t.oltre15k;
};

// Calcola aliquota CPI per pensionato in base all'età
export const getAliquotaCPIPensionato = (eta) => {
  const fascia = getFasciaPensionato(eta);
  if (!fascia) return 0.1; // fuori range — usa aliquota più alta
  return CPI_PENSIONATI[fascia];
};

// Verifica se il pensionato può accedere alla CQS
// età fine piano = età attuale + durata in anni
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
