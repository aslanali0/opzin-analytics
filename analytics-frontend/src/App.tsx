import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import SalesDashboard from "./pages/sales/SalesDashboard";
import "./index.css";
import "./App.css";
import AuthPage from "./pages/auth/AuthPage";
import SaleDetailPage from "./pages/sales/SaleDetailPage";
import SaleReviewPage from "./pages/sales/SaleReviewPage";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/review" element={<SaleReviewPage />} />
        <Route path="/" element={<AuthPage />} />
        <Route path="/sales" element={<SalesDashboard />} />
        <Route path="/sales/:id" element={<SaleDetailPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <SalesDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="*"
          element={<div className="p-10">404 - Page Not Found</div>}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
