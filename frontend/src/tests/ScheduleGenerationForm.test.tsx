import { describe, expect, it, vi } from "vitest";

import {
  render,
  screen,
  fireEvent,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import ScheduleGenerationForm from "../features/periods/ScheduleGenerationForm";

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
  options: {
    shift?: Shift;
    hasExistingSchedule?: boolean;
    isGenerating?: boolean;
    defaultPeriodDuration?: number;
    error?: string | null;
  } = {},
) {
  const onSubmit = vi.fn();

  render(
    <ScheduleGenerationForm
      shift={options.shift ?? sampleShift}
      defaultPeriodDuration={
        options.defaultPeriodDuration ?? 45
      }
      hasExistingSchedule={
        options.hasExistingSchedule ?? false
      }
      isGenerating={
        options.isGenerating ?? false
      }
      error={options.error ?? null}
      onSubmit={onSubmit}
    />,
  );

  return { onSubmit };
}


function generateButton() {
  return screen.getByRole("button", {
    name: "تولید خودکار ساعات درسی",
  });
}


function periodsInput() {
  return screen.getByLabelText(
    "تعداد ساعات درسی روزانه",
  );
}


function durationInput() {
  return screen.getByLabelText(
    "مدت هر درس (دقیقه)",
  );
}


function breakDurationInput() {
  return screen.getByLabelText(
    "مدت تفریح (دقیقه)",
  );
}


function breakAfterInput() {
  return screen.getByLabelText(
    "تفریح بعد از درس شماره",
  );
}


describe("Schedule generation form", () => {

  it("renders the schedule generation form", () => {
    renderForm();

    expect(
      screen.getByRole("heading", {
        name: "تولید خودکار ساعات درسی",
      }),
    ).toBeInTheDocument();
  });


  it("selects Saturday through Thursday by default", () => {
    renderForm();

    const workingDays = [
      "شنبه",
      "یکشنبه",
      "دوشنبه",
      "سه‌شنبه",
      "چهارشنبه",
      "پنجشنبه",
    ];

    workingDays.forEach((day) => {
      expect(
        screen.getByRole("checkbox", {
          name: day,
          exact: true,
        }),
      ).toBeChecked();
    });

    expect(
      screen.getByRole("checkbox", {
        name: "جمعه",
        exact: true,
      }),
    ).not.toBeChecked();
  });


  it("uses the default generation settings", () => {
    renderForm();

    expect(periodsInput()).toHaveValue(6);
    expect(durationInput()).toHaveValue(45);
    expect(breakDurationInput()).toHaveValue(15);
    expect(breakAfterInput()).toHaveValue(3);
  });


  it("calculates the default weekly capacity", () => {
    renderForm();

    expect(
      screen.getByText("36", {
        exact: true,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("285", {
        exact: true,
      }),
    ).toBeInTheDocument();
  });


  it("submits valid schedule generation data", async () => {
    const user = userEvent.setup();

    const { onSubmit } = renderForm();

    await user.click(generateButton());

    expect(onSubmit).toHaveBeenCalledWith({
      working_days: [0, 1, 2, 3, 4, 5],
      periods_per_day: 6,
      period_duration: 45,
      break_after: 3,
      break_duration: 15,
    });
  });


  it("allows Friday to be selected", async () => {
    const user = userEvent.setup();

    const { onSubmit } = renderForm();

    await user.click(
      screen.getByRole("checkbox", {
        name: "جمعه",
        exact: true,
      }),
    );

    await user.click(generateButton());

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        working_days: [0, 1, 2, 3, 4, 5, 6],
      }),
    );
  });


  it("rejects an empty working day selection", async () => {
    const user = userEvent.setup();

    const { onSubmit } = renderForm();

    const selectedDays = screen
      .getAllByRole("checkbox")
      .filter((checkbox) =>
        (checkbox as HTMLInputElement).checked,
      );

    for (const checkbox of selectedDays) {
      await user.click(checkbox);
    }

    await user.click(generateButton());

    expect(onSubmit).not.toHaveBeenCalled();

    expect(
      screen.getByRole("alert"),
    ).toHaveTextContent(
      "حداقل یک روز کاری را انتخاب کنید.",
    );
  });


  it("prevents schedules exceeding shift duration", () => {
    const { onSubmit } = renderForm();

    fireEvent.change(periodsInput(), {
      target: { value: "8" },
    });

    expect(generateButton()).toBeDisabled();

    expect(
      screen.getByRole("alert"),
    ).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("rejects zero daily teaching periods", async () => {
    const user = userEvent.setup();

    const { onSubmit } = renderForm();

    fireEvent.change(periodsInput(), {
      target: { value: "0" },
    });

    expect(periodsInput()).toBeInvalid();

    await user.click(generateButton());

    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("rejects invalid break positions", async () => {
    const user = userEvent.setup();

    const { onSubmit } = renderForm();

    fireEvent.change(breakAfterInput(), {
      target: { value: "6" },
    });

    expect(breakAfterInput()).toBeInvalid();

    await user.click(generateButton());

    expect(onSubmit).not.toHaveBeenCalled();
  });


  it("supports schedules without breaks", async () => {
    const user = userEvent.setup();

    const { onSubmit } = renderForm();

    fireEvent.change(breakDurationInput(), {
      target: { value: "0" },
    });

    expect(breakAfterInput()).toBeDisabled();

    await user.click(generateButton());

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        break_after: null,
        break_duration: 0,
      }),
    );
  });


  it("protects existing schedules", () => {
    renderForm({
      hasExistingSchedule: true,
    });

    expect(generateButton()).toBeDisabled();

    expect(
      screen.getByRole("alert"),
    ).toBeInTheDocument();
  });


  it("prevents generation for inactive shifts", () => {
    renderForm({
      shift: {
        ...sampleShift,
        is_active: false,
      },
    });

    expect(generateButton()).toBeDisabled();

    expect(
      screen.getByRole("alert"),
    ).toHaveTextContent(
      "این شیفت غیرفعال است.",
    );
  });


  it("uses the configured lesson duration", () => {
    renderForm({
      defaultPeriodDuration: 40,
    });

    expect(durationInput()).toHaveValue(40);
  });


  it("disables generation while saving", () => {
    renderForm({
      isGenerating: true,
    });

    expect(
      screen.getByRole("button", {
        name: "در حال تولید برنامه...",
      }),
    ).toBeDisabled();
  });


  it("displays a server error", () => {
    renderForm({
      error: "Schedule generation failed.",
    });

    expect(
      screen.getByRole("alert"),
    ).toHaveTextContent(
      "Schedule generation failed.",
    );
  });

});
