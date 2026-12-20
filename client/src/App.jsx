import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/supporter/Home";
import MatchDetail from "./pages/supporter/MatchDetail";
import Checkout from "./pages/supporter/Checkout";
import MyTickets from "./pages/supporter/MyTickets";
import TicketDetail from "./pages/supporter/TicketDetail";
import Login from "./pages/supporter/Login";
import Register from "./pages/supporter/Register";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminStadiums from "./pages/admin/AdminStadiums";
import AdminMatches from "./pages/admin/AdminMatches";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminUsers from "./pages/admin/AdminUsers";

function SupporterLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar />
      <main>{children}</main>
      <footer className="border-t mt-12 py-6 text-center text-sm text-gray-500">
        BotolaPass &middot; Projet académique
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SupporterLayout><Home /></SupporterLayout>} />
          <Route path="/matches/:id" element={<SupporterLayout><MatchDetail /></SupporterLayout>} />
          <Route path="/login" element={<SupporterLayout><Login /></SupporterLayout>} />
          <Route path="/register" element={<SupporterLayout><Register /></SupporterLayout>} />
          <Route path="/checkout/:orderId" element={<SupporterLayout><ProtectedRoute><Checkout /></ProtectedRoute></SupporterLayout>} />
          <Route path="/my-tickets" element={<SupporterLayout><ProtectedRoute><MyTickets /></ProtectedRoute></SupporterLayout>} />
          <Route path="/tickets/:id" element={<SupporterLayout><ProtectedRoute><TicketDetail /></ProtectedRoute></SupporterLayout>} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="stadiums" element={<AdminStadiums />} />
            <Route path="matches" element={<AdminMatches />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
