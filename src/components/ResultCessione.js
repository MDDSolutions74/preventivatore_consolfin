import { useState } from "react";
import {
  Typography,
  Divider,
  Space,
  Row,
  Col,
  ConfigProvider,
  Slider,
  InputNumber,
  theme,
} from "antd";
import { ArrowLeftOutlined, RightOutlined } from "@ant-design/icons";
import { fmt, calcolaStep4 } from "../utils/Calcoli";
import { GOLD, NAVY, MID, MUTED, STEPS } from "../constants";
import "./resultCessione.css";

const { darkAlgorithm } = theme;
const { Title, Text } = Typography;

// ── Barra step ───────────────────────────────────────────────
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

// ── Card singola metrica ─────────────────────────────────────
function MetricCard({ label, value, sub, color, accent }) {
  return (
    <div
      className="rcess-metric-card"
      style={{ borderLeft: `4px solid ${accent || MID}` }}
    >
      <div className="rcess-metric-label">{label}</div>
      <div className="rcess-metric-value" style={{ color }}>
        {value}
      </div>
      {sub && <div className="rcess-metric-sub">{sub}</div>}
    </div>
  );
}

// ── Riga del flusso di cassa ─────────────────────────────────
function FlussoRiga({ label, valore, color, isTotale }) {
  const positivo = valore >= 0;
  return (
    <div className={`rcess-flusso-row ${isTotale ? "totale" : ""}`}>
      <span className="rcess-flusso-label">{label}</span>
      <span className="rcess-flusso-val" style={{ color }}>
        {positivo ? "+" : "−"} € {fmt(Math.abs(valore))}
      </span>
    </div>
  );
}

