import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { saveAuth } from "../auth";
import { Card, Button, Input, Alert } from "../components/ui";

export default function SignupPage() {
    const nav = useNavigate();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function submit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await api.post("/api/auth/signup", {
                fullName,
                email,
                password,
            });
            saveAuth(res.data);
            nav("/welcome");
        } catch (err) {
            setError(
                err?.response?.data?.error?.message ||
                    err?.response?.data?.message ||
                    "Signup failed"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
            <Card>
                <h2 style={{ marginTop: 0 }}>Create your account</h2>
                <p className='small'>Join the community and share safely.</p>

                <form
                    onSubmit={submit}
                    className='grid'
                    style={{ marginTop: 14 }}
                >
                    <Input
                        label='Full name'
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder='Yasmine...'
                        required
                    />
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
                        placeholder='min 6 characters'
                        minLength={6}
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
                            {loading ? "Creating..." : "Sign up"}
                        </Button>
                        <Link className='small' to='/login'>
                            Already have an account?
                        </Link>
                    </div>

                    {error && <Alert type='error'>{error}</Alert>}
                    <Alert>
                        By signing up, you agree to only share medications with
                        visible expiry dates and correct information.
                    </Alert>
                </form>
            </Card>
        </div>
    );
}
