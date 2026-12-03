import { Route, Routes } from "react-router";
import { useAuth } from "./auth/AuthContext.js";
import { GuestOnly, RequireAuth, RequireOwner } from "./auth/RouteGuards.jsx";
import SessionCheckScreen from "./components/SessionCheckScreen.jsx";
import { useLoadingIndicator } from "./hooks/useLoadingIndicator.js";
import AppLayout from "./layouts/AppLayout.jsx";
import AdminsPage from "./pages/AdminsPage.jsx";
import ConsultationsPage from "./pages/ConsultationsPage.jsx";
import FaqPage from "./pages/FaqPage.jsx";
import HealthPage from "./pages/HealthPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";
import StartupErrorPage from "./pages/StartupErrorPage.jsx";
import SummaryPage from "./pages/SummaryPage.jsx";

function App() {
  const { status } = useAuth();
  const showSessionCheck = useLoadingIndicator(status === "loading");

  if (showSessionCheck) {
    return <SessionCheckScreen />;
  }
  // Wait for /me before choosing a page, so the login page never flashes.
  if (status === "loading") {
    return null;
  }
  if (status === "failed") {
    return <StartupErrorPage />;
  }
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="login" element={<LoginPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<SummaryPage />} />
          <Route path="konsultasi" element={<ConsultationsPage />} />
          <Route path="kesehatan" element={<HealthPage />} />
          <Route path="layanan" element={<ServicesPage />} />
          <Route path="faq" element={<FaqPage />} />
          <Route element={<RequireOwner />}>
            <Route path="kelola-admin" element={<AdminsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
