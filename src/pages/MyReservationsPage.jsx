import { useEffect, useState } from "react";
import { api } from "../api";
import { getAuth } from "../auth";
import { Card, Button, Alert } from "../components/ui";

export default function MyReservationsPage() {
  const auth = getAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/reservations/mine", {
        params: { receiverId: auth.userId },
      });
      setItems(res.data || []);
    } catch (e) {
      setError(e?.response?.data?.error?.message || "Failed to load reservations");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (auth?.userId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth?.userId]);

  if (!auth) return <Alert type="error">Please login.</Alert>;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      <Card>
        <h2 style={{ marginTop: 0 }}>My Reservations</h2>
        <p className="small">Track your requests (pending/approved/rejected).</p>
        <Button variant="ghost" onClick={load} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
        {error && <div style={{ marginTop: 12 }}><Alert type="error">{error}</Alert></div>}
      </Card>

      <div className="grid" style={{ gap: 12, marginTop: 14 }}>
        {loading ? (
          <Card>Loading…</Card>
        ) : items.length === 0 ? (
          <Card>No reservations yet.</Card>
        ) : (
          items.map((r) => (
            <Card key={r.id} style={{ padding: 16 }}>
              <h3 style={{ marginTop: 0 }}>Reservation #{r.id}</h3>
              <p className="small" style={{ margin: 0 }}>
                Status: <b>{r.status}</b>
              </p>
              {r.decisionReason && (
                <p className="small" style={{ marginTop: 6 }}>
                  Decision reason: {r.decisionReason}
                </p>
              )}
              <p className="small" style={{ marginTop: 6 }}>
                Created: {r.createdAt}
              </p>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
