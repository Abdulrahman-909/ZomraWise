
import { useState } from "react";

import {
  UserRound,
  School,
  LogOut,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import type { UserRole } from "../types/auth";

import "../styles/header.css";


const roleLabels: Record<UserRole, string> = {
  admin: "مدیر سیستم",
  director: "مدیر مکتب",
  deputy: "معاون مکتب",
  academic_manager: "مدیر تدریسی",
  teacher: "استاد",
};


export default function Header() {
  const { user, logout } = useAuth();

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);


  const displayName =
    user?.full_name?.trim() ||
    user?.username ||
    "کاربر";


  const displayRole = user?.is_superuser
    ? "مدیر سیستم"
    : user
      ? roleLabels[user.role]
      : "کاربر";


  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    setError(null);

    try {
      await logout();

    } catch {
      setError(
        "خروج از سیستم موفق نبود. دوباره تلاش کنید.",
      );

    } finally {
      setIsLoggingOut(false);
    }
  }


  return (
    <header className="main-header">

      <div className="header-school">
        <School size={23} />

        <div>
          <strong>
            سیستم مدیریت زمره و تقسیم اوقات
          </strong>

          <span>مدیریت آموزشی مکاتب</span>
        </div>
      </div>


      <div className="header-actions">

        <div className="header-profile">

          <div className="profile-avatar">
            <UserRound size={21} />
          </div>

          <div className="profile-information">
            <strong>{displayName}</strong>
            <span>{displayRole}</span>
          </div>

        </div>

        <div className="header-separator" />

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          aria-label="خروج از سیستم"
          title="خروج از سیستم"
        >

          {isLoggingOut ? (
            <LoaderCircle
              size={19}
              className="login-spinner"
            />
          ) : (
            <LogOut size={19} />
          )}

          <span>
            {isLoggingOut
              ? "در حال خروج..."
              : "خروج"}
          </span>

        </button>

        {error && (
          <div
            className="header-error"
            role="alert"
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

      </div>

    </header>
  );
}
