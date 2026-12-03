import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./AuthContext.js";

// Pages that need a session. Without one, go to /login and remember where we were.
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status !== "signedIn") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

// Kelola admin. An engineer who types the address gets an explanation, not the page.
// Display only: the server answers 403 api.forbidden to anyone but an owner.
export function RequireOwner() {
  const { admin } = useAuth();

  if (admin.role !== "owner") {
    return (
      <section
        role="alert"
        className="flex flex-col gap-2 rounded-2xl border border-line border-b-line-strong bg-card p-6 shadow-card"
      >
        <h2 className="text-2xl font-extrabold text-heading">
          Halaman khusus owner
        </h2>
        <p className="text-sm text-muted">
          Kelola admin hanya bisa dibuka owner. Kalau Anda perlu menambah atau
          mencabut admin, hubungi owner.
        </p>
      </section>
    );
  }
  return <Outlet />;
}

// The login page. Already signed in: go back to where we came from, or to /.
export function GuestOnly() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "signedIn") {
    return <Navigate to={location.state?.from?.pathname ?? "/"} replace />;
  }
  return <Outlet />;
}
