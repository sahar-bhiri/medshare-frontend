import { Routes, Route, Link, NavLink, useNavigate } from "react-router-dom";
import WelcomePage from "./pages/WelcomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import ListingsPage from "./pages/ListingsPage.jsx";
import ListingDetailsPage from "./pages/ListingDetailsPage.jsx";
import AddListingPage from "./pages/AddListingPage.jsx";
import ApprovalsPage from "./pages/ApprovalsPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { clearAuth, getAuth } from "./auth.js";
import MyReservationsPage from "./pages/MyReservationsPage.jsx";
import IncomingReservationsPage from "./pages/IncomingReservationsPage.jsx";
import { Button } from "./components/ui.jsx";

function NavItem({ to, children }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                isActive ? "navlink active" : "navlink"
            }
        >
            {children}
        </NavLink>
    );
}

function TopNav() {
    const nav = useNavigate();
    const auth = getAuth();

    const isLogged = !!auth?.token;
    const role = auth?.role; // "VOLUNTEER" | "MODERATOR"

    function logout() {
        clearAuth();
        nav("/login");
    }

    return (
        <div className='nav'>
            <div
                className='brand'
                onClick={() => nav("/")}
                style={{ cursor: "pointer" }}
            >
                <span style={{ fontSize: 18 }}>💊</span>
                <span>MedShare</span>
                {isLogged ? (
                    <span className='badge'>{role}</span>
                ) : (
                    <span className='badge'>Guest</span>
                )}
            </div>

            {/* Left links */}
            <div className='nav-left'>
                <NavItem to='/'>Welcome</NavItem>

                {isLogged && (
                    <>
                        <NavItem to='/listings'>Listings</NavItem>

                        {/* VOLUNTEER menu */}
                        {role === "VOLUNTEER" && (
                            <>
                                <NavItem to='/donate'>Donate</NavItem>
                                <NavItem to='/reservations/mine'>
                                    My Reservations
                                </NavItem>
                                <NavItem to='/reservations/incoming'>
                                    Incoming
                                </NavItem>
                            </>
                        )}

                        {/* MODERATOR menu */}
                        {role === "MODERATOR" && (
                            <>
                                <NavItem to='/approvals'>Approvals</NavItem>
                            </>
                        )}
                    </>
                )}
            </div>

            <div style={{ flex: 1 }} />

            {/* Right actions */}
            {isLogged ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className='small'>
                        Hi, <b>{auth.fullName}</b>
                    </span>
                    <Button variant='ghost' onClick={logout}>
                        Logout
                    </Button>
                </div>
            ) : (
                <div style={{ display: "flex", gap: 10 }}>
                    <Link className='navlink' to='/login'>
                        Login
                    </Link>
                    <Link className='navlink' to='/signup'>
                        Sign up
                    </Link>
                </div>
            )}
        </div>
    );
}

export default function App() {
    return (
        <div className='container'>
            <TopNav />
            <hr className='sep' />

            <Routes>
                <Route path='/' element={<WelcomePage />} />
                <Route path='/login' element={<LoginPage />} />
                <Route path='/signup' element={<SignupPage />} />

                {/* Protected pages */}
                <Route
                    path='/listings'
                    element={
                        <ProtectedRoute>
                            <ListingsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path='/listings/:id'
                    element={
                        <ProtectedRoute>
                            <ListingDetailsPage />
                        </ProtectedRoute>
                    }
                />

                {/* VOLUNTEER */}
                <Route
                    path='/donate'
                    element={
                        <ProtectedRoute>
                            <AddListingPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path='/reservations/mine'
                    element={
                        <ProtectedRoute>
                            <MyReservationsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path='/reservations/incoming'
                    element={
                        <ProtectedRoute>
                            <IncomingReservationsPage />
                        </ProtectedRoute>
                    }
                />

                {/* MODERATOR */}
                <Route
                    path='/approvals'
                    element={
                        <ProtectedRoute>
                            <ApprovalsPage />
                        </ProtectedRoute>
                    }
                />

                {/* fallback */}
                <Route path='*' element={<WelcomePage />} />
            </Routes>
        </div>
    );
}
