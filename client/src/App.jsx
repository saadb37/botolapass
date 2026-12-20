import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ProtectedRoute from "./components/supporter/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/supporter/Login";
import Register from "./pages/supporter/Register";
import Matches from "./pages/supporter/Matches";
import MatchDetail from "./pages/supporter/MatchDetail";
import ZoneSelection from "./pages/supporter/ZoneSelection";
import Checkout from "./pages/supporter/Checkout";
import Payment from "./pages/supporter/Payment";
import OrderSuccess from "./pages/supporter/OrderSuccess";
import Orders from "./pages/supporter/Orders";
import MyTickets from "./pages/supporter/MyTickets";
import TicketDetail from "./pages/supporter/TicketDetail";
import Profile from "./pages/supporter/Profile";

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-night-950 text-white flex flex-col">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[300] focus:top-4 focus:left-4 focus:rounded-lg focus:bg-gold-500 focus:px-4 focus:py-2 focus:text-night-950"
      >
        Aller au contenu
      </a>
      <Navbar />
      <main id="contenu" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function Protected({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route path="/matches" element={<Matches />} />
              <Route path="/matches/:id" element={<MatchDetail />} />
              <Route path="/matches/:id/zones" element={<ZoneSelection />} />

              <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
              <Route path="/payment/:orderId" element={<Protected><Payment /></Protected>} />
              <Route path="/checkout/:orderId" element={<Protected><Payment /></Protected>} />
              <Route path="/orders/:orderId/success" element={<Protected><OrderSuccess /></Protected>} />
              <Route path="/orders/my" element={<Protected><Orders /></Protected>} />

              <Route path="/tickets" element={<Protected><MyTickets /></Protected>} />
              <Route path="/my-tickets" element={<Protected><MyTickets /></Protected>} />
              <Route path="/tickets/:ticketId" element={<Protected><TicketDetail /></Protected>} />
              <Route path="/profile" element={<Protected><Profile /></Protected>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </ToastProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
