import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./components/Toast";
import ClubLogosProvider from "./context/ClubLogosProvider";
import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import { RequireAdmin, RequireAuth, RequireClub } from "./routes/guards";

import Home from "./pages/supporter/Home";
import Matches from "./pages/supporter/Matches";
import MatchDetail from "./pages/supporter/MatchDetail";
import Checkout from "./pages/supporter/Checkout";
import MyTickets from "./pages/supporter/MyTickets";
import TicketDetail from "./pages/supporter/TicketDetail";
import Account from "./pages/supporter/Account";
import Login from "./pages/supporter/Login";
import Register from "./pages/supporter/Register";
import NotFound from "./pages/supporter/NotFound";

import Dashboard from "./pages/admin/Dashboard";
import AdminMatches from "./pages/admin/Matches";
import Clubs from "./pages/admin/Clubs";
import ClubStadium from "./pages/club/Stadium";
import Customers from "./pages/club/Customers";
import Orders from "./pages/admin/Orders";
import Users from "./pages/admin/Users";

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <ClubLogosProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/matches" element={<Matches />} />
              <Route path="/matches/:id" element={<MatchDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route element={<RequireAuth />}>
                <Route path="/checkout/:orderId" element={<Checkout />} />
                <Route path="/my-tickets" element={<MyTickets />} />
                <Route path="/tickets/:id" element={<TicketDetail />} />
                <Route path="/account" element={<Account />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route element={<RequireAdmin />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="matches" element={<AdminMatches />} />
                <Route path="clubs" element={<Clubs />} />
                <Route path="orders" element={<Orders />} />
                <Route path="users" element={<Users />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>
            </Route>

            <Route element={<RequireClub />}>
              <Route path="/club" element={<AdminLayout space="club" />}>
                <Route index element={<Dashboard />} />
                <Route path="matches" element={<AdminMatches />} />
                <Route path="stadium" element={<ClubStadium />} />
                <Route path="orders" element={<Orders />} />
                <Route path="customers" element={<Customers />} />
                <Route path="*" element={<Navigate to="/club" replace />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
        </ClubLogosProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
