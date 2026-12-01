import { Navigate, Route, Routes } from "react-router";
import { useAuth } from "./auth/AuthContext.js";
import { GuestOnly, RequireAuth } from "./auth/RouteGuards.jsx";
import SessionCheckScreen from "./components/SessionCheckScreen.jsx";
import { useLoadingIndicator } from "./hooks/useLoadingIndicator.js";
import AppLayout from "./layouts/AppLayout.jsx";
import ConsultationsPage from "./pages/ConsultationsPage.jsx";
import HealthPage from "./pages/HealthPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import StartupErrorPage from "./pages/StartupErrorPage.jsx";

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
          {/* No Ringkasan page yet (stage 3), so / opens Konsultasi for now. */}
          <Route index element={<Navigate to="/konsultasi" replace />} />
          <Route path="konsultasi" element={<ConsultationsPage />} />
          <Route path="kesehatan" element={<HealthPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
