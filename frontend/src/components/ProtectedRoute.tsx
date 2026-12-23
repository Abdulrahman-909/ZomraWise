
import { Navigate, Outlet } from "react-router-dom";

import {
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";


export default function ProtectedRoute() {
  const {
    isAuthenticated,
    isLoading,
    sessionError,
    refreshUser,
  } = useAuth();

  if (isLoading) {
    return (
      <div className="login-loading" dir="rtl">
        <LoaderCircle
          size={36}
          className="login-spinner"
        />

        <p>در حال بررسی حساب کاربری...</p>
      </div>
    );
  }

  if (sessionError && !isAuthenticated) {
    return (
      <div className="login-loading" dir="rtl">
        <AlertCircle size={40} />

        <h2>خطا در ارتباط با سرور</h2>

        <p>{sessionError}</p>

        <button
          type="button"
          className="login-submit"
          style={{ padding: "0 24px" }}
          onClick={() => void refreshUser()}
        >
          <RefreshCw size={20} />

          تلاش مجدد
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
