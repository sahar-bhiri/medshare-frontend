import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { saveAuth } from "../auth";
import { Card, Button, Input, Alert } from "../components/ui";

export default function LoginPage() {
    const nav = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function submit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await api.post("/api/auth/login", { email, password });
            saveAuth(res.data);
            nav("/");
        } catch (err) {
            setError(
                err?.response?.data?.error?.message ||
                    err?.response?.data?.message ||
                    "Login failed"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ maxWidth: 520, margin: "0 auto" }}>
            <Card>
                <h2 style={{ marginTop: 0 }}>Sign in</h2>
                <p className='small'>Welcome back. Let’s help someone today.</p>

                <form
                    onSubmit={submit}
                    className='grid'
                    style={{ marginTop: 14 }}
                >
                    <Input
                        label='Email'
                        type='email'
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder='you@email.com'
                        required
                    />
                    <Input
                        label='Password'
                        type='password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder='••••••••'
                        required
                    />

                    <div
                        style={{
                            display: "flex",
                            gap: 10,
                            alignItems: "center",
                        }}
                    >
                        <Button disabled={loading}>
                            {loading ? "Signing in..." : "Sign in"}
                        </Button>
                        <Link className='small' to='/signup'>
                            Create an account
                        </Link>
                    </div>

                    {error && <Alert type='error'>{error}</Alert>}
                </form>
            </Card>
        </div>
    );
}
