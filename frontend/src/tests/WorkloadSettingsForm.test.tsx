import { describe, expect, it, vi } from "vitest";

import {
  render,
  screen,
  fireEvent,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import WorkloadSettingsForm from "../features/workloads/WorkloadSettingsForm";

import type {
  SchoolType,
  SchoolSettings,
} from "../types/school";


function renderForm(
  schoolType: SchoolType = "private",
  settings?: SchoolSettings,
) {
  const onSubmit = vi.fn();

  render(
    <WorkloadSettingsForm
      academicYearId={1}
      schoolType={schoolType}
      settings={settings}
      isSaving={false}
      error={null}
      onSubmit={onSubmit}
    />,
  );

  return { onSubmit };
}


function minimumInput() {
  return screen.getByLabelText(
    "حداقل ساعات تدریسی در هفته",
  );
}


function maximumInput() {
  return screen.getByLabelText(
    "حداکثر ساعات تدریسی در هفته",
  );
}


function durationInput() {
  return screen.getByLabelText(
    "مدت هر ساعت درسی (دقیقه)",
  );
}


async function submitForm() {
  const user = userEvent.setup();

  await user.click(
    screen.getByRole("button", {
      name: "ذخیره تنظیمات",
    }),
  );
}


describe("Teacher workload settings", () => {

  it("uses private school workload defaults", () => {
    renderForm("private");

    expect(minimumInput()).toHaveValue(0);
    expect(maximumInput()).toHaveValue(36);
  });


  it("uses public school workload defaults", () => {
    renderForm("public");

    expect(minimumInput()).toHaveValue(24);
    expect(maximumInput()).toHaveValue(30);
  });


  it("submits valid private school settings", async () => {
    const { onSubmit } = renderForm("private");

    await submitForm();

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        academic_year: 1,
        minimum_teacher_workload: 0,
        maximum_teacher_workload: 36,
        default_period_duration: 45,
      }),
    );
  });


  it("submits valid public school settings", async () => {
    const { onSubmit } = renderForm("public");

    await submitForm();

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        minimum_teacher_workload: 24,
        maximum_teacher_workload: 30,
      }),
    );
  });


  it("rejects private workload above 36", async () => {
    const { onSubmit } = renderForm("private");

    fireEvent.change(maximumInput(), {
      target: { value: "37" },
    });

    expect(maximumInput()).toBeInvalid();

    await submitForm();

    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("rejects public workload above 30", async () => {
    const { onSubmit } = renderForm("public");

    fireEvent.change(maximumInput(), {
      target: { value: "31" },
    });

    expect(maximumInput()).toBeInvalid();

    await submitForm();

    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("rejects public minimum below 24", async () => {
    const { onSubmit } = renderForm("public");

    fireEvent.change(minimumInput(), {
      target: { value: "23" },
    });

    expect(minimumInput()).toBeInvalid();

    await submitForm();

    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("rejects maximum below minimum", async () => {
    const { onSubmit } = renderForm("private");

    fireEvent.change(minimumInput(), {
      target: { value: "30" },
    });

    fireEvent.change(maximumInput(), {
      target: { value: "25" },
    });

    await submitForm();

    expect(onSubmit).not.toHaveBeenCalled();

    expect(
      screen.getByRole("alert"),
    ).toBeInTheDocument();
  });


  it("rejects zero period duration", async () => {
    const { onSubmit } = renderForm();

    fireEvent.change(durationInput(), {
      target: { value: "0" },
    });

    expect(durationInput()).toBeInvalid();

    await submitForm();

    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("loads existing saved settings", () => {
    const settings: SchoolSettings = {
      id: 1,
      academic_year: 1,
      academic_year_name: "1405",
      minimum_teacher_workload: 10,
      maximum_teacher_workload: 32,
      default_period_duration: 40,
      prioritize_specialization: true,
      allow_secondary_subjects: false,
      balance_teacher_workloads: true,
      created_at: "2026-12-23T00:00:00Z",
      updated_at: "2026-12-23T00:00:00Z",
    };

    renderForm("private", settings);

    expect(minimumInput()).toHaveValue(10);
    expect(maximumInput()).toHaveValue(32);
    expect(durationInput()).toHaveValue(40);

    expect(
      screen.getByRole("checkbox", {
        name: "اجازه تخصیص مضامین اضافی",
      }),
    ).not.toBeChecked();
  });


  it("restores default workload settings", async () => {
    const user = userEvent.setup();

    renderForm("private");

    fireEvent.change(maximumInput(), {
      target: { value: "32" },
    });

    fireEvent.change(durationInput(), {
      target: { value: "40" },
    });

    await user.click(
      screen.getByRole("button", {
        name: "بازگرداندن مقادیر پیش‌فرض",
      }),
    );

    expect(minimumInput()).toHaveValue(0);
    expect(maximumInput()).toHaveValue(36);
    expect(durationInput()).toHaveValue(45);
  });


  it("submits updated allocation preferences", async () => {
    const user = userEvent.setup();

    const { onSubmit } = renderForm();

    await user.click(
      screen.getByRole("checkbox", {
        name: "اجازه تخصیص مضامین اضافی",
      }),
    );

    await submitForm();

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        allow_secondary_subjects: false,
      }),
    );
  });

});
