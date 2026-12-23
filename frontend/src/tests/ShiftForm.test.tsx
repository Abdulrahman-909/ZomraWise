import { describe, expect, it, vi } from "vitest";

import {
  render,
  screen,
  fireEvent,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import ShiftForm from "../features/shifts/ShiftForm";

import type { Shift } from "../types/school";


const sampleShift: Shift = {
  id: 1,
  academic_year: 1,
  academic_year_name: "1405",
  name: "Morning Shift",
  code: "MORNING",
  start_time: "07:00:00",
  end_time: "12:00:00",
  is_active: true,
  weekly_capacity: 0,
  created_at: "2026-12-23T00:00:00Z",
  updated_at: "2026-12-23T00:00:00Z",
};


function renderForm(
  shift?: Shift,
  isSaving = false,
  error: string | null = null,
) {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();

  render(
    <ShiftForm
      academicYearId={1}
      academicYearName="1405"
      schoolName="Sample School"
      shift={shift}
      isSaving={isSaving}
      error={error}
      onSubmit={onSubmit}
      onCancel={onCancel}
    />,
  );

  return { onSubmit, onCancel };
}


async function fillRequiredFields() {
  const user = userEvent.setup();

  await user.type(
    screen.getByLabelText(/نام شیفت/),
    "Morning Shift",
  );

  await user.type(
    screen.getByLabelText(/کود شیفت/),
    "MORNING",
  );
}


async function submitForm() {
  const user = userEvent.setup();

  await user.click(
    screen.getByRole("button", {
      name: "ذخیره شیفت",
    }),
  );
}


describe("Shift management form", () => {

  it("renders the shift registration form", () => {
    renderForm();

    expect(
      screen.getByRole("heading", {
        name: "ثبت شیفت جدید",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("مکتب: Sample School"),
    ).toBeInTheDocument();
  });


  it("uses the default shift times", () => {
    renderForm();

    expect(
      screen.getByLabelText(/ساعت آغاز/),
    ).toHaveValue("07:00");

    expect(
      screen.getByLabelText(/ساعت ختم/),
    ).toHaveValue("12:00");
  });


  it("submits a valid shift", async () => {
    const { onSubmit } = renderForm();

    await fillRequiredFields();
    await submitForm();

    expect(onSubmit).toHaveBeenCalledWith({
      academic_year: 1,
      name: "Morning Shift",
      code: "MORNING",
      start_time: "07:00:00",
      end_time: "12:00:00",
      is_active: true,
    });
  });


  it("rejects an empty shift name", async () => {
    const { onSubmit } = renderForm();

    const user = userEvent.setup();

    await user.type(
      screen.getByLabelText(/کود شیفت/),
      "MORNING",
    );

    await submitForm();

    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("rejects an empty shift code", async () => {
    const { onSubmit } = renderForm();

    const user = userEvent.setup();

    await user.type(
      screen.getByLabelText(/نام شیفت/),
      "Morning Shift",
    );

    await submitForm();

    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("rejects an end time before the start time", async () => {
    const { onSubmit } = renderForm();

    await fillRequiredFields();

    fireEvent.change(
      screen.getByLabelText(/ساعت ختم/),
      {
        target: { value: "06:00" },
      },
    );

    await submitForm();

    expect(onSubmit).not.toHaveBeenCalled();

    expect(
      screen.getByRole("alert"),
    ).toBeInTheDocument();
  });


  it("rejects equal start and end times", async () => {
    const { onSubmit } = renderForm();

    await fillRequiredFields();

    fireEvent.change(
      screen.getByLabelText(/ساعت ختم/),
      {
        target: { value: "07:00" },
      },
    );

    await submitForm();

    expect(onSubmit).not.toHaveBeenCalled();

    expect(
      screen.getByRole("alert"),
    ).toBeInTheDocument();
  });


  it("loads existing shift information", () => {
    renderForm(sampleShift);

    expect(
      screen.getByRole("heading", {
        name: "ویرایش شیفت",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/نام شیفت/),
    ).toHaveValue("Morning Shift");

    expect(
      screen.getByLabelText(/کود شیفت/),
    ).toHaveValue("MORNING");
  });


  it("submits updated shift information", async () => {
    const { onSubmit } = renderForm(sampleShift);

    const user = userEvent.setup();

    const nameInput =
      screen.getByLabelText(/نام شیفت/);

    await user.clear(nameInput);

    await user.type(
      nameInput,
      "Updated Morning Shift",
    );

    await submitForm();

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Updated Morning Shift",
        academic_year: 1,
      }),
    );
  });


  it("allows a shift to be deactivated", async () => {
    const { onSubmit } = renderForm(sampleShift);

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("checkbox", {
        name: "شیفت فعال است",
      }),
    );

    await submitForm();

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        is_active: false,
      }),
    );
  });


  it("cancels without submitting", async () => {
    const { onSubmit, onCancel } = renderForm();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: "انصراف",
      }),
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("disables submission while saving", () => {
    renderForm(sampleShift, true);

    expect(
      screen.getByRole("button", {
        name: "در حال ذخیره...",
      }),
    ).toBeDisabled();
  });


  it("displays a server error", () => {
    renderForm(
      undefined,
      false,
      "Unable to save shift.",
    );

    expect(
      screen.getByRole("alert"),
    ).toHaveTextContent("Unable to save shift.");
  });

});
