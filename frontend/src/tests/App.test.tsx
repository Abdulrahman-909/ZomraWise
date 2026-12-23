
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import App from "../App";

import { AuthContext } from "../contexts/AuthContext";

import type {
  AuthContextValue,
} from "../contexts/AuthContext";

import type { User } from "../types/auth";


// ============================================================
// TEST USER
// ============================================================

const adminUser: User = {
  id: 1,
  username: "test_admin",
  first_name: "Ahmad",
  last_name: "Rahimi",
  full_name: "Ahmad Rahimi",
  role: "admin",
  is_superuser: true,
};


// ============================================================
// AUTHENTICATION TEST HELPER
// ============================================================

function renderApp(
  overrides: Partial<AuthContextValue> = {},
) {
  const auth: AuthContextValue = {
    user: adminUser,
    isAuthenticated: true,
    isLoading: false,
    isSuperuser: true,
    sessionError: null,

    login: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn().mockResolvedValue(undefined),
    refreshUser: vi.fn().mockResolvedValue(undefined),

    ...overrides,
  };

  const result = render(
    <AuthContext.Provider value={auth}>
      <App />
    </AuthContext.Provider>,
  );

  return {
    ...result,
    auth,
  };
}


function renderUnauthenticatedApp(
  overrides: Partial<AuthContextValue> = {},
) {
  return renderApp({
    user: null,
    isAuthenticated: false,
    isSuperuser: false,

    ...overrides,
  });
}


// ============================================================
// APPLICATION TESTS
// ============================================================

describe("ZomraWise application", () => {

  beforeEach(() => {
    window.history.replaceState({}, "", "/");
  });


  it("renders the application brand", () => {
    renderApp();

    expect(
      screen.getAllByText("ZomraWise").length,
    ).toBeGreaterThan(0);
  });


  it("renders the dashboard", () => {
    renderApp();

    expect(
      screen.getByRole("heading", {
        name: "به سیستم زمره‌وایز خوش آمدید",
      }),
    ).toBeInTheDocument();
  });


  it("renders the teacher statistics card", () => {
    renderApp();

    expect(
      screen.getByText("تعداد استادان"),
    ).toBeInTheDocument();
  });


  it("renders the main navigation", () => {
    renderApp();

    expect(
      screen.getByRole("navigation"),
    ).toBeInTheDocument();
  });


  it("uses right-to-left layout", () => {
    const { container } = renderApp();

    expect(
      container.querySelector(".app-layout"),
    ).toHaveAttribute("dir", "rtl");
  });


  it("navigates to the teachers page", async () => {
    const user = userEvent.setup();

    renderApp();

    await user.click(
      screen.getByRole("link", {
        name: "استادان",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "مدیریت استادان",
      }),
    ).toBeInTheDocument();
  });


  it("navigates to the reports page", async () => {
    const user = userEvent.setup();

    renderApp();

    await user.click(
      screen.getByRole("link", {
        name: "گزارشات",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "گزارشات",
      }),
    ).toBeInTheDocument();
  });


  it("displays a fallback for unknown routes", () => {
    window.history.replaceState(
      {},
      "",
      "/unknown-page",
    );

    renderApp();

    expect(
      screen.getByRole("heading", {
        name: "صفحه یافت نشد",
      }),
    ).toBeInTheDocument();
  });

});


// ============================================================
// AUTHENTICATION TESTS
// ============================================================

describe("ZomraWise authentication", () => {

  beforeEach(() => {
    window.history.replaceState({}, "", "/");
  });


  it("redirects unauthenticated users to login", async () => {
    renderUnauthenticatedApp();

    expect(
      await screen.findByRole("heading", {
        name: "ورود به سیستم",
      }),
    ).toBeInTheDocument();

    expect(window.location.pathname).toBe("/login");
  });


  it("protects the settings page", async () => {
    window.history.replaceState(
      {},
      "",
      "/settings",
    );

    renderUnauthenticatedApp();

    expect(
      await screen.findByRole("heading", {
        name: "ورود به سیستم",
      }),
    ).toBeInTheDocument();

    expect(window.location.pathname).toBe("/login");
  });


  it("redirects authenticated users away from login", async () => {
    window.history.replaceState(
      {},
      "",
      "/login",
    );

    renderApp();

    expect(
      await screen.findByRole("heading", {
        name: "به سیستم زمره‌وایز خوش آمدید",
      }),
    ).toBeInTheDocument();

    expect(window.location.pathname).toBe("/");
  });


  it("displays the authenticated user's name", () => {
    renderApp();

    expect(
      screen.getByText("Ahmad Rahimi"),
    ).toBeInTheDocument();
  });


  it("displays the administrator role", () => {
    renderApp();

    expect(
      screen.getByText("مدیر سیستم"),
    ).toBeInTheDocument();
  });


  it("calls logout when the logout button is clicked", async () => {
    const user = userEvent.setup();

    const { auth } = renderApp();

    await user.click(
      screen.getByRole("button", {
        name: "خروج از سیستم",
      }),
    );

    await waitFor(() => {
      expect(auth.logout).toHaveBeenCalledTimes(1);
    });
  });


  it("displays the session loading screen", () => {
    renderApp({
      user: null,
      isAuthenticated: false,
      isSuperuser: false,
      isLoading: true,
    });

    expect(
      screen.getByText(
        "در حال بررسی حساب کاربری...",
      ),
    ).toBeInTheDocument();
  });

});
