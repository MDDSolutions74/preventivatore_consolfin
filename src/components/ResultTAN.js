import {
  Typography,
  Divider,
  Space,
  Row,
  Col,
  ConfigProvider,
  theme,
} from "antd";
import {
  ArrowLeftOutlined,
  RightOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { fmt, calcolaTAN } from "../utils/Calcoli";
import { GOLD, NAVY, MID, MUTED, STEPS } from "../constants";
import "./resultTAN.css";

const { darkAlgorithm } = theme;
const { Title, Text } = Typography;

// ─────────────────────────────────────────────────────────────
// DATI DI MERCATO PER CATEGORIA
// Fonte: osservatorio CQS 2025/2026
// Usati nella sezione confronto
// ─────────────────────────────────────────────────────────────
const MERCATO = {
  pubblico: {
    label: "Dipendente Pubblico / Statale",
    tanRange: "4.7% – 5.0%",
    taegRange: "6.2% – 6.5%",
    tanMedio: 4.85, // usato per calcolare il risparmio
  },
  privato: {
    label: "Dipendente Privato",
    tanRange: "6.5% – 6.7%",
    taegRange: "8.5% – 9.0%",
    tanMedio: 6.6,
  },
  pensionato: {
    label: "Pensionato INPS",
    tanRange: "5.5%",
    taegRange: "7.3% – 7.5%",
    tanMedio: 5.5,
  },
};

// ─────────────────────────────────────────────────────────────
// COMPONENTI PICCOLI
// ─────────────────────────────────────────────────────────────

// Barra step in cima — activeStep={1} = secondo step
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
      className="rtan-metric-card"
      style={{ borderLeft: `4px solid ${accent || MID}` }}
    >
      <div className="rtan-metric-label">{label}</div>
      <div className="rtan-metric-value" style={{ color }}>
        {value}
      </div>
      {sub && <div className="rtan-metric-sub">{sub}</div>}
    </div>
  );
}

// Riga della scomposizione TAN
function TanRow({ label, value, color, bold }) {
  return (
    <div className="rtan-row">
      <span
        className="rtan-row-label"
        style={{
          fontWeight: bold ? 700 : 400,
          color: bold ? "#fff" : MUTED,
        }}
      >
        {label}
      </span>
      <span
        className="rtan-row-value"
        style={{
          color,
          fontWeight: bold ? 700 : 400,
        }}
      >
        {value}
      </span>
    </div>
  );
}

