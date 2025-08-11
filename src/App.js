import React, { useMemo, useState } from "react";
import Select from "react-select";

/* ---------- Tiny UI primitives (inline-styled) ---------- */
const styles = {
  card: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 24,
    boxShadow: "0 20px 60px rgba(0,0,0,0.08)",
  },
  cardContent: { padding: "20px", maxWidth: 720, margin: "0 auto" },
  label: { fontSize: 13, fontWeight: 600, color: "#111827", display: "block", marginBottom: 6 },
  input: (invalid = false) => ({
    width: "100%",
    border: `1px solid ${invalid ? "#f43f5e" : "#e5e7eb"}`,
    borderRadius: 12,
    padding: "10px 12px",
    outline: "none",
    background: "#fff",
    boxShadow: invalid ? "0 0 0 2px rgba(244,63,94,.15)" : "none",
  }),
  helper: (error = false) => ({
    marginTop: 6,
    fontSize: 12,
    color: error ? "#e11d48" : "#6b7280",
  }),
  button: (enabled, bg) => ({
    width: "100%",
    padding: "12px 14px",
    borderRadius: 16,
    fontWeight: 700,
    color: "#fff",
    background: enabled ? bg : "#9CA3AF",
    border: "none",
    cursor: enabled ? "pointer" : "not-allowed",
    boxShadow: enabled ? "0 6px 18px rgba(0,0,0,.12)" : "none",
    transition: "box-shadow .2s",
  }),
  row2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  page: { minHeight: "100vh", background: "#f3f4f6" },
  container: { maxWidth: 960, margin: "0 auto", padding: "16px" },
  headerWrap: { background: "linear-gradient(90deg, #0039A6, #0057B8)", color: "#fff" },
  headerInner: {
    maxWidth: 960,
    margin: "0 auto",
    padding: "16px",
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  title: { fontSize: 22, fontWeight: 700, margin: 0 },
  sub: { fontSize: 12, opacity: 0.9, marginTop: 2 },
};

const Card = ({ children }) => <div style={styles.card}>{children}</div>;
const CardContent = ({ children }) => <div style={styles.cardContent}>{children}</div>;
const Label = (p) => <label {...p} style={{ ...styles.label, ...(p.style || {}) }} />;
const Input = ({ invalid, style, ...props }) => <input {...props} style={{ ...styles.input(invalid), ...style }} />;
const Helper = ({ children, error }) => <p style={styles.helper(error)}>{children}</p>;
const Button = ({ enabled, color, children, ...props }) => (
  <button {...props} style={styles.button(Boolean(enabled), color)} disabled={!enabled}>
    {children}
  </button>
);

/* ---------- MTA header ---------- */
const MtaLogo = ({ size = 56, label = "MTA" }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
    <defs>
      <linearGradient id="mtaGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0057B8" />
        <stop offset="100%" stopColor="#003A99" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="24" fill="url(#mtaGrad)" />
    <text x="24" y="29" textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="Inter, system-ui" fill="#fff">
      {label}
    </text>
  </svg>
);

const Header = () => (
  <header>
    <div style={styles.headerWrap}>
      <div style={styles.headerInner}>
        <MtaLogo />
        <div>
          <div style={styles.sub}>Metropolitan Transportation Authority</div>
          <h1 style={styles.title}>Request a Refund</h1>
        </div>
      </div>
    </div>
    {/* wave */}
    <svg viewBox="0 0 1440 64" preserveAspectRatio="none" style={{ display: "block", width: "100%" }} aria-hidden>
      <path d="M0,16 C240,64 480,0 720,24 C960,48 1200,8 1440,24 L1440,64 L0,64 Z" fill="#ffffff" />
    </svg>
  </header>
);

/* ---------- Data: railroads & stations ---------- */
const RAILROADS = [
  { key: "LIRR", label: "Long Island Rail Road (LIRR)" },
  { key: "MNR", label: "Metro-North Railroad (MNR)" },
];

const STATIONS = {
  LIRR: [
    "Penn Station (NYP)", "Grand Central Madison", "Jamaica", "Hicksville", "Mineola",
    "Ronkonkoma", "Babylon", "Rockville Centre", "Freeport", "Port Washington",
    "Great Neck", "Huntington", "Oceanside", "Lynbrook", "Patchogue", "Massapequa", "Valley Stream",
  ],
  MNR: [
    "Grand Central Terminal", "Harlem - 125 St", "Fordham", "Yonkers", "Tarrytown",
    "White Plains", "Stamford", "New Haven", "Beacon", "Poughkeepsie",
    "Croton-Harmon", "Ossining", "Mount Kisco", "Scarsdale", "New Rochelle",
  ],
};

