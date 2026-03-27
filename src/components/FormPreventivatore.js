import { useState, useMemo } from "react";
import {
  InputNumber,
  Slider,
  ConfigProvider,
  Form,
  Row,
  Col,
  Typography,
  Tag,
  Divider,
  Space,
  Tooltip,
  DatePicker,
  theme,
} from "antd";
import { InfoCircleOutlined, RightOutlined } from "@ant-design/icons";
import { GOLD, NAVY, MID, MUTED, DURATE, CATEGORIE, STEPS } from "../constants";
import { fmt, tfrStatus, verificaEtaPensionato } from "../utils/Calcoli";
import "./formPreventivatore.css";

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

function DurBtn({ d, selected, onClick }) {
  return (
    <div
      className={`fmp-dur-btn ${selected ? "selected" : ""}`}
      onClick={onClick}
    >
      <div className="fmp-dur-val">{d.mesi}</div>
      <div className="fmp-dur-label">{d.label}</div>
    </div>
  );
}

function CatBtn({ c, selected, onClick }) {
  return (
    <div
      className={`fmp-cat-btn ${selected ? "selected" : ""}`}
      onClick={onClick}
    >
      <div className="fmp-cat-icon">{c.icon}</div>
      <div className="fmp-cat-name">{c.name}</div>
      <div className="fmp-cat-sub">{c.sub}</div>
    </div>
  );
}

