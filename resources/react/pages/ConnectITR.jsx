import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

/**
 * Finhub Real-Time AIS Integration:
 * Step 1: Authenticate with IT portal username & password (/api/ais/create-client) -> returns clientId.
 * Step 2: Fetch AIS statement using clientId & financialYear (/api/ais/download-ais) -> returns AIS PDF & metadata.
 */
export default function ConnectITR() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [financialYear, setFinancialYear] = useState("2022-23");

  const [clientId, setClientId] = useState("");
  const [connectionId, setConnectionId] = useState(null);
  const [clientResponse, setClientResponse] = useState(null);
  const [aisResponse, setAisResponse] = useState(null);
  const [form26asResponse, setForm26asResponse] = useState(null);

  const [creatingClient, setCreatingClient] = useState(false);
  const [fetchingAis, setFetchingAis] = useState(false);
  const [fetching26as, setFetching26as] = useState(false);
  const [error, setError] = useState(null);

  async function handleCreateClient(e) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setError(null);
    setAisResponse(null);
    setCreatingClient(true);
    try {
      const { data } = await api.post("/ais/create-client", {
        username: username.trim(),
        password,
        financial_year: financialYear,
      });
      setClientId(data.clientId || data.response?.clientId || "");
      setConnectionId(data.connection_id || null);
      setClientResponse(data.response || data);
    } catch (err) {
      const resp = err.response?.data;
      setClientResponse(resp?.response || resp || null);
      setError(resp?.message || "Could not authenticate client.");
    } finally {
      setCreatingClient(false);
    }
  }

  async function handleDownloadAis(e) {
    e.preventDefault();
    if (!clientId.trim()) {
      setError("Client ID is required. Please create a client first.");
      return;
    }

    setError(null);
    setFetchingAis(true);
    try {
      const { data } = await api.post("/ais/download-ais", {
        client_id: clientId.trim(),
        financial_year: financialYear,
        connection_id: connectionId,
      });
      setAisResponse(data.response || data);
    } catch (err) {
      const resp = err.response?.data;
      setAisResponse(resp?.response || resp || null);
      setError(resp?.message || "Failed to fetch AIS data.");
    } finally {
      setFetchingAis(false);
    }
  }

  async function handleDownload26As() {
    if (!clientId.trim()) {
      setError("Client ID is required. Please create a client first.");
      return;
    }

    setError(null);
    setFetching26as(true);
    try {
      const { data } = await api.post("/ais/download-26as", {
        client_id: clientId.trim(),
        financial_year: financialYear,
      });
      setForm26asResponse(data.response || data);
    } catch (err) {
      const resp = err.response?.data;
      setForm26asResponse(resp?.response || resp || null);
      setError(resp?.message || "Failed to fetch Form 26AS data.");
    } finally {
      setFetching26as(false);
    }
  }

  return (
    <div className="page" style={{ maxWidth: "760px", margin: "32px auto", padding: "24px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "8px" }}>
        Connect Income Tax Account (Real-Time AIS)
      </h1>
      <p className="hint" style={{ color: "#475569", marginBottom: "24px" }}>
        Step 1 authenticates with your Income Tax portal credentials to generate a{" "}
        <code>clientId</code>. Step 2 passes that <code>clientId</code> and financial year to
        fetch your live AIS statement.
      </p>

      {error && (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#b91c1c",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "18px",
            fontSize: "14px",
          }}
        >
          {error}
        </div>
      )}

      {/* Step 1: Create Client */}
      <form
        onSubmit={handleCreateClient}
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "14px" }}>
          Step 1: Authenticate &amp; Generate Client ID
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "14px" }}>
          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "4px" }}>
              Username (PAN / IT Portal ID)
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. ABCDE1234F"
              style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "4px" }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter IT portal password"
              style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px" }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={creatingClient}
          style={{
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            padding: "10px 18px",
            fontWeight: 600,
            cursor: creatingClient ? "not-allowed" : "pointer",
          }}
        >
          {creatingClient ? "Authenticating..." : "1. Create Client & Get Client ID"}
        </button>

        {clientResponse && (
          <div style={{ marginTop: "14px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
              Create Client API Response:
            </div>
            <pre
              style={{
                background: "#0f172a",
                color: "#e2e8f0",
                padding: "12px",
                borderRadius: "8px",
                fontSize: "12px",
                overflowX: "auto",
              }}
            >
              {JSON.stringify(clientResponse, null, 2)}
            </pre>
          </div>
        )}
      </form>

      {/* Step 2: Download AIS */}
      <form
        onSubmit={handleDownloadAis}
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "14px" }}>
          Step 2: Fetch Real-Time AIS Data
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "12px", marginBottom: "14px" }}>
          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "4px" }}>
              Client ID
            </label>
            <input
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="Generated from Step 1 (e.g. itr_...)"
              style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "4px" }}>
              Financial Year
            </label>
            <input
              type="text"
              value={financialYear}
              onChange={(e) => setFinancialYear(e.target.value)}
              placeholder="2022-23"
              style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "8px" }}
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="submit"
            disabled={fetchingAis || !clientId.trim()}
            style={{
              background: "#059669",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              padding: "10px 18px",
              fontWeight: 600,
              cursor: fetchingAis || !clientId.trim() ? "not-allowed" : "pointer",
              opacity: !clientId.trim() ? 0.6 : 1,
            }}
          >
            {fetchingAis ? "Fetching AIS..." : "2A. Fetch AIS Data"}
          </button>

          <button
            type="button"
            onClick={handleDownload26As}
            disabled={fetching26as || !clientId.trim()}
            style={{
              background: "#0284c7",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              padding: "10px 18px",
              fontWeight: 600,
              cursor: fetching26as || !clientId.trim() ? "not-allowed" : "pointer",
              opacity: !clientId.trim() ? 0.6 : 1,
            }}
          >
            {fetching26as ? "Fetching 26AS..." : "2B. Fetch Form 26AS"}
          </button>
        </div>

        {form26asResponse && (
          <div style={{ marginTop: "16px" }}>
            {form26asResponse.success && Array.isArray(form26asResponse.tds) && (
              <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: "10px", padding: "14px 16px", marginBottom: "12px", fontSize: "13px" }}>
                <div style={{ fontWeight: 700, color: "#0369a1", marginBottom: "8px" }}>
                  {form26asResponse.message || "TDS statements fetched successfully"} (PAN: {form26asResponse.panNo || "-"})
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px", background: "#fff" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", textAlign: "left" }}>
                      <th style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}>TDS ID</th>
                      <th style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}>AY</th>
                      <th style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}>Message</th>
                      <th style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}>Code</th>
                      <th style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}>PDF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {form26asResponse.tds.map((row, idx) => (
                      <tr key={row.tdsId || idx}>
                        <td style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}><code>{row.tdsId}</code></td>
                        <td style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}>{row.assessmentYear || "-"}</td>
                        <td style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}>{row.message || "-"}</td>
                        <td style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}><code>{row.messageCode || "-"}</code></td>
                        <td style={{ padding: "6px 8px", border: "1px solid #e2e8f0" }}>
                          {row.downloadLink ? (
                            <a href={row.downloadLink} target="_blank" rel="noopener noreferrer" style={{ color: "#0284c7", fontWeight: 700 }}>
                              Download PDF
                            </a>
                          ) : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
              Download 26AS API Response:
            </div>
            <pre style={{ background: "#0f172a", color: "#e2e8f0", padding: "12px", borderRadius: "8px", fontSize: "12px", overflowX: "auto" }}>
              {JSON.stringify(form26asResponse, null, 2)}
            </pre>
          </div>
        )}

        {aisResponse && (
          <div style={{ marginTop: "16px" }}>
            {aisResponse.success && (
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  borderRadius: "10px",
                  padding: "14px 16px",
                  marginBottom: "12px",
                  fontSize: "13.5px",
                }}
              >
                <div style={{ fontWeight: 700, color: "#166534", marginBottom: "8px" }}>
                  {aisResponse.message || "AIS data fetched successfully"}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", color: "#1e293b" }}>
                  <div><strong>PAN:</strong> {aisResponse.panNo || "-"}</div>
                  <div><strong>Status:</strong> {aisResponse.status || "-"}</div>
                  <div><strong>Financial Year:</strong> {aisResponse.financialYear || financialYear}</div>
                  <div><strong>File Type:</strong> {aisResponse.fileType || "-"}</div>
                  <div><strong>Client ID:</strong> <code>{aisResponse.clientId || clientId}</code></div>
                  <div><strong>Code:</strong> {aisResponse.messageCode || "-"}</div>
                </div>
                {aisResponse.aisFile && (
                  <div style={{ marginTop: "12px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <a
                      href={aisResponse.aisFile}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-block",
                        background: "#16a34a",
                        color: "#fff",
                        padding: "8px 14px",
                        borderRadius: "8px",
                        textDecoration: "none",
                        fontWeight: 600,
                        fontSize: "13px",
                      }}
                    >
                      Open / Download AIS PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => navigate(`/dashboard?assessment_year=${financialYear}`)}
                      style={{
                        background: "#0f172a",
                        color: "#fff",
                        border: "none",
                        padding: "8px 14px",
                        borderRadius: "8px",
                        fontWeight: 600,
                        fontSize: "13px",
                        cursor: "pointer",
                      }}
                    >
                      Go to Dashboard
                    </button>
                  </div>
                )}
                {aisResponse.aisFile && (
                  <div style={{ marginTop: "12px", border: "1px solid #cbd5e1", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
                    <iframe
                      src={aisResponse.aisFile}
                      title="Downloaded AIS Statement PDF"
                      style={{ width: "100%", height: "420px", border: "none" }}
                    />
                  </div>
                )}
              </div>
            )}

            <div style={{ fontSize: "12px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
              Download AIS API Response:
            </div>
            <pre
              style={{
                background: "#0f172a",
                color: "#e2e8f0",
                padding: "12px",
                borderRadius: "8px",
                fontSize: "12px",
                overflowX: "auto",
              }}
            >
              {JSON.stringify(aisResponse, null, 2)}
            </pre>
          </div>
        )}
      </form>
    </div>
  );
}