const LINE_COLORS = { LIRR: "#0057B8", MNR: "#003D8F" };

/* ---------- react-select styles ---------- */
const selectStyles = {
  control: (base, state) => ({
    ...base,
    borderRadius: 12,
    borderColor: state.isFocused ? "#0057B8" : "#e5e7eb",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(0,87,184,0.18)" : "none",
    minHeight: 44,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? "#0057B8" : state.isFocused ? "#E8F1FD" : "white",
    color: state.isSelected ? "white" : "#111827",
  }),
};

export default function App() {
  const [form, setForm] = useState({
    railroad: "",
    name: "",
    email: "",
    phone: "",
    origin: "",
    destination: "",
    fareType: "peak",
    ticketNumber: "",
    orderId: "",
    last4: "",
    travelDate: "",
    reason: "",
    address: "",
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const onChange = (f, v) => setForm((s) => ({ ...s, [f]: v }));
  const onBlur = (f) => setTouched((t) => ({ ...t, [f]: true }));

  const stationOptions = useMemo(() => {
    const list = form.railroad ? STATIONS[form.railroad] : [];
    return list.map((s) => ({ value: s, label: s }));
  }, [form.railroad]);

  const handleRailroadChange = (value) => {
    setForm((s) => ({ ...s, railroad: value, origin: "", destination: "" }));
    setTouched((t) => ({ ...t, origin: false, destination: false }));
  };

  // validation
  const sameStation = form.origin && form.destination && form.origin === form.destination;
  const last4Valid = form.last4 === "" || /^\d{4}$/.test(form.last4);

  const requiredOk =
    form.railroad &&
    form.name &&
    form.email &&
    form.phone &&
    form.origin &&
    form.destination &&
    !sameStation &&
    form.ticketNumber &&
    form.orderId &&
    last4Valid &&
    form.last4.length === 4 &&
    form.travelDate &&
    form.reason;

  const themeColor = LINE_COLORS[form.railroad] || "#9CA3AF";

  return (
    <div style={styles.page}>
      <Header />
      <div style={styles.container}>
        <Card>
          <CardContent>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Railroad */}
              <div>
                <Label>Railroad <span style={{ color: "#e11d48" }}>*</span></Label>
                <select
                  value={form.railroad}
                  onChange={(e) => handleRailroadChange(e.target.value)}
                  onBlur={() => onBlur("railroad")}
                  style={styles.input(false)}
                >
                  <option value="" disabled>Select Railroad</option>
                  {RAILROADS.map((r) => (
                    <option key={r.key} value={r.key}>{r.label}</option>
                  ))}
                </select>
                {!form.railroad && touched.railroad && <Helper error>Please select a railroad.</Helper>}
              </div>

              {/* Contact */}
              <div>
                <Label>Full Name <span style={{ color: "#e11d48" }}>*</span></Label>
                <Input value={form.name} onChange={(e) => onChange("name", e.target.value)} onBlur={() => onBlur("name")} invalid={!form.name && touched.name} />
                {!form.name && touched.name && <Helper error>Name is required.</Helper>}
              </div>
              <div>
                <Label>Email Address <span style={{ color: "#e11d48" }}>*</span></Label>
                <Input type="email" value={form.email} onChange={(e) => onChange("email", e.target.value)} onBlur={() => onBlur("email")} invalid={!form.email && touched.email} />
                {!form.email && touched.email && <Helper error>Email is required.</Helper>}
              </div>
              <div>
                <Label>Phone Number <span style={{ color: "#e11d48" }}>*</span></Label>
                <Input value={form.phone} onChange={(e) => onChange("phone", e.target.value)} onBlur={() => onBlur("phone")} invalid={!form.phone && touched.phone} />
                {!form.phone && touched.phone && <Helper error>Phone is required.</Helper>}
              </div>

              {/* Origin / Destination (searchable) */}
              <div>
                <Label>Origin Station <span style={{ color: "#e11d48" }}>*</span></Label>
                <Select
                  isDisabled={!form.railroad}
                  styles={selectStyles}
                  options={stationOptions}
                  value={form.origin ? { value: form.origin, label: form.origin } : null}
                  onChange={(opt) => onChange("origin", opt ? opt.value : "")}
                  onBlur={() => onBlur("origin")}
                  placeholder={form.railroad ? "Select origin…" : "Choose railroad first"}
                  isSearchable
                />
                {!form.origin && touched.origin && <Helper error>Origin is required.</Helper>}
              </div>
              <div>
                <Label>Destination Station <span style={{ color: "#e11d48" }}>*</span></Label>
                <Select
                  isDisabled={!form.railroad}
                  styles={selectStyles}
                  options={stationOptions}
                  value={form.destination ? { value: form.destination, label: form.destination } : null}
                  onChange={(opt) => onChange("destination", opt ? opt.value : "")}
                  onBlur={() => onBlur("destination")}
                  placeholder={form.railroad ? "Select destination…" : "Choose railroad first"}
                  isSearchable
                />
                {!form.destination && touched.destination && <Helper error>Destination is required.</Helper>}
                {sameStation && <Helper error>Origin and Destination cannot be the same.</Helper>}
              </div>

              {/* Fare period */}
              <div>
                <Label>Fare Type</Label>
                <select
                  value={form.fareType}
                  onChange={(e) => onChange("fareType", e.target.value)}
                  style={styles.input(false)}
                >
                  <option value="peak">Peak</option>
                  <option value="off-peak">Off-Peak</option>
                </select>
              </div>

              {/* Ticket + Payment */}
              <div style={styles.row2}>
                <div>
                  <Label>Ticket Number <span style={{ color: "#e11d48" }}>*</span></Label>
                  <Input value={form.ticketNumber} onChange={(e) => onChange("ticketNumber", e.target.value)} onBlur={() => onBlur("ticketNumber")} invalid={!form.ticketNumber && touched.ticketNumber} />
                  {!form.ticketNumber && touched.ticketNumber && <Helper error>Ticket number is required.</Helper>}
                </div>
                <div>
                  <Label>Order ID <span style={{ color: "#e11d48" }}>*</span></Label>
                  <Input value={form.orderId} onChange={(e) => onChange("orderId", e.target.value)} onBlur={() => onBlur("orderId")} invalid={!form.orderId && touched.orderId} />
                  {!form.orderId && touched.orderId && <Helper error>Order ID is required.</Helper>}
                </div>
              </div>

              <div style={styles.row2}>
                <div>
                  <Label>Last 4 digits of Payment Card <span style={{ color: "#e11d48" }}>*</span></Label>
                  <Input
                    maxLength={4}
                    value={form.last4}
                    onChange={(e) => onChange("last4", e.target.value.replace(/\D/g, ""))}
                    onBlur={() => onBlur("last4")}
                    invalid={(form.last4.length !== 4) && touched.last4}
                  />
                  {(form.last4.length !== 4) && touched.last4 && <Helper error>Enter exactly 4 digits.</Helper>}
                </div>
                <div>
                  <Label>Travel Date <span style={{ color: "#e11d48" }}>*</span></Label>
                  <Input type="date" value={form.travelDate} onChange={(e) => onChange("travelDate", e.target.value)} onBlur={() => onBlur("travelDate")} invalid={!form.travelDate && touched.travelDate} />
                  {!form.travelDate && touched.travelDate && <Helper error>Travel date is required.</Helper>}
                </div>
              </div>

              {/* Reason + Address */}
              <div>
                <Label>Reason for Refund <span style={{ color: "#e11d48" }}>*</span></Label>
                <Input value={form.reason} onChange={(e) => onChange("reason", e.target.value)} onBlur={() => onBlur("reason")} placeholder="Describe the reason" invalid={!form.reason && touched.reason} />
                {!form.reason && touched.reason && <Helper error>Reason is required.</Helper>}
              </div>
              <div>
                <Label>Mailing Address (if applicable)</Label>
                <Input value={form.address} onChange={(e) => onChange("address", e.target.value)} placeholder="Street, City, State, ZIP" />
              </div>

              {/* Submit */}
              <Button
                enabled={requiredOk}
                color={themeColor}
                onClick={() => {
                  setSubmitted(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Submit Refund Request
              </Button>
              {submitted && (
                <p style={{ color: "#16a34a", fontSize: 14, marginTop: 8 }}>
                  Your claim has been submitted successfully. We’ll email you updates.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
