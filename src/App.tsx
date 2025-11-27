import { BrowserRouter, Routes, Route } from "react-router-dom";
import TemplateGallery from "./pages/TemplateGallery";
import AuthPage from "./pages/AuthPage";
import DeploymentPage from "./pages/DeploymentPage";
import DomainPage from "./pages/DomainPage";
import CartPage from "./pages/CartPage";
import DashboardPage from "./pages/DashboardPage";
import FavoritesPage from "./pages/FavoritesPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TemplateGallery />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/deploy" element={<DeploymentPage />} />
        <Route path="/domain" element={<DomainPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
      </Routes>
    </BrowserRouter>
  );
}
