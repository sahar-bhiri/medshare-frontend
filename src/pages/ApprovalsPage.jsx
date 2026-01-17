import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { getAuth } from "../auth";
import { Card, Button, Input, Alert } from "../components/ui";

function extractErrorMessage(err) {
    return (
        err?.response?.data?.error?.body?.message ||
        err?.response?.data?.error?.message ||
        err?.response?.data?.message ||
        "Request failed"
    );
}

export default function ApprovalsPage() {
    const auth = getAuth();
    const moderatorId = useMemo(() => auth?.userId || "", [auth]);

    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);

    const [actingId, setActingId] = useState(null); // listing id currently approving/rejecting
    const [toast, setToast] = useState("");
    const [error, setError] = useState("");

    // Per-listing reject reason input
    const [reasons, setReasons] = useState({}); // { [listingId]: "reason" }

    function setReason(listingId, value) {
        setReasons((r) => ({ ...r, [listingId]: value }));
    }

    async function fetchPending() {
        setLoading(true);
        setError("");
        try {
            // ✅ Option A:
            const res = await api.get("/api/listings/pending");
            console.log(res);

            // If your backend returns {content: []} (pagination), handle it:
            const items = Array.isArray(res.data)
                ? res.data
                : res.data?.content ?? [];
            setPending(items);
        } catch (err) {
            // ✅ Option B fallback (if you have /pending endpoint)
            try {
                const res2 = await api.get("/api/listings/pending");
                const items2 = Array.isArray(res2.data)
                    ? res2.data
                    : res2.data?.content ?? [];
                setPending(items2);
            } catch (err2) {
                setError(extractErrorMessage(err2));
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchPending();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function decide(listing, decision) {
        setToast("");
        setError("");

        if (!moderatorId) {
            setError("Moderator not found. Please login again.");
            return;
        }

        const reason =
            decision === "APPROVED"
                ? "Expiry date visible and valid"
                : (reasons[listing.id] || "").trim();

        if (decision === "REJECTED" && reason.length === 0) {
            setError("Please write a rejection reason.");
            return;
        }

        setActingId(listing.id);

        try {
            const res = await api.post(`/api/listings/${listing.id}/approval`, {
                moderatorId,
                decision,
                reason,
            });

            setToast(
                `✅ Saved decision for ${listing.name}: ${res.data.decision}`
            );

            // Remove from list instantly
            setPending((p) => p.filter((x) => x.id !== listing.id));
        } catch (err) {
            setError(extractErrorMessage(err));
        } finally {
            setActingId(null);
        }
    }

    return (
        <div className='grid' style={{ gap: 16 }}>
            <Card>
                <h2 style={{ marginTop: 0 }}>Approvals (Moderator)</h2>
                <p className='small'>
                    Review pending listings and approve only if the expiry date
                    is clear and valid.
                </p>

                {auth ? (
                    <Alert>
                        Moderator: <b>{auth.fullName}</b> •{" "}
                        <span className='small'>{auth.email}</span>
                    </Alert>
                ) : (
                    <Alert type='error'>
                        You must login as a moderator to approve listings.
                    </Alert>
                )}

                <div
                    style={{
                        display: "flex",
                        gap: 10,
                        flexWrap: "wrap",
                        marginTop: 12,
                    }}
                >
                    <Button
                        variant='ghost'
                        onClick={fetchPending}
                        disabled={loading}
                    >
                        {loading ? "Refreshing..." : "Refresh"}
                    </Button>
                    <span className='small'>
                        Pending requests: <b>{pending.length}</b>
                    </span>
                </div>

                {toast && (
                    <div style={{ marginTop: 12 }}>
                        <Alert type='success'>{toast}</Alert>
                    </div>
                )}
                {error && (
                    <div style={{ marginTop: 12 }}>
                        <Alert type='error'>{error}</Alert>
                    </div>
                )}
            </Card>

            {loading ? (
                <Card>
                    <p style={{ margin: 0 }}>Loading pending requests…</p>
                    <p className='small'>
                        If this takes long, your backend endpoint for pending
                        listings may be missing.
                    </p>
                </Card>
            ) : pending.length === 0 ? (
                <Card>
                    <h3 style={{ marginTop: 0 }}>No pending requests ✅</h3>
                    <p className='small'>
                        When a donor adds a listing, it will appear here for
                        approval.
                    </p>
                </Card>
            ) : (
                <div className='grid' style={{ gap: 14 }}>
                    {pending.map((l) => (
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
                                        Qty: <b>{l.quantity}</b> • Location:{" "}
                                        <b>{l.pickupCity}</b>, {l.pickupArea}
                                    </p>
                                    <p
                                        className='small'
                                        style={{ margin: "6px 0 0" }}
                                    >
                                        Listing ID:{" "}
                                        <span style={{ opacity: 0.9 }}>
                                            {l.id}
                                        </span>
                                    </p>
                                </div>

                                <span
                                    className='badge'
                                    style={{ alignSelf: "start" }}
                                >
                                    {l.status || "PENDING_APPROVAL"}
                                </span>
                            </div>

                            <hr className='sep' />

                            <div className='grid grid-2'>
                                <div>
                                    <h4 style={{ marginTop: 0 }}>
                                        Expiry photo
                                    </h4>
                                    <div
                                        style={{
                                            border: "1px solid rgba(255,255,255,.10)",
                                            borderRadius: 14,
                                            overflow: "hidden",
                                            background: "rgba(0,0,0,.18)",
                                        }}
                                    >
                                        <img
                                            src={l.expiryPhotoUrl}
                                            alt='Expiry'
                                            style={{
                                                width: "100%",
                                                display: "block",
                                            }}
                                            onError={(e) => {
                                                e.currentTarget.style.display =
                                                    "none";
                                            }}
                                        />
                                    </div>
                                    <p
                                        className='small'
                                        style={{ marginTop: 10 }}
                                    >
                                        Approve only if the expiry date is
                                        readable and not expired.
                                    </p>
                                </div>

                                <div>
                                    <h4 style={{ marginTop: 0 }}>Decision</h4>

                                    <div
                                        style={{
                                            display: "flex",
                                            gap: 10,
                                            flexWrap: "wrap",
                                        }}
                                    >
                                        <Button
                                            disabled={
                                                !auth || actingId === l.id
                                            }
                                            onClick={() =>
                                                decide(l, "APPROVED")
                                            }
                                        >
                                            {actingId === l.id
                                                ? "Saving..."
                                                : "Approve"}
                                        </Button>

                                        <Button
                                            variant='danger'
                                            disabled={
                                                !auth || actingId === l.id
                                            }
                                            onClick={() =>
                                                decide(l, "REJECTED")
                                            }
                                        >
                                            Reject
                                        </Button>
                                    </div>

                                    <div style={{ marginTop: 12 }}>
                                        <Input
                                            label='Rejection reason (required if rejecting)'
                                            value={reasons[l.id] || ""}
                                            onChange={(e) =>
                                                setReason(l.id, e.target.value)
                                            }
                                            placeholder='e.g., expiry date not visible / photo blurry / expired'
                                        />
                                    </div>

                                    <div
                                        className='small'
                                        style={{ marginTop: 10 }}
                                    >
                                        Tip: if you reject, be specific so the
                                        donor can fix the listing.
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