// ── Componente principale ────────────────────────────────────
export default function ResultCessione({ dati, onBack, onProceed }) {
  // Percentuale cessione — modificabile dall'utente
  // Partiamo dalla percentuale base della categoria
  // pubblico 88%, privato 87%, pensionato 90%
  const BASE = { pubblico: 88, privato: 87, pensionato: 90 };
  const [pctCess, setPctCess] = useState(BASE[dati.categoria] ?? 87);

  // calcolaStep4 ora riceve anche la percentuale scelta dall'utente
  // la passiamo come secondo argomento
  const r = calcolaStep4(dati, pctCess / 100);

  // Colore gain netto in base al valore
  const gainColor =
    r.gainNetto > 1000
      ? "#1A7A4A"
      : r.gainNetto > 300
        ? GOLD
        : r.gainNetto > 0
          ? "#E67E22"
          : "#C0392B";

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
          <StepBar activeStep={3} />

          {/* ── CARD CESSIONE ── */}
          <div className="fmp-card" style={{ marginBottom: 16 }}>
            <Title level={4} style={{ color: "#fff", marginBottom: 4 }}>
              Cessione del Credito
            </Title>
            <Text style={{ color: MUTED, fontSize: 12 }}>
              Consolfin cede il credito dopo la prima rata. Quanto rimane dopo
              aver coperto funding e CPI?
            </Text>

            <Divider style={{ borderColor: `${MID}88`, margin: "16px 0" }} />

            {/* ── SLIDER PERCENTUALE CESSIONE ── */}
            {/* Questo è il controllo interattivo — tutto si ricalcola al volo */}
            <div className="rcess-slider-box">
              <div className="rcess-slider-header">
                <div>
                  <div className="rcess-slider-title">
                    Percentuale di cessione
                  </div>
                  <div className="rcess-slider-sub">
                    Muovi lo slider per simulare prezzi diversi del fondo
                    acquirente
                  </div>
                </div>
                {/* Input numerico affiancato allo slider */}
                <InputNumber
                  min={75}
                  max={95}
                  step={0.5}
                  value={pctCess}
                  onChange={(v) => v !== null && setPctCess(v)}
                  formatter={(v) => `${v}%`}
                  parser={(v) => parseFloat(v.replace("%", ""))}
                  style={{ width: 90 }}
                />
              </div>

              <Slider
                min={75}
                max={95}
                step={0.5}
                value={pctCess}
                onChange={setPctCess}
                tooltip={{ formatter: (v) => `${v}%` }}
                marks={{
                  75: "75%",
                  80: "80%",
                  85: { label: <span style={{ color: MUTED }}>85%</span> },
                  87: { label: <span style={{ color: GOLD }}>87%</span> },
                  90: { label: <span style={{ color: "#1A7A4A" }}>90%</span> },
                  95: "95%",
                }}
              />

              {/* Messaggio contestuale che cambia con lo slider */}
              <div
                className="rcess-slider-msg"
                style={{
                  color:
                    pctCess >= 90
                      ? "#1A7A4A"
                      : pctCess >= 87
                        ? GOLD
                        : pctCess >= 85
                          ? "#E67E22"
                          : "#C0392B",
                  borderColor:
                    pctCess >= 90
                      ? "#1A7A4A44"
                      : pctCess >= 87
                        ? `${GOLD}44`
                        : pctCess >= 85
                          ? "#E67E2244"
                          : "#C0392B44",
                  background:
                    pctCess >= 90
                      ? "rgba(26,122,74,0.07)"
                      : pctCess >= 87
                        ? "rgba(201,168,76,0.07)"
                        : pctCess >= 85
                          ? "rgba(230,126,34,0.07)"
                          : "rgba(192,57,43,0.07)",
                }}
              >
                {pctCess >= 90
                  ? `✓  ${pctCess}% — Ottimo. Tipico per pensionati INPS con volumi >5M€`
                  : pctCess >= 87
                    ? `✓  ${pctCess}% — Buono. Floor realistico negoziabile contrattualmente`
                    : pctCess >= 85
                      ? `⚠  ${pctCess}% — Accettabile ma il margine si stringe`
                      : `✗  ${pctCess}% — Basso. Il modello potrebbe non reggere`}
              </div>
            </div>

            <Divider style={{ borderColor: `${MID}44`, margin: "20px 0" }} />

            {/* ── 3 METRICHE ── */}
            <Row gutter={12} style={{ marginBottom: 20 }}>
              <Col xs={24} sm={8}>
                <MetricCard
                  label="Percentuale cessione"
                  value={`${pctCess}%`}
                  sub={`Residuo: € ${fmt(r.residuo)}`}
                  color="#2E86C1"
                  accent="#2E86C1"
                />
              </Col>
              <Col xs={24} sm={8}>
                <MetricCard
                  label="Incasso totale"
                  value={`€ ${fmt(r.incassoTotale)}`}
                  sub="Cessione + 1ª rata incassata"
                  color={GOLD}
                  accent={GOLD}
                />
              </Col>
              <Col xs={24} sm={8}>
                <MetricCard
                  label="Gain netto Consolfin"
                  value={`€ ${fmt(r.gainNetto)}`}
                  sub={`${r.pctGain.toFixed(1)}% sul montante`}
                  color={gainColor}
                  accent={gainColor}
                />
              </Col>
            </Row>

            {/* ── FLUSSO DI CASSA ── */}
            <div className="rcess-flusso">
              <div className="rcess-flusso-title">
                Flusso di cassa — dalla linea di credito alla cessione
              </div>
              <FlussoRiga
                label="Capitale erogato al cliente"
                valore={-dati.capitale}
                color="#C0392B"
              />
              <FlussoRiga
                label={`Costo funding 1 mese (TAN ${dati.tan.toFixed(2)}%)`}
                valore={-r.costoFunding}
                color="#E67E22"
              />
              <FlussoRiga
                label="Premio CPI pagato a IFB (al posto del cliente)"
                valore={-dati.cpiPremio}
                color="#6A1B9A"
              />
              <div className="rcess-flusso-sep" />
              <FlussoRiga
                label="Incasso dalla cessione del credito"
                valore={r.incassoTotale}
                color="#2E86C1"
              />
              <div className="rcess-flusso-sep" />
              <FlussoRiga
                label="Gain netto Consolfin"
                valore={r.gainNetto}
                color={gainColor}
                isTotale
              />
            </div>
          </div>

          {/* ── BOX COSTI A CARICO DI CONSOLFIN ── */}
          <div className="fmp-card rcess-info-box" style={{ marginBottom: 16 }}>
            <div className="rcess-info-title">
              Costi sostenuti da Consolfin — non addebitati al cliente
            </div>
            <Row gutter={12} style={{ marginTop: 14 }}>
              <Col xs={24} sm={12}>
                <div className="rcess-info-row">
                  <span className="rcess-info-label">Premio CPI IFB</span>
                  <span className="rcess-info-val" style={{ color: "#6A1B9A" }}>
                    € {fmt(dati.cpiPremio)}
                  </span>
                </div>
                <div className="rcess-info-sub">
                  8% su (capitale − TFR) = 8% su € {fmt(dati.cpiBase)}
                </div>
              </Col>
              <Col xs={24} sm={12}>
                <div className="rcess-info-row">
                  <span className="rcess-info-label">Costo funding</span>
                  <span className="rcess-info-val" style={{ color: "#E67E22" }}>
                    € {fmt(r.costoFunding)}
                  </span>
                </div>
                <div className="rcess-info-sub">
                  TAN {dati.tan.toFixed(2)}% × capitale × 1/12
                </div>
              </Col>
            </Row>
            <div className="rcess-info-totale">
              <span>Totale costi Consolfin</span>
              <span style={{ color: GOLD }}>
                € {fmt(dati.cpiPremio + r.costoFunding)}
              </span>
            </div>
          </div>

          {/* ── NAVIGAZIONE ── */}
          <Row gutter={12}>
            <Col xs={24} sm={8}>
              <button className="fmp-cta-back" onClick={onBack}>
                <Space>
                  <ArrowLeftOutlined /> Modifica CPI
                </Space>
              </button>
            </Col>
            <Col xs={24} sm={16}>
              <button
                className="fmp-cta enabled"
                onClick={() =>
                  onProceed?.({
                    ...dati,
                    ...r,
                    pctCessione: pctCess / 100,
                    rata: dati.rata,
                    durata: dati.durata,
                    montante: dati.montante,
                    capitale: dati.capitale,
                    tan: dati.tan,
                    cpiPremio: dati.cpiPremio,
                    cpiBase: dati.cpiBase,
                    categoria: dati.categoria,
                    dataPensione: dati.dataPensione,
                    tfr: dati.tfr,
                  })
                }
              >
                <Space>
                  Calcola Commissioni Mediatore <RightOutlined />
                </Space>
              </button>
            </Col>
          </Row>
        </div>
      </div>
    </ConfigProvider>
  );
}
