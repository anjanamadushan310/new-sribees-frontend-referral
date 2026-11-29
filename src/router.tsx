/**
 * Partner Portal router.
 *
 * Deliberately tiny: a login page and a dashboard. This portal exists to keep
 * outside agents off the administration dashboard entirely, so it should never
 * grow routes that mirror admin functionality — anything an agent needs goes
 * behind /partner/* on the API, with its own authorization.
 */
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { TOKEN_KEY } from './api/client';
import Login from './pages/Login';
import PartnerLanding from './pages/PartnerLanding';
import ForgotPassword from './pages/ForgotPassword';
import JoinTeam from './pages/JoinTeam';
import SetPassword from './pages/SetPassword';
import Dashboard from './pages/Dashboard';
import PartnerWallet from './pages/PartnerWallet';
import Products from './pages/Products';
import Ledger from './pages/Ledger';
import Customers from './pages/Customers';
import Team from './pages/Team';

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Presence of a token only decides what to render; the API is the actual
    // authority and rejects anything stale on the first request.
    if (!localStorage.getItem(TOKEN_KEY)) return <Navigate to="/login" replace />;
    return <>{children}</>;
};

const PartnerHome: React.FC = () => (
    localStorage.getItem(TOKEN_KEY) ? <Dashboard /> : <PartnerLanding />
);

const AppRouter: React.FC = () => (
    <BrowserRouter>
        <Routes>
            <Route path="/apply" element={<PartnerLanding key="apply" application />} />
            <Route path="/join-team" element={<JoinTeam />} />
            <Route path="/set-password" element={<SetPassword />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route path="/" element={<PartnerHome />} />
            <Route
                path="/products"
                element={
                    <RequireAuth>
                        <Products />
                    </RequireAuth>
                }
            />
            <Route
                path="/ledger"
                element={
                    <RequireAuth>
                        <Ledger />
                    </RequireAuth>
                }
            />
            <Route
                path="/commissions"
                element={<Navigate to="/ledger" replace />}
            />
            <Route
                path="/customers"
                element={
                    <RequireAuth>
                        <Customers />
                    </RequireAuth>
                }
            />
            <Route
                path="/team"
                element={
                    <RequireAuth>
                        <Team />
                    </RequireAuth>
                }
            />
            <Route
                path="/recruits"
                element={<Navigate to="/team" replace />}
            />
            <Route path="/wallet" element={<RequireAuth><PartnerWallet /></RequireAuth>} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    </BrowserRouter>
);

export default AppRouter;
