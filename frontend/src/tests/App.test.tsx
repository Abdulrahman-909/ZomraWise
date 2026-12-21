
import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import App from "../App";

describe("ZomraWise application", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("renders the application brand", () => {
    render(<App />);

    expect(
      screen.getAllByText("ZomraWise").length,
    ).toBeGreaterThan(0);
  });

  it("renders the dashboard", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        name: "به سیستم زمره‌وایز خوش آمدید",
      }),
    ).toBeInTheDocument();
  });

  it("renders the teacher statistics card", () => {
    render(<App />);

    expect(
      screen.getByText("تعداد استادان"),
    ).toBeInTheDocument();
  });

  it("renders the main navigation", () => {
    render(<App />);

    expect(
      screen.getByRole("navigation"),
    ).toBeInTheDocument();
  });

  it("uses right-to-left layout", () => {
    const { container } = render(<App />);

    expect(
      container.querySelector(".app-layout"),
    ).toHaveAttribute("dir", "rtl");
  });

  it("navigates to the teachers page", async () => {
    const user = userEvent.setup();

    render(<App />);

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

    render(<App />);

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

    render(<App />);

    expect(
      screen.getByRole("heading", {
        name: "صفحه یافت نشد",
      }),
    ).toBeInTheDocument();
  });
});
