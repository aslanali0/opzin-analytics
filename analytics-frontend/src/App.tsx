import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import SalesDashboard from "./pages/sales/SalesDashboard";
import "./index.css";
import "./App.css";
import AuthPage from "./pages/auth/AuthPage";
import SaleDetailPage from "./pages/sales/SaleDetailPage";
import SaleReviewPage from "./pages/sales/SaleReviewPage";
import InsightsPage from "./pages/insights/InsightsPage";
import AdminPage from "./pages/admin/AdminPage";
import { jwtDecode } from "jwt-decode";
import { AuthProvider, useAuth } from "./features/auth/AuthContext";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/" replace />;
  const decoded = jwtDecode(token);
  if (decoded?.exp && decoded.exp * 1000 < Date.now())
    return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  return isAdmin ? <>{children}</> : <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/review" element={<SaleReviewPage />} />
          <Route path="/" element={<AuthPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <SalesDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sales/:id"
            element={
              <ProtectedRoute>
                <SaleDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/insights"
            element={
              <ProtectedRoute>
                <InsightsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminRoute>
                  <AdminPage />
                </AdminRoute>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