function TFRMeter({ pct, label, color }) {
  return (
    <>
      <div className="fmp-tfr-track">
        <div
          className="fmp-tfr-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="fmp-tfr-info">
        <span className="fmp-tfr-pct" style={{ color }}>
          {pct.toFixed(0)}% del montante
        </span>
        <span className="fmp-tfr-label">{label}</span>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPALE
// ─────────────────────────────────────────────────────────────

export default function FormPreventivatore({ onProceed }) {
  const [cat, setCat] = useState(null);
  const [rata, setRata] = useState(null);
  const [durata, setDurata] = useState(null);
  const [tfr, setTfr] = useState(null);
  const [dataPensione, setDataPensione] = useState(null);
  const [eta, setEta] = useState(null);

  // Montante = rata × mesi
  const montante = useMemo(
    () => (rata && durata ? rata * durata : null),
    [rata, durata],
  );

  // TFR% — solo per privato
  const tfrPct = useMemo(
    () => (tfr && montante ? Math.min(100, (tfr / montante) * 100) : 0),
    [tfr, montante],
  );

  const tfrSt = useMemo(() => tfrStatus(tfrPct), [tfrPct]);

  // Anni mancanti alla pensione — solo per pubblico
  const anniAPensione = useMemo(() => {
    if (!dataPensione) return null;
    const diff = dataPensione.toDate() - new Date();
    return diff / (1000 * 60 * 60 * 24 * 365.25);
  }, [dataPensione]);

  // Verifica età pensionato — solo per pensionato
  const verificaEta = useMemo(() => {
    if (cat !== "pensionato" || !eta || !durata) return null;
    return verificaEtaPensionato(eta, durata / 12);
  }, [cat, eta, durata]);

  // Fascia età pensionato
  const fasciaPensionato = useMemo(() => {
    if (!eta) return null;
    if (eta < 60) return "fino a 59 anni";
    if (eta <= 64) return "60–64 anni";
    if (eta <= 69) return "65–69 anni";
    if (eta <= 74) return "70–74 anni";
    if (eta <= 79) return "75–79 anni";
    return "oltre 80 anni";
  }, [eta]);

  // Validazione campi obbligatori
  const canGo = useMemo(() => {
    if (!cat || !rata || !durata) return false;
    if (cat === "privato" && tfr === null) return false;
    if (cat === "pubblico" && !dataPensione) return false;
    if (cat === "pensionato" && !eta) return false;
    // Blocca se supera 85 anni a fine piano
    if (cat === "pensionato" && verificaEta && !verificaEta.ok) return false;
    return true;
  }, [cat, rata, durata, tfr, dataPensione, eta, verificaEta]);

  const missing = [
    !cat && "Categoria",
    !rata && "Rata",
    !durata && "Durata",
    cat === "privato" && tfr === null && "TFR",
    cat === "pubblico" && !dataPensione && "Data pensione",
    cat === "pensionato" && !eta && "Età",
  ].filter(Boolean);

  const handleProceed = () => {
    if (!canGo) return;
    onProceed?.({
      rata,
      durata,
      montante,
      categoria: cat,
      tfr: cat === "privato" ? tfr : 0,
      dataPensione: dataPensione ? dataPensione.toDate() : null,
      eta: cat === "pensionato" ? eta : null,
    });
  };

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
          <StepBar activeStep={0} />

          <div className="fmp-card">
            <Title level={4} style={{ color: "#fff", marginBottom: 4 }}>
              Inserisci i dati del cliente
            </Title>
            <Text style={{ color: MUTED, fontSize: 12 }}>
              Inizia selezionando la categoria — i campi si adattano
              automaticamente.
            </Text>

            <Divider style={{ borderColor: `${MID}88`, margin: "16px 0" }} />

            <Form layout="vertical">
              {/* ── 1. CATEGORIA ── */}
              <Form.Item
                label={
                  <span className="fmp-field-label">
                    Categoria professionale
                  </span>
                }
              >
                <div className="fmp-cat-grid">
                  {CATEGORIE.map((c) => (
                    <CatBtn
                      key={c.id}
                      c={c}
                      selected={cat === c.id}
                      onClick={() => {
                        setCat(c.id);
                        setTfr(null);
                        setDataPensione(null);
                        setEta(null);
                      }}
                    />
                  ))}
                </div>
              </Form.Item>

              {/* ── 2. CAMPI SPECIFICI PER CATEGORIA ── */}
              {cat && (
                <>
                  {/* ── DIPENDENTE PUBBLICO → Data pensione ── */}
                  {cat === "pubblico" && (
                    <Form.Item
                      label={
                        <Space size={4}>
                          <span className="fmp-field-label">
                            Data stimata di pensione
                          </span>
                          <Tooltip title="Se mancano meno di 10 anni il TAN scende al 4% — rischio quasi zero">
                            <InfoCircleOutlined
                              style={{ color: MUTED, fontSize: 12 }}
                            />
                          </Tooltip>
                        </Space>
                      }
                    >
                      <DatePicker
                        picker="month"
                        placeholder="Seleziona mese e anno"
                        format="MM/YYYY"
                        value={dataPensione}
                        onChange={setDataPensione}
                        style={{ width: "100%" }}
                        disabledDate={(d) => d && d < new Date()}
                      />
                      {anniAPensione !== null && (
                        <div className="fmp-pensione-preview">
                          {anniAPensione <= 10 ? (
                            <span style={{ color: "#1A7A4A", fontWeight: 700 }}>
                              ✓ Mancano {anniAPensione.toFixed(1)} anni — TAN
                              base agevolato 4.0%
                            </span>
                          ) : (
                            <span style={{ color: GOLD, fontWeight: 700 }}>
                              Mancano {anniAPensione.toFixed(1)} anni — TAN base
                              4.5%
                            </span>
                          )}
                        </div>
                      )}
                    </Form.Item>
                  )}

                  {/* ── DIPENDENTE PRIVATO → TFR ── */}
                  {cat === "privato" && (
                    <Form.Item
                      label={
                        <Space size={4}>
                          <span className="fmp-field-label">
                            TFR Accantonato
                          </span>
                          <Tooltip title="Più TFR hai rispetto al montante, più basso sarà il TAN">
                            <InfoCircleOutlined
                              style={{ color: MUTED, fontSize: 12 }}
                            />
                          </Tooltip>
                        </Space>
                      }
                    >
                      <InputNumber
                        min={0}
                        max={200000}
                        step={500}
                        value={tfr}
                        onChange={setTfr}
                        prefix="€"
                        placeholder="es. 12.500"
                        style={{ width: "100%" }}
                      />
                      <Slider
                        min={0}
                        max={80000}
                        step={500}
                        value={tfr ?? 0}
                        onChange={setTfr}
                        tooltip={{
                          formatter: (v) => `€ ${v.toLocaleString("it-IT")}`,
                        }}
                        style={{ marginTop: 4 }}
                      />
                      {montante && tfr !== null ? (
                        <TFRMeter
                          pct={tfrPct}
                          label={tfrSt.label}
                          color={tfrSt.color}
                        />
                      ) : (
                        <span className="fmp-field-hint">
                          Garanzia reale — riduce rischio e costo CPI
                        </span>
                      )}
                    </Form.Item>
                  )}

                  {/* ── PENSIONATO → Età ── */}
                  {cat === "pensionato" && (
                    <>
                      <Form.Item
                        label={
                          <Space size={4}>
                            <span className="fmp-field-label">
                              Età del pensionato
                            </span>
                            <Tooltip title="L'età determina il costo della polizza Caso Morte e il TAEG massimo secondo le tabelle INPS 2026">
                              <InfoCircleOutlined
                                style={{ color: MUTED, fontSize: 12 }}
                              />
                            </Tooltip>
                          </Space>
                        }
                      >
                        <InputNumber
                          min={55}
                          max={84}
                          step={1}
                          value={eta}
                          onChange={setEta}
                          placeholder="es. 67"
                          suffix="anni"
                          style={{ width: "100%" }}
                        />
                        <Slider
                          min={55}
                          max={84}
                          step={1}
                          value={eta ?? 65}
                          onChange={setEta}
                          tooltip={{ formatter: (v) => `${v} anni` }}
                          marks={{
                            55: "55",
                            59: {
                              label: (
                                <span style={{ color: MUTED, fontSize: 10 }}>
                                  59
                                </span>
                              ),
                            },
                            60: {
                              label: (
                                <span style={{ color: MUTED, fontSize: 10 }}>
                                  60
                                </span>
                              ),
                            },
                            64: {
                              label: (
                                <span style={{ color: MUTED, fontSize: 10 }}>
                                  64
                                </span>
                              ),
                            },
                            65: {
                              label: (
                                <span style={{ color: GOLD, fontSize: 10 }}>
                                  65
                                </span>
                              ),
                            },
                            69: {
                              label: (
                                <span style={{ color: GOLD, fontSize: 10 }}>
                                  69
                                </span>
                              ),
                            },
                            70: {
                              label: (
                                <span
                                  style={{ color: "#E67E22", fontSize: 10 }}
                                >
                                  70
                                </span>
                              ),
                            },
                            74: {
                              label: (
                                <span
                                  style={{ color: "#E67E22", fontSize: 10 }}
                                >
                                  74
                                </span>
                              ),
                            },
                            75: {
                              label: (
                                <span
                                  style={{ color: "#C0392B", fontSize: 10 }}
                                >
                                  75
                                </span>
                              ),
                            },
                            79: {
                              label: (
                                <span
                                  style={{ color: "#C0392B", fontSize: 10 }}
                                >
                                  79
                                </span>
                              ),
                            },
                            84: "84",
                          }}
                          style={{ marginTop: 4 }}
                        />

                        {/* Preview fascia, CPI e verifica età fine piano */}
                        {eta && (
                          <div className="fmp-pensione-preview">
                            {/* Fascia e aliquota CPI */}
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                              }}
                            >
                              <span
                                style={{
                                  color: GOLD,
                                  fontWeight: 700,
                                  fontSize: 12,
                                }}
                              >
                                Fascia:{" "}
                                {eta < 60
                                  ? "fino a 59 anni"
                                  : eta <= 64
                                    ? "60–64 anni"
                                    : eta <= 69
                                      ? "65–69 anni"
                                      : eta <= 74
                                        ? "70–74 anni"
                                        : eta <= 79
                                          ? "75–79 anni"
                                          : "oltre 80 anni"}
                              </span>
                              <span style={{ color: MUTED, fontSize: 11 }}>
                                CPI:{" "}
                                {eta < 60
                                  ? "5%"
                                  : eta <= 64
                                    ? "6%"
                                    : eta <= 69
                                      ? "7%"
                                      : eta <= 74
                                        ? "10%"
                                        : eta <= 79
                                          ? "12%"
                                          : "15%"}{" "}
                                del capitale
                              </span>
                            </div>

                            {/* TAEG max della fascia */}
                            <div
                              style={{
                                color: MUTED,
                                fontSize: 11,
                                marginTop: 4,
                              }}
                            >
                              TAEG max INPS:{" "}
                              <span style={{ color: "#fff", fontWeight: 600 }}>
                                {eta < 60
                                  ? "9.52% (≤15k) / 7.68% (>15k)"
                                  : eta <= 64
                                    ? "10.32% (≤15k) / 8.48% (>15k)"
                                    : eta <= 69
                                      ? "11.52% (≤15k) / 9.68% (>15k)"
                                      : eta <= 74
                                        ? "12.22% (≤15k) / 10.38% (>15k)"
                                        : eta <= 79
                                          ? "12.92% (≤15k) / 11.08% (>15k)"
                                          : "13.62% (≤15k) / 11.78% (>15k)"}
                              </span>
                            </div>

                            {/* Verifica età fine piano */}
                            {durata &&
                              (() => {
                                const etaFinePiano =
                                  eta + Math.round(durata / 12);
                                const ok = etaFinePiano <= 85;
                                return (
                                  <div
                                    style={{
                                      color: ok ? "#1A7A4A" : "#C0392B",
                                      fontWeight: 700,
                                      fontSize: 12,
                                      marginTop: 6,
                                    }}
                                  >
                                    {ok
                                      ? `✓ A fine piano: ${etaFinePiano} anni — nei limiti (max 85)`
                                      : `✗ A fine piano: ${etaFinePiano} anni — supera il limite di 85 anni`}
                                  </div>
                                );
                              })()}
                          </div>
                        )}
                      </Form.Item>

                      {/* Info polizza pensionati */}
                      <div className="fmp-pensionato-info">
                        <span style={{ color: GOLD, fontSize: 13 }}>🎖</span>
                        <span
                          style={{ color: MUTED, fontSize: 12, marginLeft: 8 }}
                        >
                          Per i pensionati è obbligatoria solo la polizza Caso
                          Morte. Il costo varia con l'età (5%–15% del capitale).
                          Età massima a fine piano: 85 anni. Rata trattenuta
                          direttamente dall'INPS.
                        </span>
                      </div>
                    </>
                  )}

                  <Divider
                    style={{ borderColor: `${MID}44`, margin: "16px 0" }}
                  />

                  {/* ── 3. RATA ── */}
                  <Form.Item
                    label={
                      <Space size={4}>
                        <span className="fmp-field-label">Rata mensile</span>
                        <Tooltip title="Massimo 1/5 dello stipendio o pensione netta mensile">
                          <InfoCircleOutlined
                            style={{ color: MUTED, fontSize: 12 }}
                          />
                        </Tooltip>
                      </Space>
                    }
                  >
                    <InputNumber
                      min={100}
                      max={2000}
                      step={50}
                      value={rata}
                      onChange={setRata}
                      prefix="€"
                      placeholder="es. 200"
                      style={{ width: "100%" }}
                    />
                    <Slider
                      min={100}
                      max={2000}
                      step={50}
                      value={rata ?? 200}
                      onChange={setRata}
                      tooltip={{ formatter: (v) => `€ ${v}` }}
                      style={{ marginTop: 4 }}
                    />
                    <span className="fmp-field-hint">
                      Massimo 1/5 dello stipendio netto mensile
                    </span>
                  </Form.Item>

                  {/* ── 4. DURATA ── */}
                  <Form.Item
                    label={
                      <span className="fmp-field-label">
                        Durata del finanziamento
                      </span>
                    }
                  >
                    <div className="fmp-dur-grid">
                      {DURATE.map((d) => (
                        <DurBtn
                          key={d.mesi}
                          d={d}
                          selected={durata === d.mesi}
                          onClick={() => setDurata(d.mesi)}
                        />
                      ))}
                    </div>
                    {/* Avviso se pensionato supera età massima */}
                    {cat === "pensionato" &&
                      eta &&
                      durata &&
                      verificaEta &&
                      !verificaEta.ok && (
                        <div
                          style={{
                            marginTop: 8,
                            padding: "10px 14px",
                            background: "rgba(192,57,43,0.08)",
                            border: "1px solid rgba(192,57,43,0.3)",
                            borderRadius: 8,
                            color: "#C0392B",
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          ✗ Con {eta} anni e {durata} mesi, a fine piano avrebbe{" "}
                          {verificaEta.etaFinePiano} anni. Durata massima
                          consentita: {verificaEta.durataMaxMesi} mesi.
                        </div>
                      )}
                  </Form.Item>

                  {/* ── 5. ANTEPRIMA MONTANTE ── */}
                  {(rata || durata) && (
                    <div className="fmp-montante">
                      <div>
                        <div className="fmp-montante-label">
                          Montante totale
                        </div>
                        {montante ? (
                          <div className="fmp-montante-val">
                            € {fmt(montante)}
                          </div>
                        ) : (
                          <div
                            className="fmp-montante-val"
                            style={{ color: MUTED }}
                          >
                            — €
                          </div>
                        )}
                        <div className="fmp-montante-formula">
                          € {rata ?? "?"} × {durata ?? "?"} mesi
                          {montante && ` = € ${fmt(montante)}`}
                        </div>
                      </div>

                      {/* Copertura TFR — solo privato */}
                      {cat === "privato" && tfr !== null && montante && (
                        <div style={{ textAlign: "right" }}>
                          <div className="fmp-montante-label">
                            Copertura TFR
                          </div>
                          <div
                            className="fmp-montante-pct"
                            style={{ color: tfrSt.color }}
                          >
                            {tfrPct.toFixed(0)}%
                          </div>
                          <div className="fmp-montante-formula">
                            € {fmt(tfr)} su € {fmt(montante)}
                          </div>
                        </div>
                      )}

                      {/* Anni pensione — solo pubblico */}
                      {cat === "pubblico" && anniAPensione !== null && (
                        <div style={{ textAlign: "right" }}>
                          <div className="fmp-montante-label">
                            Anni a pensione
                          </div>
                          <div
                            className="fmp-montante-pct"
                            style={{
                              color: anniAPensione <= 10 ? "#1A7A4A" : GOLD,
                            }}
                          >
                            {anniAPensione.toFixed(1)}
                          </div>
                          <div className="fmp-montante-formula">
                            TAN base {anniAPensione <= 10 ? "4.0%" : "4.5%"}
                          </div>
                        </div>
                      )}

                      {/* Fascia età — solo pensionato */}
                      {cat === "pensionato" && eta && (
                        <div style={{ textAlign: "right" }}>
                          <div className="fmp-montante-label">Fascia età</div>
                          <div
                            className="fmp-montante-pct"
                            style={{ color: GOLD }}
                          >
                            {eta} anni
                          </div>
                          <div className="fmp-montante-formula">
                            {fasciaPensionato}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </Form>
          </div>

          {/* ── CTA ── */}
          <button
            className={`fmp-cta ${canGo ? "enabled" : "disabled"}`}
            disabled={!canGo}
            onClick={handleProceed}
          >
            {canGo ? (
              <Space>
                Calcola il TAN Dinamico Quixi <RightOutlined />
              </Space>
            ) : !cat ? (
              "Seleziona prima la categoria"
            ) : (
              "Completa tutti i campi per procedere"
            )}
          </button>

          {!canGo && missing.length > 0 && (
            <div className="fmp-missing">
              <Space size={6}>
                {missing.map((m) => (
                  <Tag
                    key={m}
                    style={{ color: MUTED, background: MID, border: "none" }}
                  >
                    {m}
                  </Tag>
                ))}
              </Space>
            </div>
          )}
        </div>
      </div>
    </ConfigProvider>
  );
}
