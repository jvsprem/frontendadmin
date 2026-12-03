import { useCallback, useEffect, useState } from "react";
import useLiveRefresh from "../../hooks/useLiveRefresh";
import API from "../../api/axios";
import AdminLayout from "./AdminLayout";

const AccountDeletionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await API.get("/admin/account-deletion", { params: { q: query, status: status || undefined } });
      setRequests(response.data.requests || []);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load account deletion requests.");
    } finally {
      setLoading(false);
    }
  }, [query, status]);

  useEffect(() => { load(); }, [load]);

  const act = async (request, action) => {
    const prompts = {
      approve: `Approve deletion request ${request.requestCode}? The account will remain active until you process it.`,
      reject: `Reject deletion request ${request.requestCode}?`,
      process: `Permanently delete this customer account and personal data? Historical order and payment records will be anonymized and retained. This cannot be undone.`,
    };
    if (!window.confirm(prompts[action])) return;
    setWorkingId(request._id);
    setError("");
    setMessage("");
    try {
      const url = `/admin/account-deletion/${request._id}/${action}`;
      const response = action === "process" ? await API.patch(url) : await API.patch(url, action === "reject" ? { note: "Rejected by admin" } : {});
      setMessage(response.data.message || "Request updated.");
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not update this request.");
    } finally {
      setWorkingId(null);
    }
  };

  return (
    <AdminLayout title="Account Deletion Management">
      <div style={styles.header}>
        <div>
          <h2 style={{ margin: 0 }}>Account Deletion Management</h2>
          <p style={styles.intro}>Review verified customer requests. Deletion is permanent and may be completed only after open orders, refunds, and balances are resolved.</p>
        </div>
        <button style={styles.refresh} onClick={load} disabled={loading}>Refresh</button>
      </div>
      {error && <div role="alert" style={styles.error}>{error}</div>}
      {message && <div role="status" style={styles.success}>{message}</div>}
      <div style={styles.filters}>
        <input aria-label="Search deletion requests" placeholder="Search mobile, email, user ID, request code" value={query} onChange={(e) => setQuery(e.target.value)} style={styles.search} />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} style={styles.select}>
          <option value="">All statuses</option>
          {["requested", "approved", "processing", "rejected", "completed"].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>
      {loading ? <p role="status">Loading deletion requests…</p> : requests.length === 0 ? <p>No account deletion requests found.</p> : (
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead><tr>{["Request date", "Account", "Role", "Mobile", "User ID", "Request ID", "Status", "Review note", "Actions"].map((heading) => <th key={heading} style={styles.th}>{heading}</th>)}</tr></thead>
            <tbody>{requests.map((request) => <tr key={request._id}>
              <td style={styles.td}>{request.requestedAt ? new Date(request.requestedAt).toLocaleString() : "—"}</td>
              <td style={styles.td}>{request.emailSnapshot || "(deleted)"}</td>
              <td style={styles.td}>{request.roleSnapshot || "(deleted)"}</td>
              <td style={styles.td}>{request.phoneSnapshot || "—"}</td>
              <td style={styles.td}>{request.userIdSnapshot || "(deleted)"}</td>
              <td style={styles.td}>{request.requestCode}</td>
              <td style={styles.td}><span style={styles.badge}>{request.status}</span></td>
              <td style={styles.td}>{request.reviewNote || "—"}</td>
              <td style={styles.td}>
                {request.status === "requested" && <><button style={styles.approve} disabled={!!workingId} onClick={() => act(request, "approve")}>Approve</button><button style={styles.reject} disabled={!!workingId} onClick={() => act(request, "reject")}>Reject</button></>}
                {request.status === "approved" && <button style={styles.delete} disabled={!!workingId} onClick={() => act(request, "process")}>{workingId === request._id ? "Processing…" : "Process deletion"}</button>}
                {request.status === "completed" && <span style={styles.retained}>Completed · records retained as shown below</span>}
              </td>
            </tr>)}</tbody>
          </table>
        </div>
      )}
      <section style={styles.retention}>
        <strong>Records retained after deletion</strong>
        <p>Completed orders keep line items, amounts, status, and timestamps. Payment records keep amounts, processor references, and refund/reconciliation status. Customer links and delivery addresses are removed. The anonymized request record keeps request and completion dates/status so the requester can verify completion.</p>
      </section>
    </AdminLayout>
  );
};

const styles = {
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 18 },
  intro: { color: "#526575", maxWidth: 760, lineHeight: 1.5 },
  filters: { display: "flex", gap: 10, margin: "16px 0", flexWrap: "wrap" },
  search: { flex: "1 1 320px", padding: 11, border: "1px solid #cbd5e1", borderRadius: 6 },
  select: { padding: 10, border: "1px solid #cbd5e1", borderRadius: 6, background: "#fff" },
  refresh: { padding: "9px 14px", border: 0, borderRadius: 6, background: "#123449", color: "#fff", cursor: "pointer" },
  table: { width: "100%", borderCollapse: "collapse", background: "#fff", minWidth: 1050 },
  th: { textAlign: "left", padding: 10, background: "#eef3f6", borderBottom: "1px solid #dbe3e8" },
  td: { padding: 10, borderBottom: "1px solid #e5ebef", verticalAlign: "top", fontSize: 13 },
  badge: { display: "inline-block", background: "#eaf3f5", color: "#087f8c", padding: "4px 8px", borderRadius: 99, textTransform: "capitalize" },
  approve: { marginRight: 6, padding: "7px 9px", background: "#087f8c", color: "#fff", border: 0, borderRadius: 5, cursor: "pointer" },
  reject: { padding: "7px 9px", background: "#fff", color: "#8f1d14", border: "1px solid #e0aaa6", borderRadius: 5, cursor: "pointer" },
  delete: { padding: "7px 9px", background: "#b42318", color: "#fff", border: 0, borderRadius: 5, cursor: "pointer" },
  error: { padding: 12, color: "#8f1d14", background: "#fff0ef", borderRadius: 6, marginBottom: 12 },
  success: { padding: 12, color: "#17633b", background: "#e9f7ee", borderRadius: 6, marginBottom: 12 },
  retention: { marginTop: 24, padding: 16, background: "#f2f7f8", borderRadius: 8, color: "#405566", lineHeight: 1.5 },
  retained: { color: "#526575", fontSize: 12 },
};

export default AccountDeletionRequests;
