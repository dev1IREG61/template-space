import { BrowserRouter, Routes, Route } from "react-router-dom";
import TemplateGallery from "./pages/TemplateGallery";
import SignInPage from "./pages/SignInPage";
import AuthPage from "./pages/AuthPage";
import SubdomainPage from "./pages/SubdomainPage";
import DeploymentPage from "./pages/DeploymentPage";
import DomainPage from "./pages/DomainPage";
import CartPage from "./pages/CartPage";
import DashboardPage from "./pages/DashboardPage";
import FavoritesPage from "./pages/FavoritesPage";
import TemplateDetailPage from "./pages/TemplateDetailPage";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/" element={<ProtectedRoute><TemplateGallery /></ProtectedRoute>} />
        <Route path="/templates/:id" element={<ProtectedRoute><TemplateDetailPage /></ProtectedRoute>} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/subdomain" element={<ProtectedRoute><SubdomainPage /></ProtectedRoute>} />
        <Route path="/deploy" element={<ProtectedRoute><DeploymentPage /></ProtectedRoute>} />
        <Route path="/domain" element={<ProtectedRoute><DomainPage /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
