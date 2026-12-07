import { Route, Routes } from "react-router";
import { useAuth } from "./auth/AuthContext.js";
import { GuestOnly, RequireAuth, RequireOwner } from "./auth/RouteGuards.jsx";
import SessionCheckScreen from "./components/SessionCheckScreen.jsx";
import {
  ONLY_WHEN_SLOW_MS,
  useLoadingIndicator,
} from "./hooks/useLoadingIndicator.js";
import AppLayout from "./layouts/AppLayout.jsx";
import AdminsPage from "./pages/AdminsPage.jsx";
import ChatsPage from "./pages/ChatsPage.jsx";
import ConsultationsPage from "./pages/ConsultationsPage.jsx";
import FaqPage from "./pages/FaqPage.jsx";
import HealthPage from "./pages/HealthPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";
import StartupErrorPage from "./pages/StartupErrorPage.jsx";
import SummaryPage from "./pages/SummaryPage.jsx";
import LiveSocketProvider from "./realtime/LiveSocketProvider.jsx";

function App() {
  const { status } = useAuth();
  const showSessionCheck = useLoadingIndicator(
    status === "loading",
    ONLY_WHEN_SLOW_MS,
  );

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
        {/* One live chat socket for the whole signed-in session; it closes on logout */}
        <Route
          element={
            <LiveSocketProvider>
              <AppLayout />
            </LiveSocketProvider>
          }
        >
          <Route index element={<SummaryPage />} />
          <Route path="percakapan" element={<ChatsPage />} />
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
