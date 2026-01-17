import { useEffect, useState } from "react";
import { api } from "../api";
import { getAuth } from "../auth";
import { Card, Button, Input, Alert } from "../components/ui";

export default function IncomingReservationsPage() {
  const auth = getAuth();
  const donorId = auth?.userId;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);
  const [reasons, setReasons] = useState({});
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  function setReason(id, v) {
    setReasons((r) => ({ ...r, [id]: v }));
  }

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/reservations/incoming", {
        params: { donorId },
      });
      setItems(res.data || []);
    } catch (e) {
      setError(e?.response?.data?.error?.message || "Failed to load incoming reservations");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (donorId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [donorId]);

  async function decide(reservationId, decision) {
    setMsg("");
    setError("");
    setActing(reservationId);
    try {
      await api.post(`/api/reservations/${reservationId}/decision`, {
        donorId,
        decision,
        reason: decision === "REJECTED" ? (reasons[reservationId] || "") : null,
      });

      setMsg(`✅ Saved decision: ${decision}`);
      setItems((x) => x.filter((r) => r.id !== reservationId));
    } catch (e) {
      setError(e?.response?.data?.error?.message || "Decision failed");
    } finally {
      setActing(null);
    }
  }

  if (!auth) return <Alert type="error">Please login.</Alert>;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      <Card>
        <h2 style={{ marginTop: 0 }}>Incoming Reservations</h2>
        <p className="small">People requested your medicine. Approve or reject.</p>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <Button variant="ghost" onClick={load} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>

        {msg && <div style={{ marginTop: 12 }}><Alert type="success">{msg}</Alert></div>}
        {error && <div style={{ marginTop: 12 }}><Alert type="error">{error}</Alert></div>}
      </Card>

      <div className="grid" style={{ gap: 12, marginTop: 14 }}>
        {loading ? (
          <Card>Loading…</Card>
        ) : items.length === 0 ? (
          <Card>No incoming reservations.</Card>
        ) : (
          items.map((r) => (
            <Card key={r.id} style={{ padding: 16 }}>
              <h3 style={{ marginTop: 0 }}>Reservation #{r.id}</h3>
              <p className="small" style={{ margin: 0 }}>
                Status: <b>{r.status}</b>
              </p>
              <p className="small" style={{ marginTop: 6 }}>
                Receiver ID: {r.receiverId}
              </p>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
                <Button
                  disabled={acting === r.id || r.status !== "PENDING"}
                  onClick={() => decide(r.id, "APPROVED")}
                >
                  {acting === r.id ? "Saving..." : "Approve"}
                </Button>

                <Button
                  variant="danger"
                  disabled={acting === r.id || r.status !== "PENDING"}
                  onClick={() => decide(r.id, "REJECTED")}
                >
                  Reject
                </Button>
              </div>

              <div style={{ marginTop: 12 }}>
                <Input
                  label="Rejection reason (required if rejecting)"
                  value={reasons[r.id] || ""}
                  onChange={(e) => setReason(r.id, e.target.value)}
                  placeholder="e.g., already given / cannot meet today"
                />
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
