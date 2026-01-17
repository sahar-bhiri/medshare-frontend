import { Link } from "react-router-dom";
import { getAuth } from "../auth";
import { Card, Button } from "../components/ui";

export default function WelcomePage() {
    const auth = getAuth();

    return (
        <div className='grid grid-2'>
            <Card>
                <h2 style={{ marginTop: 0 }}>Welcome to MedShare 💊</h2>
                <p className='small'>
                    A volunteer platform where people share unused (valid)
                    medications for free.
                </p>

                {auth?.token ? (
                    <>
                        <hr className='sep' />
                        <h3 style={{ margin: "8px 0" }}>
                            Hello, {auth.fullName} 👋
                        </h3>
                        <p className='small'>
                            Logged in as <b>{auth.email}</b> • Role:{" "}
                            <b>{auth.role}</b>
                        </p>

                        <div
                            style={{
                                display: "flex",
                                gap: 10,
                                flexWrap: "wrap",
                                marginTop: 12,
                            }}
                        >
                            <Link to='/'>
                                <Button>Browse listings</Button>
                            </Link>
                            <Link to='/donate'>
                                <Button variant='ghost'>Add medicine</Button>
                            </Link>
                        </div>
                    </>
                ) : (
                    <>
                        <hr className='sep' />
                        <p>Please sign in to add or request medicines.</p>
                        <div style={{ display: "flex", gap: 10 }}>
                            <Link to='/login'>
                                <Button>Sign in</Button>
                            </Link>
                            <Link to='/signup'>
                                <Button variant='ghost'>Create account</Button>
                            </Link>
                        </div>
                    </>
                )}
            </Card>

            <Card>
                <h3 style={{ marginTop: 0 }}>How it works</h3>
                <ol className='small' style={{ lineHeight: 1.8 }}>
                    <li>Donor uploads medicine info and an expiry photo.</li>
                    <li>Moderator verifies the expiry date.</li>
                    <li>Listing becomes visible to people who need it.</li>
                    <li>Recipient meets donor at the pickup location.</li>
                </ol>

                <hr className='sep' />
                <div className='small'>
                    ✅ Safety tip: only share sealed meds with clearly visible
                    expiry dates.
                </div>
            </Card>
        </div>
    );
}