// Riga dentro i box del confronto mercato
// voce:  descrizione a sinistra
// value: valore a destra
// color: colore del valore
function ConfrontoRiga({ voce, value, color }) {
  return (
    <div className="rtan-confronto-row">
      <span className="rtan-confronto-voce">{voce}</span>
      <span style={{ color, fontSize: 14, fontWeight: 700 }}>{value}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPALE
// dati:      oggetto con tutti i valori dallo step 1
// onBack:    torna allo step 1
// onProceed: va allo step 3 con i dati aggiornati + tan
// ─────────────────────────────────────────────────────────────

export default function ResultTAN({ dati, onBack, onProceed }) {
  // ── Calcolo TFR% — solo per dipendente privato ──────────────
  // Per pubblico e pensionato tfrPct è 0
  const tfrPct =
    dati.tfr && dati.montante
      ? Math.min(100, (dati.tfr / dati.montante) * 100)
      : 0;

  // ── Calcola TAN dinamico ─────────────────────────────────────
  // Passa categoria, % TFR e data pensione (solo per pubblico)
  const r = calcolaTAN(dati.categoria, tfrPct, dati.dataPensione);

  // ── Dati di mercato per la categoria corrente ────────────────
  const mercato = MERCATO[dati.categoria];

  // ── Label leggibile della categoria ─────────────────────────
  const catLabel = {
    pubblico: "Dipendente Pubblico",
    privato: "Dipendente Privato",
    pensionato: "Pensionato",
  }[dati.categoria];

  // ── Colore TAN finale in base al valore ─────────────────────
  const tanColor =
    r.tanFinale <= 4.5
      ? "#1A7A4A" // verde — ottimo
      : r.tanFinale <= 5.5
        ? GOLD // gold — buono
        : "#E67E22"; // arancio — standard

  // ── Colore aggiustamento ─────────────────────────────────────
  const aggiColor =
    r.aggiustamento <= 0.5
      ? "#1A7A4A"
      : r.aggiustamento <= 1.5
        ? GOLD
        : "#E67E22";

  // ── Anni a pensione formattati (solo pubblico) ───────────────
  const anniLabel =
    r.anniAPensione !== null
      ? `${r.anniAPensione.toFixed(1)} anni alla pensione`
      : null;

  // ── TAEG stimato Quixi ───────────────────────────────────────
  const taegQuixi = (r.tanFinale + 0.3).toFixed(2);

  // ── Risparmio TAN rispetto al mercato ───────────────────────
  const risparmioTAN = mercato.tanMedio - r.tanFinale;

  return (
    <ConfigProvider
      theme={{
        algorithm: darkAlgorithm,
        token: {
          colorPrimary: GOLD,
          borderRadius: 10,
          colorBgContainer: NAVY,
          colorText: "#fff",
          colorTextPlaceholder: MUTED,
          colorBorder: MID,
        },
      }}
    >
      <div className="fmp-root">
        {/* ── HEADER ── */}
        <div className="fmp-header">
          <div className="fmp-logo">Q</div>
          <div>
            <div className="fmp-header-title">
              Preventivatore CQS — Modello Quixi
            </div>
            <div className="fmp-header-sub">
              Cessione del Quinto Intelligente · Consolfin Financial × IFB
              Insurance
            </div>
          </div>
        </div>

        <div className="fmp-main">
          {/* Step 2 = indice 1 */}
          <StepBar activeStep={1} />

          {/* ── RIEPILOGO DATI STEP 1 ── */}
          <div className="rtan-recap">
            <Text
              style={{
                color: MUTED,
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              Riepilogo dati inseriti
            </Text>

            <div className="rtan-recap-grid">
              <div className="rtan-recap-item">
                <span className="rtan-recap-label">Categoria</span>
                <span className="rtan-recap-val">{catLabel}</span>
              </div>

              <div className="rtan-recap-item">
                <span className="rtan-recap-label">Rata</span>
                <span className="rtan-recap-val">€ {dati.rata}</span>
              </div>

              <div className="rtan-recap-item">
                <span className="rtan-recap-label">Durata</span>
                <span className="rtan-recap-val">{dati.durata} mesi</span>
              </div>

              <div className="rtan-recap-item">
                <span className="rtan-recap-label">Montante</span>
                <span className="rtan-recap-val">€ {fmt(dati.montante)}</span>
              </div>

              {/* TFR — solo per privato */}
              {dati.categoria === "privato" && (
                <div className="rtan-recap-item">
                  <span className="rtan-recap-label">TFR</span>
                  <span className="rtan-recap-val">€ {fmt(dati.tfr)}</span>
                </div>
              )}

              {/* Anni pensione — solo per pubblico */}
              {dati.categoria === "pubblico" && anniLabel && (
                <div className="rtan-recap-item">
                  <span className="rtan-recap-label">Pensione</span>
                  <span
                    className="rtan-recap-val"
                    style={{ color: r.anniAPensione <= 10 ? "#1A7A4A" : GOLD }}
                  >
                    {anniLabel}
                  </span>
                </div>
              )}
              {/* Fascia età INPS — solo per pensionato */}
              {dati.categoria === "pensionato" && dati.eta && (
                <div className="rtan-recap-item">
                  <span className="rtan-recap-label">Età / Fascia INPS</span>
                  <span className="rtan-recap-val" style={{ color: GOLD }}>
                    {dati.eta} anni —{" "}
                    {dati.eta >= 65 && dati.eta <= 69
                      ? "fascia 65–69"
                      : dati.eta >= 70 && dati.eta <= 74
                        ? "fascia 70–74"
                        : "fuori tabella"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ── CARD TAN ── */}
          <div className="fmp-card">
            <Title level={4} style={{ color: "#fff", marginBottom: 4 }}>
              Il tuo TAN Dinamico Quixi
            </Title>
            <Text style={{ color: MUTED, fontSize: 12 }}>
              Calcolato su categoria professionale
              {dati.categoria === "privato" &&
                ` e copertura TFR (${tfrPct.toFixed(0)}%)`}
              {dati.categoria === "pubblico" && anniLabel && ` e ${anniLabel}`}
              {dati.categoria === "pensionato" &&
                dati.eta &&
                ` — ${dati.eta} anni, fascia ${
                  dati.eta >= 65 && dati.eta <= 69 ? "65–69" : "70–74"
                }`}
            </Text>

            <Divider style={{ borderColor: `${MID}88`, margin: "16px 0" }} />

            {/* ── 3 METRICHE PRINCIPALI ── */}
            <Row gutter={12} style={{ marginBottom: 20 }}>
              <Col xs={24} sm={8}>
                <MetricCard
                  label="TAN Base"
                  value={`${r.tanBase.toFixed(2)}%`}
                  sub={r.tanBaseLabel}
                  color={MUTED}
                  accent={MID}
                />
              </Col>

              <Col xs={24} sm={8}>
                <MetricCard
                  label="Aggiustamento"
                  value={`+${r.aggiustamento.toFixed(2)}%`}
                  sub={r.fasciaLabel}
                  color={aggiColor}
                  accent={aggiColor}
                />
              </Col>

              <Col xs={24} sm={8}>
                <MetricCard
                  label="TAN Finale Quixi"
                  value={`${r.tanFinale.toFixed(2)}%`}
                  sub="Applicato al contratto"
                  color={tanColor}
                  accent={tanColor}
                />
              </Col>
            </Row>

            {/* ── SCOMPOSIZIONE DETTAGLIATA ── */}
            <div className="rtan-breakdown">
              <div className="rtan-breakdown-title">Come è stato calcolato</div>

              <TanRow
                label={`TAN base — ${catLabel}`}
                value={`${r.tanBase.toFixed(2)}%`}
                color="#fff"
              />

              {/* Riga anni pensione — solo per pubblico */}
              {dati.categoria === "pubblico" && r.anniAPensione !== null && (
                <TanRow
                  label={`Anni alla pensione: ${r.anniAPensione.toFixed(1)}`}
                  value={
                    r.anniAPensione <= 10
                      ? "TAN agevolato 4.0%"
                      : "TAN standard 4.5%"
                  }
                  color={r.anniAPensione <= 10 ? "#1A7A4A" : GOLD}
                />
              )}

              {/* Riga TFR — solo per privato */}
              {dati.categoria === "privato" && (
                <TanRow
                  label={`Copertura TFR: ${tfrPct.toFixed(0)}% del montante`}
                  value={r.fasciaLabel}
                  color={aggiColor}
                />
              )}

              <TanRow
                label="Aggiustamento applicato"
                value={`+${r.aggiustamento.toFixed(2)}%`}
                color={aggiColor}
              />

              <div className="rtan-breakdown-divider" />

              <TanRow
                label="TAN Finale applicato al contratto"
                value={`${r.tanFinale.toFixed(2)}%`}
                color={tanColor}
                bold
              />
            </div>

            {/* ── MESSAGGIO PERSONALIZZATO ── */}
            <div className="rtan-message">
              <InfoCircleOutlined
                style={{
                  color: GOLD,
                  fontSize: 14,
                  marginRight: 8,
                  flexShrink: 0,
                }}
              />
              <span style={{ color: GOLD, fontSize: 13 }}>{r.messaggio}</span>
            </div>

            {/* ── CONFRONTO CON MERCATO PER CATEGORIA ── */}
            <div className="rtan-confronto">
              <div className="rtan-confronto-title">
                Confronto con il mercato — {mercato.label}
              </div>

              <Row gutter={12}>
                {/* Box mercato */}
                <Col xs={12}>
                  <div className="rtan-confronto-box mercato">
                    <div className="rtan-confronto-label">Mercato attuale</div>

                    <ConfrontoRiga
                      voce="TAN medio"
                      value={mercato.tanRange}
                      color="#C0392B"
                    />
                    <ConfrontoRiga
                      voce="TAEG medio"
                      value={mercato.taegRange}
                      color="#C0392B"
                    />

                    <div className="rtan-confronto-sub">
                      Fonte: osservatorio CQS 2026
                    </div>
                  </div>
                </Col>

                {/* Box Quixi */}
                <Col xs={12}>
                  <div className="rtan-confronto-box quixi">
                    <div className="rtan-confronto-label">Modello Quixi</div>

                    <ConfrontoRiga
                      voce="TAN"
                      value={`${r.tanFinale.toFixed(2)}%`}
                      color={tanColor}
                    />
                    <ConfrontoRiga
                      voce="TAEG stimato"
                      value={`${taegQuixi}%`}
                      color={tanColor}
                    />

                    <div
                      className="rtan-confronto-sub"
                      style={{ color: risparmioTAN > 0 ? "#1A7A4A" : MUTED }}
                    >
                      {risparmioTAN > 0
                        ? `~${risparmioTAN.toFixed(2)}% in meno sul TAN`
                        : "In linea con il mercato"}
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          {/* ── NAVIGAZIONE ── */}
          <Row gutter={12} style={{ marginTop: 8 }}>
            <Col xs={24} sm={8}>
              <button className="fmp-cta-back" onClick={onBack}>
                <Space>
                  <ArrowLeftOutlined /> Modifica dati
                </Space>
              </button>
            </Col>
            <Col xs={24} sm={16}>
              <button
                className="fmp-cta enabled"
                onClick={() => onProceed?.({ ...dati, tan: r.tanFinale })}
              >
                <Space>
                  Calcola Capitale e CPI <RightOutlined />
                </Space>
              </button>
            </Col>
          </Row>
        </div>
      </div>
    </ConfigProvider>
  );
}
