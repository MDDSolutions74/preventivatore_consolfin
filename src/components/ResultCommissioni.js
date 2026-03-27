import { useState, useMemo } from "react";
import {
  Typography,
  Divider,
  Space,
  Row,
  Col,
  ConfigProvider,
  Select,
  theme,
} from "antd";
import {
  ArrowLeftOutlined,
  RightOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { fmt, calcolaStep5 } from "../utils/Calcoli";
import {
  GOLD, NAVY, MID, MUTED, STEPS,
  COMM_MIN, COMM_MAX, COMM_STEP,
  SPLIT_MEDIATORE, SPLIT_FINANZIARIA,
} from "../constants";
import "./resultCommissioni.css";

const { darkAlgorithm } = theme;
const { Title, Text }   = Typography;

// ─────────────────────────────────────────────────────────────
// COMPONENTI PICCOLI
// ─────────────────────────────────────────────────────────────

function StepBar({ activeStep }) {
  return (
    <div className="fmp-steps">
      {STEPS.map((nome, i) => (
        <div key={i} className={`fmp-step ${i === activeStep ? "active" : ""}`}>
          <div className="fmp-step-num">{i + 1}</div>
          <div className="fmp-step-label">{nome}</div>
        </div>
      ))}
    </div>
  );
}

// Card metrica con bordo colorato a sinistra
function MetricCard({ label, value, sub, color, accent }) {
  return (
    <div
      className="rcomm-metric-card"
      style={{ borderLeft: `4px solid ${accent || MID}` }}
    >
      <div className="rcomm-metric-label">{label}</div>
      <div className="rcomm-metric-value" style={{ color }}>{value}</div>
      {sub && <div className="rcomm-metric-sub">{sub}</div>}
    </div>
  );
}

// Riga split commissioni con dot colorato
// label:  descrizione
// pct:    percentuale da mostrare
// euro:   importo in €
// color:  colore del dot e dei valori
// sub:    testo piccolo sotto (opzionale)
function SplitRow({ label, pct, euro, color, sub }) {
  return (
    <div className="rcomm-split-row">
      <div className="rcomm-split-left">
        <span className="rcomm-split-dot" style={{ background: color }} />
        <div>
          <span className="rcomm-split-label">{label}</span>
          {sub && <div style={{ color: MUTED, fontSize: 11, marginTop: 2 }}>{sub}</div>}
        </div>
      </div>
      <div className="rcomm-split-right">
        <span className="rcomm-split-pct" style={{ color }}>{pct}%</span>
        <span className="rcomm-split-euro" style={{ color }}>€ {fmt(euro)}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPALE
// ─────────────────────────────────────────────────────────────

export default function ResultCommissioni({ dati, onBack, onProceed }) {

  // Genera le opzioni per il Select
  // da COMM_MIN a COMM_MAX con step COMM_STEP
  const opzioni = useMemo(() => {
    const opts    = [];
    const minInt  = Math.round(COMM_MIN  * 100);
    const maxInt  = Math.round(COMM_MAX  * 100);
    const stepInt = Math.round(COMM_STEP * 100);
    for (let v = minInt; v <= maxInt; v += stepInt) {
      const pct = v / 100;
      opts.push({ value: pct, label: `${pct.toFixed(2)}%` });
    }
    return opts;
  }, []);

  // Commissione selezionata — default 5%
  const [pctComm, setPctComm] = useState(5.0);

  // Calcola tutto — calcolaStep5 riceve anche gainNetto per la compensazione
  const r = calcolaStep5(dati, pctComm);

  // Colori e icona TAEG
  const taegColor = r.taegOk ? "#1A7A4A" : "#C0392B";
  const taegIcon  = r.taegOk
    ? <CheckCircleOutlined style={{ color: "#1A7A4A" }} />
    : <CloseCircleOutlined style={{ color: "#C0392B" }} />;

  // Label categoria
  const catLabel = {
    pubblico:   "Dipendente Pubblico / Statale",
    privato:    "Dipendente Privato",
    pensionato: "Pensionato INPS",
  }[dati.categoria];

  // Label fascia INPS pensionati — copre tutte le fasce
  const fasciaLabel = dati.categoria === "pensionato" && dati.eta
    ? dati.eta <  60 ? "fino a 59 anni"
    : dati.eta <= 64 ? "60–64 anni"
    : dati.eta <= 69 ? "65–69 anni"
    : dati.eta <= 74 ? "70–74 anni"
    : dati.eta <= 79 ? "75–79 anni"
    : "oltre 80 anni"
    : null;

  // TAEG max per pensionati — mostra il valore corretto per fascia e capitale
  const taegMaxINPS = dati.categoria === "pensionato" && dati.eta
    ? dati.eta <  60 ? (dati.capitale <= 15000 ? "9.52%"  : "7.68%")
    : dati.eta <= 64 ? (dati.capitale <= 15000 ? "10.32%" : "8.48%")
    : dati.eta <= 69 ? (dati.capitale <= 15000 ? "11.52%" : "9.68%")
    : dati.eta <= 74 ? (dati.capitale <= 15000 ? "12.22%" : "10.38%")
    : dati.eta <= 79 ? (dati.capitale <= 15000 ? "12.92%" : "11.08%")
    :                  (dati.capitale <= 15000 ? "13.62%" : "11.78%")
    : null;

  // Descrizione TAEG max
  const taegMaxSub = dati.categoria === "pensionato" && dati.eta
    ? `Tabella INPS — ${fasciaLabel} — ${taegMaxINPS} (capitale ${dati.capitale <= 15000 ? "≤" : ">"} 15.000€)`
    : `${r.taegMedioMercato}% medio mercato + ${r.taegSovrapprezzo}% sovrapprezzo`;

  // Colore quota mediatore — arancio se ridotta per compensazione
  const coloreMediatore = r.perdutaCessione > 0 ? "#E67E22" : GOLD;

  return (
    <ConfigProvider theme={{
      algorithm: darkAlgorithm,
      token: {
        colorPrimary:         GOLD,
        borderRadius:         10,
        colorBgContainer:     NAVY,
        colorText:            "#fff",
        colorTextPlaceholder: MUTED,
        colorBorder:          MID,
      },
    }}>
      <div className="fmp-root">

        {/* ── HEADER ── */}
        <div className="fmp-header">
          <div className="fmp-logo">Q</div>
          <div>
            <div className="fmp-header-title">Preventivatore CQS — Modello Quixi</div>
            <div className="fmp-header-sub">
              Cessione del Quinto Intelligente · Consolfin Financial × IFB Insurance
            </div>
          </div>
        </div>

        <div className="fmp-main">

          <StepBar activeStep={4} />

          {/* ── CARD SELEZIONE COMMISSIONE ── */}
          <div className="fmp-card" style={{ marginBottom: 16 }}>

            <Title level={4} style={{ color: "#fff", marginBottom: 4 }}>
              Commissioni Mediatore
            </Title>
            <Text style={{ color: MUTED, fontSize: 12 }}>
              Seleziona la percentuale — calcolata sul montante,
              split {(SPLIT_MEDIATORE * 100).toFixed(0)}% mediatore
              / {(SPLIT_FINANZIARIA * 100).toFixed(0)}% finanziaria
            </Text>

            <Divider style={{ borderColor: `${MID}88`, margin: "16px 0" }} />

            <div className="rcomm-select-wrap">

              <div className="rcomm-select-header">
                <div>
                  <div className="rcomm-select-title">
                    Percentuale commissione totale sul montante
                  </div>
                  <div className="rcomm-select-sub">
                    Min {COMM_MIN}% — Max {COMM_MAX}% — Step {COMM_STEP}%
                  </div>
                </div>
                <Select
                  value={pctComm}
                  onChange={setPctComm}
                  options={opzioni}
                  style={{ width: 110 }}
                  popupMatchSelectWidth={false}
                />
              </div>

              {/* Barra visiva */}
              <div className="rcomm-bar-wrap">
                <div
                  className="rcomm-bar-fill"
                  style={{
                    width:      `${((pctComm - COMM_MIN) / (COMM_MAX - COMM_MIN)) * 100}%`,
                    background: r.taegOk ? GOLD : "#C0392B",
                  }}
                />
              </div>

              <div className="rcomm-bar-labels">
                <span style={{ color: MUTED, fontSize: 11 }}>{COMM_MIN}%</span>
                <span style={{ color: GOLD, fontSize: 12, fontWeight: 700 }}>
                  Max applicabile: {r.commMaxPct.toFixed(2)}%
                </span>
                <span style={{ color: MUTED, fontSize: 11 }}>{COMM_MAX}%</span>
              </div>

              {/* Alert TAEG sforato */}
              {!r.taegOk && (
                <div className="rcomm-alert red">
                  <WarningOutlined style={{ marginRight: 8, flexShrink: 0 }} />
                  TAEG sforato di {r.taegSforato.toFixed(2)} punti —
                  riduci la commissione a massimo {r.commMaxPct.toFixed(2)}%
                  (€ {fmt(r.commMaxEuro)})
                </div>
              )}
              {r.taegOk && (
                <div className="rcomm-alert green">
                  <CheckCircleOutlined style={{ marginRight: 8, flexShrink: 0 }} />
                  TAEG nei limiti — commissione applicabile
                </div>
              )}

            </div>

          </div>

          {/* ── CARD RISULTATI ── */}
          <div className="fmp-card" style={{ marginBottom: 16 }}>

            <div className="rcomm-results-title">Risultati</div>

            <Row gutter={12} style={{ marginBottom: 16 }}>

              <Col xs={24} sm={12}>
                <MetricCard
                  label="Commissione totale"
                  value={`€ ${fmt(r.commTotale)}`}
                  sub={`${pctComm.toFixed(2)}% sul montante € ${fmt(dati.montante)}`}
                  color={GOLD}
                  accent={GOLD}
                />
              </Col>

              <Col xs={24} sm={12}>
                <MetricCard
                  label="Netto al cliente"
                  value={`€ ${fmt(r.nettoCliente)}`}
                  sub={`Capitale € ${fmt(dati.capitale)} − commissioni`}
                  color="#2E86C1"
                  accent="#2E86C1"
                />
              </Col>

              <Col xs={24} sm={12} style={{ marginTop: 12 }}>
                <MetricCard
                  label="TAEG effettivo"
                  value={`${r.taegEffettivo.toFixed(2)}%`}
                  sub={r.taegOk ? `Limite: ${r.taegMax.toFixed(2)}% ✓` : `Limite: ${r.taegMax.toFixed(2)}% — SFORATO`}
                  color={taegColor}
                  accent={taegColor}
                />
              </Col>

              <Col xs={24} sm={12} style={{ marginTop: 12 }}>
                <MetricCard
                  label="TAEG massimo consentito"
                  value={`${r.taegMax.toFixed(2)}%`}
                  sub={taegMaxSub}
                  color={MUTED}
                  accent={MID}
                />
              </Col>

            </Row>

            {/* ── SPLIT COMMISSIONI ── */}
            <div className="rcomm-split-box">
              <div className="rcomm-split-title">Distribuzione commissioni</div>

              {/* Mediatore — mostra valore effettivo se compensazione attiva */}
              <SplitRow
                label={`Mediatore (${(SPLIT_MEDIATORE * 100).toFixed(0)}%)`}
                pct={(SPLIT_MEDIATORE * 100).toFixed(0)}
                euro={r.commMediatoreEffettiva ?? r.commMediatore}
                color={coloreMediatore}
                sub={
                  r.perdutaCessione > 0
                    ? `Ridotta di € ${fmt(r.perdutaCessione)} per compensare la perdita dalla cessione`
                    : undefined
                }
              />

              {/* Finanziaria — invariata */}
              <SplitRow
                label={`Finanziaria (${(SPLIT_FINANZIARIA * 100).toFixed(0)}%)`}
                pct={(SPLIT_FINANZIARIA * 100).toFixed(0)}
                euro={r.commFinanziaria}
                color="#2E86C1"
              />

              {/* Avviso compensazione perdita cessione */}
              {r.perdutaCessione > 0 && (
                <div style={{
                  marginTop:    10,
                  padding:      "10px 14px",
                  background:   r.modelloSostenibile
                    ? "rgba(230,126,34,0.08)"
                    : "rgba(192,57,43,0.08)",
                  border: `1px solid ${r.modelloSostenibile
                    ? "rgba(230,126,34,0.3)"
                    : "rgba(192,57,43,0.3)"}`,
                  borderRadius: 8,
                  fontSize:     12,
                  color:        r.modelloSostenibile ? "#E67E22" : "#C0392B",
                  display:      "flex",
                  alignItems:   "flex-start",
                  gap:          8,
                }}>
                  <WarningOutlined style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    {r.modelloSostenibile ? (
                      <>
                        La cessione ha generato una perdita di <strong>€ {fmt(r.perdutaCessione)}</strong> —
                        coperta dalla quota mediatore.
                        Quota effettiva mediatore: <strong>€ {fmt(r.commMediatoreEffettiva)}</strong>
                      </>
                    ) : (
                      <>
                        La perdita dalla cessione (<strong>€ {fmt(r.perdutaCessione)}</strong>) supera
                        la quota mediatore (<strong>€ {fmt(r.commMediatore)}</strong>).
                        Perdita non coperta: <strong>€ {fmt(r.perdutaNonCoperta)}</strong> —
                        riduci la % di cessione o aumenta le commissioni.
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Barra split visiva */}
              <div className="rcomm-split-bar">
                <div style={{
                  width:        `${SPLIT_MEDIATORE * 100}%`,
                  background:   coloreMediatore,
                  height:       "100%",
                  borderRadius: "6px 0 0 6px",
                }} />
                <div style={{
                  width:        `${SPLIT_FINANZIARIA * 100}%`,
                  background:   "#2E86C1",
                  height:       "100%",
                  borderRadius: "0 6px 6px 0",
                }} />
              </div>

              <div className="rcomm-split-total">
                <span style={{ color: MUTED }}>Totale commissioni</span>
                <span style={{ color: GOLD, fontWeight: 800 }}>
                  € {fmt(r.commTotale)}
                </span>
              </div>
            </div>

            {/* ── BOX RIEPILOGO TAEG ── */}
            <div className="rcomm-taeg-box" style={{
              borderColor: r.taegOk ? "#1A7A4A44" : "#C0392B44",
              background:  r.taegOk ? "rgba(26,122,74,0.06)" : "rgba(192,57,43,0.06)",
            }}>

              <div className="rcomm-taeg-row">
                <span style={{ color: MUTED, fontSize: 13 }}>
                  TAEG effettivo con commissioni
                </span>
                <span style={{ color: taegColor, fontSize: 20, fontWeight: 800 }}>
                  {r.taegEffettivo.toFixed(2)}%
                </span>
              </div>

              <div className="rcomm-taeg-row">
                <span style={{ color: MUTED, fontSize: 13 }}>
                  TAEG massimo — {catLabel}
                  {fasciaLabel && ` (${fasciaLabel})`}
                </span>
                <span style={{ color: MUTED, fontSize: 16, fontWeight: 700 }}>
                  {r.taegMax.toFixed(2)}%
                </span>
              </div>

              <div className="rcomm-taeg-status">
                {taegIcon}
                <span style={{ color: taegColor, fontSize: 12, marginLeft: 8 }}>
                  {r.taegOk
                    ? `Nei limiti — margine residuo: ${(r.taegMax - r.taegEffettivo).toFixed(2)} punti`
                    : `Sforato di ${r.taegSforato.toFixed(2)} punti — riduci la commissione`
                  }
                </span>
              </div>

              {/* Info tabella INPS — solo pensionati */}
              {dati.categoria === "pensionato" && dati.eta && (
                <div style={{
                  marginTop:  10,
                  paddingTop: 10,
                  borderTop:  `1px solid ${MID}44`,
                  color:      MUTED,
                  fontSize:   11,
                }}>
                  TAEG max da tabella INPS marzo 2026 —
                  {` ${fasciaLabel}: ${taegMaxINPS}`}
                  {` (capitale ${dati.capitale <= 15000 ? "≤" : ">"} 15.000€)`}
                </div>
              )}

            </div>

          </div>

          {/* ── NAVIGAZIONE ── */}
          <Row gutter={12}>
            <Col xs={24} sm={8}>
              <button className="fmp-cta-back" onClick={onBack}>
                <Space><ArrowLeftOutlined /> Modifica cessione</Space>
              </button>
            </Col>
            <Col xs={24} sm={16}>
              <button
                className={`fmp-cta ${r.taegOk ? "enabled" : "disabled"}`}
                disabled={!r.taegOk}
                onClick={() => onProceed?.({
                  ...dati,
                  ...r,
                  pctComm,
                  rata:                    dati.rata,
                  durata:                  dati.durata,
                  montante:                dati.montante,
                  capitale:                dati.capitale,
                  tan:                     dati.tan,
                  cpiPremio:               dati.cpiPremio,
                  cpiBase:                 dati.cpiBase,
                  gainNetto:               dati.gainNetto,
                  gainLordo:               dati.gainLordo,
                  pctGain:                 dati.pctGain,
                  costoFunding:            dati.costoFunding,
                  incassoTotale:           dati.incassoTotale,
                  residuo:                 dati.residuo,
                  pctCessione:             dati.pctCessione,
                  categoria:               dati.categoria,
                  dataPensione:            dati.dataPensione,
                  tfr:                     dati.tfr,
                  eta:                     dati.eta,
                  commMediatoreEffettiva:  r.commMediatoreEffettiva,
                  perdutaCessione:         r.perdutaCessione,
                  perdutaNonCoperta:       r.perdutaNonCoperta,
                  modelloSostenibile:      r.modelloSostenibile,
                })}
              >
                <Space>
                  {r.taegOk
                    ? <>Vai al riepilogo finale <RightOutlined /></>
                    : "TAEG sforato — riduci la commissione"
                  }
                </Space>
              </button>
            </Col>
          </Row>

        </div>
      </div>
    </ConfigProvider>
  );
}