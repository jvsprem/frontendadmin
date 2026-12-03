import { useCallback, useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import API from "../../api/axios";
import styles from "./adminStyles";

const credentialFields = [
  { name: "RAZORPAY_KEY_ID", label: "Key ID" },
  { name: "RAZORPAY_KEY_SECRET", label: "Key Secret" },
  { name: "RAZORPAY_WEBHOOK_SECRET", label: "Webhook Secret" },
  { name: "GOOGLE_MAPS_KEY", label: "Google Maps API Key" },
];

const statusText = (configured) => configured ? "Configured" : "Not configured";

const Status = ({ configured, text }) => (
  <span style={{
    ...styles.badge,
    background: configured ? "#e8f7ee" : "#fff4e5",
    color: configured ? "#18794e" : "#9a6700",
  }}>
    {text || statusText(configured)}
  </span>
);

const Configuration = () => {
  const [configuration, setConfiguration] = useState(null);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadConfiguration = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await API.get("/admin/config/status");
      setConfiguration(response.data.configuration);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load configuration status.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadConfiguration(); }, [loadConfiguration]);

  const saveConfiguration = async (event) => {
    event.preventDefault();
    const updates = Object.fromEntries(Object.entries(values).filter(([, value]) => value.trim()));
    if (!Object.keys(updates).length) {
      setError("Enter a replacement value in at least one field.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await API.put("/admin/config", updates);
      setValues({});
      setSuccess(response.data.message || "Configuration updated successfully.");
      await loadConfiguration();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update configuration.");
    } finally {
      setSaving(false);
    }
  };

  const cardStyle = { ...styles.card, marginBottom: "16px" };
  const rowStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", padding: "10px 0", borderBottom: "1px solid #edf0f2" };

  return (
    <AdminLayout title="Configuration">
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.title}>Configuration</h1>
          <p style={styles.subtitle}>Review service status and securely replace server credentials.</p>
        </div>
        <button style={styles.secondaryButton} onClick={loadConfiguration} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh status"}
        </button>
      </div>

      {error && <div role="alert" style={{ ...cardStyle, color: "#b42318", background: "#fff5f4" }}>{error}</div>}
      {success && <div role="status" style={{ ...cardStyle, color: "#18794e", background: "#f0fdf4" }}>{success}</div>}
      {loading && !configuration && <div style={cardStyle}>Loading configuration status...</div>}

      {configuration && <>
        <section style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>Razorpay</h2>
          {[
            ["Key ID", configuration.razorpay.keyId],
            ["Key Secret", configuration.razorpay.keySecret],
            ["Webhook Secret", configuration.razorpay.webhookSecret],
          ].map(([label, status]) => <div key={label} style={rowStyle}>
            <span>{label}</span><Status configured={status.configured} />
          </div>)}
          <p style={styles.subtitle}>Values are never returned by this API. Enter a new value below to replace one; blank fields keep their current values.</p>
        </section>

        <section style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>Google Maps</h2>
          <div style={rowStyle}><span>Google Maps API Key</span><Status configured={configuration.googleMaps.apiKey.configured} /></div>
          <p style={styles.subtitle}>Use a key restricted to the required APIs and application origins. Keep server-only keys on the backend.</p>
        </section>

        <section style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>Database</h2>
          <div style={rowStyle}><span>MongoDB connection</span><Status configured={configuration.database.connected} text={configuration.database.connectionState} /></div>
          <p style={styles.subtitle}>Connection URI and password are not displayed. This setting is managed in the backend environment.</p>
        </section>

        <section style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>Firebase Notifications</h2>
          <div style={rowStyle}><span>Firebase / FCM configuration</span><Status configured={configuration.firebase.configured} /></div>
          <p style={styles.subtitle}>{configuration.firebase.notificationTransport}</p>
          <p style={styles.subtitle}>Firebase private keys and service account credentials are never returned by this API.</p>
        </section>

        <section style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>Environment</h2>
          <div style={rowStyle}><span>Application environment</span><strong style={{ textTransform: "capitalize" }}>{configuration.environment}</strong></div>
          <div style={rowStyle}><span>Encrypted credential storage</span><Status configured={configuration.secureStorage.ready} text={configuration.secureStorage.ready ? "Ready" : "Not configured"} /></div>
          {!configuration.secureStorage.ready && <p role="alert" style={{ color: "#9a6700" }}>{configuration.secureStorage.message || "APP_CONFIG_ENCRYPTION_KEY is missing or invalid in the backend environment. Set a Base64-encoded 32-byte key in Render, then redeploy."}</p>}
        </section>

        <form onSubmit={saveConfiguration} style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>Replace credentials</h2>
          {!configuration.secureStorage.ready && <p role="alert" style={{ color: "#9a6700" }}>Secure storage is not configured. Add a valid APP_CONFIG_ENCRYPTION_KEY to the Render backend environment and redeploy before saving credentials.</p>}
          <div style={styles.formGrid}>
            {credentialFields.map((field) => <label key={field.name}>
              <span style={styles.label}>{field.label}</span>
              <input
                type="password"
                autoComplete="new-password"
                style={{ ...styles.input, width: "100%", boxSizing: "border-box" }}
                value={values[field.name] || ""}
                onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                placeholder="Leave blank to keep current value"
              />
            </label>)}
          </div>
          <button type="submit" style={{ ...styles.button, opacity: saving || !configuration.secureStorage.ready ? 0.6 : 1 }} disabled={saving || !configuration.secureStorage.ready}>
            {saving ? "Saving securely..." : "Save credentials"}
          </button>
        </form>
      </>}
    </AdminLayout>
  );
};

export default Configuration;
