
import { useState } from "react";
import type { FormEvent } from "react";

import {
  GraduationCap,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import axios from "axios";

import { Navigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import "../styles/login.css";


const COPYRIGHT_YEAR = new Date().getFullYear();

export default function LoginPage() {
  const {
    login,
    isAuthenticated,
    isLoading,
    sessionError,
  } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError(null);

    if (!username.trim() || !password) {
      setError(
        "لطفاً نام کاربری و رمز عبور را وارد کنید.",
      );

      return;
    }

    setIsSubmitting(true);

    try {
      await login({
        username: username.trim(),
        password,
      });

    } catch (requestError) {
      if (axios.isAxiosError(requestError)) {
        const status = requestError.response?.status;

        if (status === 401) {
          setError(
            "نام کاربری یا رمز عبور اشتباه است.",
          );

        } else if (status === 403) {
          setError(
            "درخواست ورود معتبر نیست. دوباره تلاش کنید.",
          );

        } else {
          setError(
            "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.",
          );
        }

      } else {
        setError(
          "خطایی رخ داده است. دوباره تلاش کنید.",
        );
      }

    } finally {
      setIsSubmitting(false);
    }
  }


  if (isLoading) {
    return (
      <div className="login-loading">
        <LoaderCircle
          className="login-spinner"
          size={36}
        />

        <p>در حال بررسی حساب کاربری...</p>
      </div>
    );
  }


  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }


  return (
    <main className="login-page" dir="rtl">

      {/* Branding panel */}

      <section className="login-brand-panel">

        <div className="login-decoration decoration-one" />
        <div className="login-decoration decoration-two" />

        <div className="login-brand-content">

          <div className="login-brand-icon">
            <CalendarDays
              size={85}
              strokeWidth={1.3}
            />
          </div>

          <h1>
            مدیریت هوشمند زمره
            <br />
            و تقسیم اوقات
          </h1>

          <p>
            راهکاری هوشمند برای مدیریت ساعات تدریسی،
            تخصیص مضامین و تنظیم تقسیم اوقات
            مکاتب افغانستان.
          </p>

          <div className="login-brand-tag">
            ZomraWise
          </div>

        </div>

        <div className="login-brand-footer">
          سیستم مدیریت آموزشی مکاتب
        </div>

      </section>


      {/* Login form panel */}

      <section className="login-form-panel">

        <div className="login-form-container">

          <div className="login-heading">

            <div className="login-logo">
              <GraduationCap size={36} />
            </div>

            <span className="login-product-name">
              ZomraWise
            </span>

            <h2>ورود به سیستم</h2>

            <p>
              برای ادامه وارد حساب کاربری خود شوید.
            </p>

          </div>


          {(error || sessionError) && (
            <div
              className="login-error"
              role="alert"
            >
              <AlertCircle size={20} />

              <span>
                {error || sessionError}
              </span>
            </div>
          )}


          <form
            className="login-form"
            onSubmit={handleSubmit}
          >

            <div className="login-field">

              <label htmlFor="username">
                نام کاربری
              </label>

              <div className="login-input-wrapper">

                <UserRound size={20} />

                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="نام کاربری خود را وارد کنید"
                  value={username}
                  onChange={(event) =>
                    setUsername(event.target.value)
                  }
                  disabled={isSubmitting}
                  required
                />

              </div>

            </div>


            <div className="login-field">

              <label htmlFor="password">
                رمز عبور
              </label>

              <div className="login-input-wrapper">

                <LockKeyhole size={20} />

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  autoComplete="current-password"
                  placeholder="رمز عبور خود را وارد کنید"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  disabled={isSubmitting}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={
                    showPassword
                      ? "پنهان کردن رمز عبور"
                      : "نمایش رمز عبور"
                  }
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous,
                    )
                  }
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>

              </div>

            </div>


            <button
              type="submit"
              className="login-submit"
              disabled={isSubmitting}
            >

              {isSubmitting ? (
                <>
                  <LoaderCircle
                    size={21}
                    className="login-spinner"
                  />

                  در حال ورود...
                </>
              ) : (
                <>
                  <LogIn size={21} />

                  ورود به سیستم
                </>
              )}

            </button>

          </form>


          <footer className="login-form-footer">

            <span>
              © {COPYRIGHT_YEAR} ZomraWise
            </span>

            <span>
              تمامی حقوق محفوظ است.
            </span>

          </footer>

        </div>

      </section>

    </main>
  );
}
