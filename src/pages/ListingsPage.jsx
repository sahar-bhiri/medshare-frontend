import { useEffect, useState } from "react";
import { api } from "../api";
import { getAuth } from "../auth";
import { Card, Button, Input, Alert } from "../components/ui";

export default function ListingsPage() {
    const auth = getAuth();

    const [city, setCity] = useState("");
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [acting, setActing] = useState(null);
    const [msg, setMsg] = useState("");
    const [error, setError] = useState("");

    async function load() {
        setLoading(true);
        setError("");
        try {
            const res = await api.get("/api/listings", {
                params: city ? { city } : {},
            });
            setListings(res.data || []);
        } catch (e) {
            setError(
                e?.response?.data?.error?.message || "Failed to load listings"
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function reserve(listingId) {
        setMsg("");
        setError("");

        if (!auth?.userId) {
            setError("Please login first.");
            return;
        }

        setActing(listingId);
        try {
            const res = await api.post(`/api/listings/${listingId}/reserve`, {
                receiverId: auth.userId,
                message: "Hi! I can pick it up today.",
            });

            setMsg(`✅ Reservation created (PENDING): ${res.data.id}`);
        } catch (e) {
            setError(e?.response?.data?.error?.message || "Reservation failed");
        } finally {
            setActing(null);
        }
    }

    return (
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <Card>
                <h2 style={{ marginTop: 0 }}>Available medicines</h2>
                <p className='small'>
                    Reserve a medicine. The donor will accept or reject your
                    request.
                </p>

                <div className='grid grid-2' style={{ marginTop: 12 }}>
                    <Input
                        label='Filter by city (optional)'
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder='e.g., Tunis'
                    />
                    <div
                        style={{ display: "flex", gap: 10, alignItems: "end" }}
                    >
                        <Button
                            variant='ghost'
                            onClick={load}
                            disabled={loading}
                        >
                            {loading ? "Loading..." : "Search"}
                        </Button>
                    </div>
                </div>

                {msg && <Alert type='success'>{msg}</Alert>}
                {error && <Alert type='error'>{error}</Alert>}
            </Card>

            <div className='grid' style={{ gap: 12, marginTop: 14 }}>
                {loading ? (
                    <Card>
                        <p style={{ margin: 0 }}>Loading…</p>
                    </Card>
                ) : listings.length === 0 ? (
                    <Card>
                        <p style={{ margin: 0 }}>No listings found.</p>
                    </Card>
                ) : (
                    listings.map((l) => (
                        <Card key={l.id} style={{ padding: 16 }}>
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    gap: 12,
                                    flexWrap: "wrap",
                                }}
                            >
                                <div>
                                    <h3 style={{ margin: 0 }}>{l.name}</h3>
                                    <p
                                        className='small'
                                        style={{ margin: "6px 0 0" }}
                                    >
                                        Qty: <b>{l.quantity}</b> •{" "}
                                        {l.pickupCity}, {l.pickupArea}
                                    </p>
                                    <p
                                        className='small'
                                        style={{ margin: "6px 0 0" }}
                                    >
                                        Status: <b>{l.status}</b>
                                    </p>
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        gap: 10,
                                        alignItems: "center",
                                    }}
                                >
                                    <Button
                                        disabled={!auth || acting === l.id}
                                        onClick={() => reserve(l.id)}
                                    >
                                        {acting === l.id
                                            ? "Sending..."
                                            : "Reserve"}
                                    </Button>
                                </div>
                            </div>

                            <div style={{ marginTop: 10 }}>
                                <a
                                    className='small'
                                    href={l.expiryPhotoUrl}
                                    target='_blank'
                                    rel='noreferrer'
                                >
                                    View expiry photo
                                </a>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
