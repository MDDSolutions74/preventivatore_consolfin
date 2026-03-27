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
  CheckCircleOutlined,
  TrophyOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { fmt, calcolaRiepilogo, getLabelFasciaPensionato } from "../utils/Calcoli";
import { GOLD, NAVY, MID, MUTED, STEPS } from "../constants";
import "./riepilogo.css";

const { darkAlgorithm } = theme;
const { Title, Text } = Typography;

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

// Riga di riepilogo con etichetta e valore
function RiepilogoRiga({ label, value, color, bold, sub }) {
  return (
    <div className="rric-row">
      <div>
        <span
          className="rric-row-label"
          style={{ fontWeight: bold ? 700 : 400, color: bold ? "#fff" : MUTED }}
        >
          {label}
        </span>
        {sub && <div className="rric-row-sub">{sub}</div>}
      </div>
      <span
        className="rric-row-val"
        style={{ color: color || "#fff", fontWeight: bold ? 800 : 600 }}
      >
        {value}
      </span>
    </div>
  );
}

// Card confronto: colonna mercato vs colonna Quixi
function ConfrontoCard({ label, mercato, quixi, colorQuixi, risparmio }) {
  return (
    <div className="rric-cfr-card">
      <div className="rric-cfr-label">{label}</div>
      <div className="rric-cfr-cols">
        <div className="rric-cfr-col">
          <div className="rric-cfr-col-title red">Mercato</div>
          <div className="rric-cfr-col-val red">{mercato}</div>
        </div>
        <div className="rric-cfr-sep">vs</div>
        <div className="rric-cfr-col">
          <div className="rric-cfr-col-title green">Quixi</div>
          <div
            className="rric-cfr-col-val"
            style={{ color: colorQuixi || "#1A7A4A" }}
          >
            {quixi}
          </div>
        </div>
      </div>
      {risparmio && (
        <div className="rric-cfr-saving">
          <CheckCircleOutlined style={{ marginRight: 6, fontSize: 11 }} />
          {risparmio}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPALE
// ─────────────────────────────────────────────────────────────

export default function Riepilogo({ dati, onBack }) {

  // Calcola il confronto con il mercato
  const r = calcolaRiepilogo(dati);

  // Label categoria leggibile
  const catLabel = {
    pubblico:   "Dipendente Pubblico / Statale",
    privato:    "Dipendente Privato",
    pensionato: "Pensionato INPS",
  }[dati.categoria];

  // Label fascia INPS — solo per pensionati
  const fasciaLabel = dati.categoria === "pensionato" && dati.eta
    ? getLabelFasciaPensionato(dati.eta)
    : null;

  // Aliquota CPI effettiva in % per UI
  const aliquotaCPIPct = dati.categoria === "pensionato" && dati.eta
    ? dati.eta <  60 ? 5
    : dati.eta <= 64 ? 6
    : dati.eta <= 69 ? 7
    : dati.eta <= 74 ? 10
    : dati.eta <= 79 ? 12
    : 15
    : 8;

  // TAEG max INPS — solo per pensionati
  const taegMaxINPS = dati.categoria === "pensionato" && dati.eta
    ? dati.eta <  60 ? (dati.capitale <= 15000 ? "9.52%"  : "7.68%")
    : dati.eta <= 64 ? (dati.capitale <= 15000 ? "10.32%" : "8.48%")
    : dati.eta <= 69 ? (dati.capitale <= 15000 ? "11.52%" : "9.68%")
    : dati.eta <= 74 ? (dati.capitale <= 15000 ? "12.22%" : "10.38%")
    : dati.eta <= 79 ? (dati.capitale <= 15000 ? "12.92%" : "11.08%")
    :                  (dati.capitale <= 15000 ? "13.62%" : "11.78%")
    : null;

  // Gain netto Consolfin tenendo conto della compensazione
  // Se c'è stata una perdita dalla cessione già compensata
  // il gain reale è solo la quota finanziaria
  const gainCessione    = Math.max(0, dati.gainNetto ?? 0);
  const gainCommissioni = dati.commFinanziaria ?? 0;
  const gainTotale      = gainCessione + gainCommissioni;

  // Colore mediatore — arancio se compensazione attiva
  const coloreMediatore = (dati.perdutaCessione ?? 0) > 0 ? "#E67E22" : GOLD;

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

          <StepBar activeStep={5} />

          {/* ── BANNER ── */}
          <div className="rric-banner">
            <TrophyOutlined style={{ fontSize: 28, color: GOLD, marginRight: 12 }} />
            <div>
              <div style={{ color: "#fff", fontSize: 16, fontWeight: 800 }}>
                Riepilogo finale — {catLabel}
                {fasciaLabel && (
                  <span style={{ color: GOLD, fontSize: 13, marginLeft: 8, fontWeight: 600 }}>
                    ({fasciaLabel})
                  </span>
                )}
              </div>
              <div style={{ color: MUTED, fontSize: 12, marginTop: 2 }}>
                Il cliente riceve{" "}
                <span style={{ color: "#1A7A4A", fontWeight: 700 }}>
                  € {fmt(r.vantaggioNetto)} in più
                </span>{" "}
                rispetto al mercato, con un TAEG di{" "}
                <span style={{ color: GOLD, fontWeight: 700 }}>
                  {dati.taegEffettivo?.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          {/* ── CARD RIEPILOGO PRATICA ── */}
          <div className="fmp-card" style={{ marginBottom: 16 }}>

            {/* DATI FINANZIAMENTO */}
            <Title level={5} style={{
              color: GOLD, marginBottom: 12,
              textTransform: "uppercase", letterSpacing: 1, fontSize: 11,
            }}>
              Dati del finanziamento
            </Title>

            <RiepilogoRiga label="Rata mensile"    value={`€ ${dati.rata}`}          />
            <RiepilogoRiga label="Durata"          value={`${dati.durata} mesi`}     />
            <RiepilogoRiga label="Montante totale" value={`€ ${fmt(dati.montante)}`} />
            <RiepilogoRiga label="Categoria"       value={catLabel}                  />

            {/* Fascia INPS — solo pensionato */}
            {dati.categoria === "pensionato" && dati.eta && (
              <RiepilogoRiga
                label="Età / Fascia INPS"
                value={`${dati.eta} anni — ${fasciaLabel}`}
                color={GOLD}
                sub={`Polizza Caso Morte: ${aliquotaCPIPct}% del capitale — TAEG max INPS: ${taegMaxINPS}`}
              />
            )}

            {/* Data pensione — solo pubblico */}
            {dati.categoria === "pubblico" && dati.dataPensione && (
              <RiepilogoRiga
                label="Data pensione stimata"
                value={new Date(dati.dataPensione).toLocaleDateString("it-IT", {
                  month: "long", year: "numeric",
                })}
              />
            )}

            {/* TFR — solo privato */}
            {dati.categoria === "privato" && dati.tfr > 0 && (
              <RiepilogoRiga
                label="TFR accantonato"
                value={`€ ${fmt(dati.tfr)}`}
              />
            )}

            <Divider style={{ borderColor: `${MID}55`, margin: "12px 0" }} />

            {/* COSTI E CONDIZIONI QUIXI */}
            <Title level={5} style={{
              color: GOLD, marginBottom: 12,
              textTransform: "uppercase", letterSpacing: 1, fontSize: 11,
            }}>
              Costi e condizioni Quixi
            </Title>

            <RiepilogoRiga
              label="TAN applicato"
              value={`${dati.tan?.toFixed(2)}%`}
              color={GOLD}
            />
            <RiepilogoRiga
              label="TAEG effettivo"
              value={`${dati.taegEffettivo?.toFixed(2)}%`}
              color={GOLD}
            />
            <RiepilogoRiga
              label="Capitale finanziato"
              value={`€ ${fmt(dati.capitale)}`}
              color="#2E86C1"
            />
            <RiepilogoRiga
              label="Premio CPI — pagato da Consolfin"
              value={`€ ${fmt(dati.cpiPremio)}`}
              color="#6A1B9A"
              sub={
                dati.categoria === "pensionato" && dati.eta
                  ? `Polizza Caso Morte — ${aliquotaCPIPct}% su € ${fmt(dati.cpiBase)} (${fasciaLabel})`
                  : `${aliquotaCPIPct}% su € ${fmt(dati.cpiBase)} (capitale − TFR)`
              }
            />
            <RiepilogoRiga
              label="Commissioni totali"
              value={`€ ${fmt(dati.commTotale)} (${dati.pctComm?.toFixed(2)}% montante)`}
              color={MUTED}
            />

            <Divider style={{ borderColor: `${MID}55`, margin: "12px 0" }} />

            {/* DISTRIBUZIONE COMMISSIONI */}
            <Title level={5} style={{
              color: GOLD, marginBottom: 12,
              textTransform: "uppercase", letterSpacing: 1, fontSize: 11,
            }}>
              Distribuzione commissioni
            </Title>

            <RiepilogoRiga
              label="Al mediatore (60%)"
              value={`€ ${fmt(dati.commMediatoreEffettiva ?? dati.commMediatore)}`}
              color={coloreMediatore}
              sub={
                (dati.perdutaCessione ?? 0) > 0
                  ? `Ridotta di € ${fmt(dati.perdutaCessione)} per compensare la perdita dalla cessione`
                  : undefined
              }
            />
            <RiepilogoRiga
              label="Alla finanziaria (40%)"
              value={`€ ${fmt(dati.commFinanziaria)}`}
              color="#2E86C1"
            />

            <Divider style={{ borderColor: `${MID}55`, margin: "12px 0" }} />

            {/* RISULTATI FINALI */}
            <Title level={5} style={{
              color: GOLD, marginBottom: 12,
              textTransform: "uppercase", letterSpacing: 1, fontSize: 11,
            }}>
              Risultati finali
            </Title>

            <RiepilogoRiga
              label="Netto erogato al cliente"
              value={`€ ${fmt(dati.nettoCliente)}`}
              color="#1A7A4A"
              bold
            />

            <Divider style={{ borderColor: `${MID}33`, margin: "10px 0" }} />

            {/* GUADAGNO CONSOLFIN DALLA CESSIONE */}
            <Title level={5} style={{
              color: GOLD, marginBottom: 12,
              textTransform: "uppercase", letterSpacing: 1, fontSize: 11,
            }}>
              Guadagno Consolfin dalla cessione del credito
            </Title>

            <RiepilogoRiga
              label="Percentuale di cessione"
              value={`${(dati.pctCessione * 100).toFixed(0)}%`}
              color={MUTED}
              sub={`Montante residuo ceduto: € ${fmt(dati.residuo)}`}
            />
            <RiepilogoRiga
              label="Incasso totale dalla cessione"
              value={`€ ${fmt(dati.incassoTotale)}`}
              color="#2E86C1"
              sub="Cessione + 1ª rata incassata"
            />
            <RiepilogoRiga
              label="− Capitale erogato"
              value={`− € ${fmt(dati.capitale)}`}
              color="#C0392B"
            />
            <RiepilogoRiga
              label="− CPI pagata da Consolfin"
              value={`− € ${fmt(dati.cpiPremio)}`}
              color="#6A1B9A"
              sub="Pagata al posto del cliente — non nel TAEG"
            />
            <RiepilogoRiga
              label="− Costo funding (1 mese)"
              value={`− € ${fmt(dati.costoFunding)}`}
              color="#E67E22"
              sub={`TAN ${dati.tan?.toFixed(2)}% × capitale × 1/12`}
            />

            {/* Gain cessione — verde se positivo, rosso se negativo */}
            <RiepilogoRiga
              label="Gain dalla cessione"
              value={`${dati.gainNetto >= 0 ? "+" : "−"} € ${fmt(Math.abs(dati.gainNetto))}`}
              color={dati.gainNetto >= 0 ? "#1A7A4A" : "#C0392B"}
              sub={
                dati.gainNetto < 0
                  ? `Perdita di € ${fmt(Math.abs(dati.gainNetto))} — compensata dalla quota mediatore`
                  : undefined
              }
            />

            {/* Avviso compensazione — solo se perdita */}
            {(dati.perdutaCessione ?? 0) > 0 && (
              <div style={{
                padding:      "10px 14px",
                background:   dati.modelloSostenibile
                  ? "rgba(230,126,34,0.08)"
                  : "rgba(192,57,43,0.08)",
                border: `1px solid ${dati.modelloSostenibile
                  ? "rgba(230,126,34,0.3)"
                  : "rgba(192,57,43,0.3)"}`,
                borderRadius: 8,
                fontSize:     12,
                color:        dati.modelloSostenibile ? "#E67E22" : "#C0392B",
                display:      "flex",
                alignItems:   "flex-start",
                gap:          8,
                marginTop:    4,
                marginBottom: 8,
              }}>
                <WarningOutlined style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  {dati.modelloSostenibile
                    ? `Perdita cessione di € ${fmt(dati.perdutaCessione)} assorbita dalla quota mediatore. Modello sostenibile.`
                    : `Perdita non coperta di € ${fmt(dati.perdutaNonCoperta)} — considera di ridurre la % di cessione.`
                  }
                </div>
              </div>
            )}

            <RiepilogoRiga
              label="GUADAGNO DA COMMISSIONI (quota finanziaria)"
              value={`+ € ${fmt(gainCommissioni)}`}
              color="#E67E44"
            />

            {/* Box gain totale Consolfin */}
            <div style={{
              background:   "rgba(26,122,74,0.07)",
              border:       "1px solid rgba(26,122,74,0.3)",
              borderRadius: 8,
              padding:      "12px 16px",
              marginTop:    8,
            }}>
              <RiepilogoRiga
                label="GAIN NETTO CONSOLFIN"
                value={`€ ${fmt(gainTotale)}`}
                color="#1A7A4A"
                bold
                sub={
                  (dati.perdutaCessione ?? 0) > 0
                    ? `Cessione compensata — guadagno: quota finanziaria € ${fmt(gainCommissioni)} + gain residuo € ${fmt(gainCessione)}`
                    : `Gain cessione € ${fmt(gainCessione)} + quota finanziaria € ${fmt(gainCommissioni)}`
                }
              />
            </div>

          </div>

          {/* ── CARD CONFRONTO CON MERCATO ── */}
          <div className="fmp-card" style={{ marginBottom: 16 }}>

            <div style={{
              display:        "flex",
              justifyContent: "space-between",
              alignItems:     "flex-start",
            }}>
              <div>
                <Title level={5} style={{ color: "#fff", margin: 0 }}>
                  Confronto con il mercato
                </Title>
                <Text style={{ color: MUTED, fontSize: 11 }}>
                  Fonte: {r.mercato.fonte}
                  {fasciaLabel && ` — ${fasciaLabel}`}
                </Text>
              </div>

              {/* Badge vantaggio totale */}
              <div className="rric-vantaggio-badge">
                <div style={{ fontSize: 10, color: "#1A7A4A" }}>VANTAGGIO TOTALE</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#1A7A4A" }}>
                  € {fmt(r.risparmioCPI + r.vantaggioNetto)}
                </div>
              </div>
            </div>

            <Divider style={{ borderColor: `${MID}88`, margin: "12px 0" }} />

            <Row gutter={12}>

              {/* TAN */}
              <Col xs={24} sm={12}>
                <ConfrontoCard
                  label="TAN"
                  mercato={
                    dati.categoria === "pensionato" && r.tanMercatoPensionato
                      ? `${r.tanMercatoPensionato.minimo}% – ${r.tanMercatoPensionato.medio}% (${fasciaLabel})`
                      : `${r.mercato.tanMin}% – ${r.mercato.tanMax}%`
                  }
                  quixi={`${dati.tan?.toFixed(2)}%`}
                  colorQuixi={GOLD}
                  risparmio={
                    r.tanRisparmioMin > 0
                      ? `Fino a ${r.tanRisparmioMax.toFixed(2)} punti in meno`
                      : "In linea con il mercato"
                  }
                />
              </Col>

              {/* TAEG */}
              <Col xs={24} sm={12}>
                <ConfrontoCard
                  label="TAEG"
                  mercato={`${r.mercato.taegMin}% – ${r.mercato.taegMax}%`}
                  quixi={`${dati.taegEffettivo?.toFixed(2)}%`}
                  colorQuixi="#1A7A4A"
                  risparmio={
                    r.taegRisparmioMin > 0
                      ? `Fino a ${r.taegRisparmioMax.toFixed(2)} punti in meno`
                      : "In linea con il mercato"
                  }
                />
              </Col>

              {/* Netto al cliente */}
              <Col xs={24} sm={12}>
                <ConfrontoCard
                  label="Netto al cliente"
                  mercato={`€ ${fmt(r.nettoMercato)}`}
                  quixi={`€ ${fmt(dati.nettoCliente)}`}
                  colorQuixi="#1A7A4A"
                  risparmio={`+€ ${fmt(r.vantaggioNetto)} in più al cliente`}
                />
              </Col>

              {/* CPI */}
              <Col xs={24} sm={12}>
                <ConfrontoCard
                  label="Premio CPI"
                  mercato={`€ ${fmt(r.cpiMercato)} — ${(r.cpiPctMercato * 100).toFixed(0)}% sul capitale`}
                  quixi={`€ ${fmt(dati.cpiPremio)} — paga Consolfin`}
                  colorQuixi="#1A7A4A"
                  risparmio={`Cliente risparmia € ${fmt(r.risparmioCPI)}`}
                />
              </Col>

              {/* Commissioni — solo pensionato */}
              {dati.categoria === "pensionato" && r.commMercatoPensionato && (
                <Col xs={24}>
                  <ConfrontoCard
                    label="Commissioni mediatore (altre finanziarie)"
                    mercato={
                      `${r.commMercatoPensionato.min}%–${r.commMercatoPensionato.max}% sul montante` +
                      ` (€ ${fmt(dati.montante * r.commMercatoPensionato.min / 100)}–€ ${fmt(dati.montante * r.commMercatoPensionato.max / 100)})`
                    }
                    quixi={`${dati.pctComm?.toFixed(2)}% = € ${fmt(dati.commTotale)}`}
                    colorQuixi={GOLD}
                    risparmio={`Risparmio potenziale: fino a € ${fmt(
                      dati.montante * r.commMercatoPensionato.max / 100 - dati.commTotale
                    )}`}
                  />
                </Col>
              )}

            </Row>

            {/* Info tabella INPS — solo pensionato */}
            {dati.categoria === "pensionato" && dati.eta && (
              <div style={{
                marginTop:    12,
                padding:      "10px 14px",
                background:   "rgba(201,168,76,0.06)",
                border:       "1px solid rgba(201,168,76,0.2)",
                borderRadius: 8,
                color:        MUTED,
                fontSize:     11,
              }}>
                TAEG massimo INPS marzo 2026 — {fasciaLabel}:
                {` capitale ≤ 15.000€ → ${taegMaxINPS?.split(" / ")[0] ?? "—"}`}
                {` | capitale > 15.000€ → ${
                  dati.eta <  60 ? "7.68%" :
                  dati.eta <= 64 ? "8.48%" :
                  dati.eta <= 69 ? "9.68%" :
                  dati.eta <= 74 ? "10.38%" :
                  dati.eta <= 79 ? "11.08%" : "11.78%"
                }`}
              </div>
            )}

            {/* RIEPILOGO VANTAGGI */}
            <div className="rric-savings-box">
              <div className="rric-savings-title">Riepilogo vantaggi per il cliente</div>

              <RiepilogoRiga
                label="Risparmio su CPI"
                value={`€ ${fmt(r.risparmioCPI)}`}
                color="#6A1B9A"
              />
              <RiepilogoRiga
                label="Valore in più nel netto ricavo"
                value={`€ ${fmt(r.vantaggioNetto)}`}
                color="#2E86C1"
              />

              <Divider style={{ borderColor: `${MID}55`, margin: "8px 0" }} />

              <RiepilogoRiga
                label="VANTAGGIO TOTALE"
                value={`€ ${fmt(r.risparmioCPI + r.vantaggioNetto)}`}
                color="#1A7A4A"
                bold
              />
            </div>

          </div>

          {/* ── NAVIGAZIONE ── */}
          <button
            className="fmp-cta-back"
            style={{ width: "100%" }}
            onClick={onBack}
          >
            <Space><ArrowLeftOutlined /> Modifica commissioni</Space>
          </button>

        </div>
      </div>
    </ConfigProvider>
  );
}