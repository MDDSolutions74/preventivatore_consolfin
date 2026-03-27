import {
  Typography,
  Divider,
  Space,
  Row,
  Col,
  ConfigProvider,
  Progress,
  theme,
} from "antd";
import {
  ArrowLeftOutlined,
  RightOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { fmt, calcolaStep3 } from "../utils/Calcoli";
import { GOLD, NAVY, MID, MUTED, STEPS } from "../constants";
import "./ResultCapitaleCPI.css";

const { darkAlgorithm } = theme;
const { Title, Text }   = Typography;

// ─────────────────────────────────────────────────────────────
// DATI DI MERCATO PER CATEGORIA
// Usati nella sezione confronto
// ─────────────────────────────────────────────────────────────
const MERCATO = {
  pubblico: {
    label:         "Dipendente Pubblico / Statale",
    taegRange:     "6.2% – 6.5%",
    cpiPctMercato: 0.06,
  },
  privato: {
    label:         "Dipendente Privato",
    taegRange:     "8.5% – 9.0%",
    cpiPctMercato: 0.08,
  },
  pensionato: {
    label:         "Pensionato INPS",
    taegRange:     "7.3% – 7.5%",
    // Per pensionato la CPI mercato dipende dall'età
    // viene calcolata dinamicamente sotto
    cpiPctMercato: 0.07,
  },
};

// ─────────────────────────────────────────────────────────────
// COMPONENTI PICCOLI
// ─────────────────────────────────────────────────────────────

function StepBar({ activeStep }) {
  return (
    <div className="fmp-steps">
      {STEPS.map((nome, i) => (
        <div
          key={i}
          className={`fmp-step ${i === activeStep ? "active" : ""}`}
        >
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
      className="rcpi-metric-card"
      style={{ borderLeft: `4px solid ${accent || MID}` }}
    >
      <div className="rcpi-metric-label">{label}</div>
      <div className="rcpi-metric-value" style={{ color }}>{value}</div>
      {sub && <div className="rcpi-metric-sub">{sub}</div>}
    </div>
  );
}

// Riga confronto mercato vs Quixi
function ConfrontoRiga({ label, mercato, quixi, saving }) {
  return (
    <div className="rcpi-cfr-row">
      <div className="rcpi-cfr-label">{label}</div>
      <div className="rcpi-cfr-vals">
        {/* Valore mercato — rosso */}
        <div className="rcpi-cfr-box red">
          <CloseCircleOutlined style={{ fontSize: 11, marginRight: 4 }} />
          {mercato}
        </div>
        {/* Valore Quixi — verde */}
        <div className="rcpi-cfr-box green">
          <CheckCircleOutlined style={{ fontSize: 11, marginRight: 4 }} />
          {quixi}
        </div>
      </div>
      {saving && <div className="rcpi-cfr-saving">{saving}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPALE
// ─────────────────────────────────────────────────────────────

export default function ResultCapitaleCPI({ dati, onBack, onProceed }) {

  // Esegue tutti i calcoli dello step 3
  // calcolaStep3 ora gestisce automaticamente l'aliquota CPI
  // per i pensionati in base all'età
  const r = calcolaStep3(dati);

  // Dati di mercato per la categoria corrente
  const mercato = MERCATO[dati.categoria];

  // CPI mercato per pensionato — dipende dall'età
  // per gli altri usa la % fissa del mercato
  const cpiPctMercatoEffettiva = dati.categoria === "pensionato" && dati.eta
    ? (dati.eta >= 65 && dati.eta <= 69 ? 0.07 : 0.10)
    : mercato.cpiPctMercato;

  // Nel mercato la CPI è calcolata sul montante
  const cpiMercato   = dati.montante * cpiPctMercatoEffettiva;
  const nettoMercato = r.capitale - cpiMercato;

  // Vantaggio netto al cliente
  const vantaggioNetto = r.capitale - nettoMercato;

  // Risparmio CPI — cliente Quixi non paga nulla
  const risparmioCPI = cpiMercato;

  // Percentuale capitale sul montante
  const pctCapitale = (r.capitale / dati.montante) * 100;

  // Percentuale TFR sul capitale — solo per privato
  const pctTFR = dati.tfr
    ? Math.min(100, (dati.tfr / r.capitale) * 100)
    : 0;

  // TAEG stimato Quixi
  const taegQuixi = (dati.tan + 0.3).toFixed(2);

  // Label fascia pensionato
  const fasciaLabel = dati.categoria === "pensionato" && dati.eta
    ? dati.eta >= 65 && dati.eta <= 69
      ? "fascia 65–69 anni"
      : "fascia 70–74 anni"
    : null;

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

          {/* Step 3 = indice 2 */}
          <StepBar activeStep={2} />

          {/* ── CARD CAPITALE ── */}
          <div className="fmp-card" style={{ marginBottom: 16 }}>

            <Title level={4} style={{ color: "#fff", marginBottom: 4 }}>
              Capitale Finanziato & CPI
            </Title>
            <Text style={{ color: MUTED, fontSize: 12 }}>
              Con TAN {dati.tan.toFixed(2)}% — Formula ammortamento francese
              {fasciaLabel && ` — ${fasciaLabel}`}
            </Text>

            <Divider style={{ borderColor: `${MID}88`, margin: "16px 0" }} />

            {/* ── 4 METRICHE ── */}
            <Row gutter={12} style={{ marginBottom: 20 }}>

              {/* Capitale finanziato */}
              <Col xs={24} sm={12}>
                <MetricCard
                  label="Capitale Finanziato"
                  value={`€ ${fmt(r.capitale)}`}
                  sub="Netto erogato al cliente — 100%"
                  color={GOLD}
                  accent={GOLD}
                />
              </Col>

              {/* Interessi totali */}
              <Col xs={24} sm={12}>
                <MetricCard
                  label="Interessi Totali"
                  value={`€ ${fmt(r.interessi)}`}
                  sub={`TAN ${dati.tan.toFixed(2)}% su ${dati.durata} mesi`}
                  color="#2E86C1"
                  accent="#2E86C1"
                />
              </Col>

              {/* Premio CPI — aliquota variabile per pensionati */}
              <Col xs={24} sm={12} style={{ marginTop: 12 }}>
                <MetricCard
                  label="Premio CPI — Pagato da Consolfin"
                  value={`€ ${fmt(r.cpiPremio)}`}
                  sub={
                    dati.categoria === "pensionato" && dati.eta
                      ? `Polizza Caso Morte — ${(r.aliquotaCPI * 100).toFixed(0)}% su € ${fmt(r.cpiBase)} (${fasciaLabel})`
                      : `8% su € ${fmt(r.cpiBase)} (capitale − TFR)`
                  }
                  color="#6A1B9A"
                  accent="#6A1B9A"
                />
              </Col>

              {/* TAEG contratto */}
              <Col xs={24} sm={12} style={{ marginTop: 12 }}>
                <MetricCard
                  label="TAEG Contratto"
                  value={`${taegQuixi}%`}
                  sub="Solo TAN + spese minime — CPI esclusa"
                  color="#1A7A4A"
                  accent="#1A7A4A"
                />
              </Col>

            </Row>

            {/* ── COMPOSIZIONE MONTANTE ── */}
            <div className="rcpi-composition">
              <div className="rcpi-comp-title">
                Composizione del montante € {fmt(dati.montante)}
              </div>

              {/* Barra capitale */}
              <div className="rcpi-comp-row">
                <span className="rcpi-comp-label">Capitale al cliente</span>
                <div className="rcpi-comp-bar-wrap">
                  <Progress
                    percent={parseFloat(pctCapitale.toFixed(1))}
                    strokeColor={GOLD}
                    trailColor={`${MID}44`}
                    showInfo={false}
                    size={["100%", 10]}
                  />
                </div>
                <span className="rcpi-comp-val" style={{ color: GOLD }}>
                  {pctCapitale.toFixed(0)}%
                </span>
              </div>

              {/* Barra interessi */}
              <div className="rcpi-comp-row">
                <span className="rcpi-comp-label">Interessi (TAN)</span>
                <div className="rcpi-comp-bar-wrap">
                  <Progress
                    percent={parseFloat((100 - pctCapitale).toFixed(1))}
                    strokeColor="#2E86C1"
                    trailColor={`${MID}44`}
                    showInfo={false}
                    size={["100%", 10]}
                  />
                </div>
                <span className="rcpi-comp-val" style={{ color: "#2E86C1" }}>
                  {(100 - pctCapitale).toFixed(0)}%
                </span>
              </div>

              {/* Barra TFR — solo per privato */}
              {dati.categoria === "privato" && dati.tfr > 0 && (
                <div className="rcpi-comp-row">
                  <span className="rcpi-comp-label">TFR / Capitale</span>
                  <div className="rcpi-comp-bar-wrap">
                    <Progress
                      percent={parseFloat(pctTFR.toFixed(1))}
                      strokeColor="#1A7A4A"
                      trailColor={`${MID}44`}
                      showInfo={false}
                      size={["100%", 10]}
                    />
                  </div>
                  <span className="rcpi-comp-val" style={{ color: "#1A7A4A" }}>
                    {pctTFR.toFixed(0)}%
                  </span>
                </div>
              )}

            </div>

          </div>

          {/* ── CARD CONFRONTO CON MERCATO ── */}
          <div className="fmp-card" style={{ marginBottom: 16 }}>

            {/* Header con badge vantaggio */}
            <div className="rcpi-cfr-header">
              <div>
                <Title level={5} style={{ color: "#fff", margin: 0 }}>
                  Confronto con il mercato
                </Title>
                <Text style={{ color: MUTED, fontSize: 12 }}>
                  {mercato.label} — stesso cliente, stessa rata
                  {fasciaLabel && ` — ${fasciaLabel}`}
                </Text>
              </div>

              {/* Badge vantaggio totale */}
              <div className="rcpi-saving-badge">
                <div style={{ fontSize: 10, color: "#1A7A4A" }}>VANTAGGIO</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#1A7A4A" }}>
                  € {fmt(vantaggioNetto)}
                </div>
                <div style={{ fontSize: 10, color: "#1A7A4A" }}>in più al cliente</div>
              </div>
            </div>

            <Divider style={{ borderColor: `${MID}88`, margin: "12px 0" }} />

            {/* Riga netto al cliente */}
            <ConfrontoRiga
              label="Netto al cliente"
              mercato={`€ ${fmt(nettoMercato)}`}
              quixi={`€ ${fmt(r.capitale)}`}
              saving={`+€ ${fmt(vantaggioNetto)}`}
            />

            {/* Riga CPI */}
            <ConfrontoRiga
              label="Premio CPI"
              mercato={
                `€ ${fmt(cpiMercato)} — ${(cpiPctMercatoEffettiva * 100).toFixed(0)}% sul montante, a carico cliente` +
                (fasciaLabel ? ` (${fasciaLabel})` : "")
              }
              quixi={`€ ${fmt(r.cpiPremio)} — paga Consolfin`}
              saving={`Cliente risparmia € ${fmt(risparmioCPI)}`}
            />

            {/* Riga TAEG */}
            <ConfrontoRiga
              label="TAEG"
              mercato={mercato.taegRange}
              quixi={`${taegQuixi}%`}
              saving={`~${(parseFloat(mercato.taegRange.split("–")[0]) - parseFloat(taegQuixi)).toFixed(1)} punti in meno`}
            />

            {/* Info specifica per pensionati */}
            {dati.categoria === "pensionato" && (
              <div style={{
                marginTop: 12,
                padding: "10px 14px",
                background: "rgba(201,168,76,0.06)",
                border: "1px solid rgba(201,168,76,0.2)",
                borderRadius: 8,
                color: MUTED,
                fontSize: 11,
              }}>
                Per i pensionati è obbligatoria solo la polizza Caso Morte.
                Il costo varia con l'età secondo le tabelle attuariali INPS 2026.
                Età massima a fine piano: 85 anni.
              </div>
            )}

          </div>

          {/* ── NAVIGAZIONE ── */}
          <Row gutter={12}>
            <Col xs={24} sm={8}>
              <button className="fmp-cta-back" onClick={onBack}>
                <Space><ArrowLeftOutlined /> Modifica TAN</Space>
              </button>
            </Col>
            <Col xs={24} sm={16}>
              <button
                className="fmp-cta enabled"
                onClick={() => onProceed?.({ ...dati, ...r })}
              >
                <Space>Calcola la Cessione del Credito <RightOutlined /></Space>
              </button>
            </Col>
          </Row>

        </div>
      </div>
    </ConfigProvider>
  );
}