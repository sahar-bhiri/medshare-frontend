import { useMemo, useState } from "react";
import { api } from "../api";
import { getAuth } from "../auth";
import { Card, Button, Input, Alert } from "../components/ui";

export default function AddListingPage() {
    const auth = getAuth();
    const donorId = useMemo(() => auth?.userId || "", [auth]);

    const [form, setForm] = useState({
        name: "",
        quantity: 1,
        pickupCity: "",
        pickupArea: "",
        expiryPhotoUrl: "",
        message: "",
    });

    const [msg, setMsg] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function update(key, value) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    async function submit(e) {
        e.preventDefault();
        setMsg("");
        setError("");
        setLoading(true);

        if (!donorId) {
            setError("Please login first.");
            setLoading(false);
            return;
        }

        try {
            const res = await api.post("/api/listings", {
                donorId,
                name: form.name,
                quantity: Number(form.quantity),
                pickupCity: form.pickupCity,
                pickupArea: form.pickupArea,
                expiryPhotoUrl: form.expiryPhotoUrl,
            });

            setMsg(
                `✅ Created listing: ${res.data.id} (status: ${res.data.status})`
            );
            setForm({
                name: "",
                quantity: 1,
                pickupCity: "",
                pickupArea: "",
                expiryPhotoUrl: "",
                message: "",
            });
        } catch (e2) {
            setError(
                e2?.response?.data?.error?.message || "Failed to create listing"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
            <Card>
                <h2 style={{ marginTop: 0 }}>Donate medicine</h2>
                <p className='small'>
                    Upload the expiry photo. A moderator will approve it.
                </p>

                {!auth ? (
                    <Alert type='error'>
                        You must login as a VOLUNTEER to donate.
                    </Alert>
                ) : (
                    <Alert>
                        Logged in as <b>{auth.fullName}</b> • {auth.role}
                    </Alert>
                )}

                <form
                    onSubmit={submit}
                    className='grid'
                    style={{ marginTop: 14 }}
                >
                    <Input
                        label='Medicine name'
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder='e.g., Paracetamol 500mg'
                        required
                    />

                    <Input
                        label='Quantity'
                        type='number'
                        min='1'
                        value={form.quantity}
                        onChange={(e) => update("quantity", e.target.value)}
                        required
                    />

                    <div className='grid grid-2'>
                        <Input
                            label='Pickup city'
                            value={form.pickupCity}
                            onChange={(e) =>
                                update("pickupCity", e.target.value)
                            }
                            placeholder='Tunis'
                            required
                        />
                        <Input
                            label='Pickup area'
                            value={form.pickupArea}
                            onChange={(e) =>
                                update("pickupArea", e.target.value)
                            }
                            placeholder='Lac 2'
                            required
                        />
                    </div>

                    <Input
                        label='Expiry photo URL (MVP)'
                        value={form.expiryPhotoUrl}
                        onChange={(e) =>
                            update("expiryPhotoUrl", e.target.value)
                        }
                        placeholder='https://...'
                        required
                    />

                    <div
                        style={{
                            display: "flex",
                            gap: 10,
                            alignItems: "center",
                            flexWrap: "wrap",
                        }}
                    >
                        <Button disabled={loading || !auth}>
                            {loading ? "Creating..." : "Create listing"}
                        </Button>
                        <span className='small'>
                            Status will be <b>PENDING_APPROVAL</b>.
                        </span>
                    </div>

                    {msg && <Alert type='success'>{msg}</Alert>}
                    {error && <Alert type='error'>{error}</Alert>}
                </form>
            </Card>
        </div>
    );
}
