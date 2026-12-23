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
  fireEvent,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import AcademicYearsTab from "../features/academic-years/AcademicYearsTab";

import {
  schoolApi,
  academicYearApi,
} from "../services/schools";

import type {
  School,
  AcademicYear,
} from "../types/school";


vi.mock("../services/schools", () => ({
  schoolApi: {
    list: vi.fn(),
  },
  academicYearApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}));


const sampleSchool: School = {
  id: 1,
  name: "Sample School",
  code: "SCH-001",
  school_type: "private",
  school_type_display: "Private",
  province: "Kabul",
  district: "",
  address: "",
  phone: "",
  email: "",
  director_name: "",
  is_active: true,
  created_at: "2026-03-21T00:00:00Z",
  updated_at: "2026-03-21T00:00:00Z",
};


const sampleYear: AcademicYear = {
  id: 1,
  school: 1,
  school_name: "Sample School",
  name: "1405",
  start_date: "2026-03-21",
  end_date: "2027-03-20",
  is_active: true,
  created_at: "2026-03-21T00:00:00Z",
  updated_at: "2026-03-21T00:00:00Z",
};


function mockSchools(
  schools: School[] = [sampleSchool],
) {
  vi.mocked(schoolApi.list).mockResolvedValue({
    count: schools.length,
    next: null,
    previous: null,
    results: schools,
  });
}


function mockYears(
  years: AcademicYear[] = [],
) {
  vi.mocked(academicYearApi.list).mockResolvedValue({
    count: years.length,
    next: null,
    previous: null,
    results: years,
  });
}


function renderAcademicYears() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AcademicYearsTab />
    </QueryClientProvider>,
  );
}


describe("Academic year management", () => {

  beforeEach(() => {
    vi.resetAllMocks();

    mockSchools();
    mockYears();
  });


  it("requires a registered school", async () => {
    mockSchools([]);

    renderAcademicYears();

    expect(
      await screen.findByText(
        "هنوز مکتبی ثبت نشده است",
      ),
    ).toBeInTheDocument();
  });


  it("displays an empty academic year list", async () => {
    renderAcademicYears();

    expect(
      await screen.findByText(
        "هنوز سال تعلیمی ثبت نشده است",
      ),
    ).toBeInTheDocument();
  });


  it("displays registered academic years", async () => {
    mockYears([sampleYear]);

    renderAcademicYears();

    expect(
      await screen.findByRole("heading", {
        name: "سال تعلیمی 1405",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("فعال", {
        exact: true,
      }),
    ).toBeInTheDocument();
  });


  it("filters academic years by school", async () => {
    const user = userEvent.setup();

    const secondSchool: School = {
      ...sampleSchool,
      id: 2,
      name: "Second School",
      code: "SCH-002",
    };

    const secondYear: AcademicYear = {
      ...sampleYear,
      id: 2,
      school: 2,
      school_name: "Second School",
      name: "1406",
    };

    mockSchools([
      sampleSchool,
      secondSchool,
    ]);

    mockYears([
      sampleYear,
      secondYear,
    ]);

    renderAcademicYears();

    expect(
      await screen.findByRole("heading", {
        name: "سال تعلیمی 1405",
      }),
    ).toBeInTheDocument();

    await user.selectOptions(
      screen.getByLabelText("انتخاب مکتب"),
      "2",
    );

    expect(
      screen.getByRole("heading", {
        name: "سال تعلیمی 1406",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "سال تعلیمی 1405",
      }),
    ).not.toBeInTheDocument();
  });


  it("creates an academic year", async () => {
    const user = userEvent.setup();

    vi.mocked(
      academicYearApi.create,
    ).mockImplementation(async (data) => {
      const createdYear = {
        ...sampleYear,
        ...data,
      };

      mockYears([createdYear]);

      return createdYear;
    });

    renderAcademicYears();

    await user.click(
      await screen.findByRole("button", {
        name: "ثبت سال تعلیمی جدید",
      }),
    );

    await user.type(
      screen.getByLabelText(/نام سال تعلیمی/),
      "1405",
    );

    fireEvent.change(
      screen.getByLabelText(/تاریخ آغاز/),
      {
        target: {
          value: "2026-03-21",
        },
      },
    );

    fireEvent.change(
      screen.getByLabelText(/تاریخ ختم/),
      {
        target: {
          value: "2027-03-20",
        },
      },
    );

    await user.click(
      screen.getByRole("checkbox", {
        name: "سال تعلیمی فعال است",
      }),
    );

    await user.click(
      screen.getByRole("button", {
        name: "ذخیره معلومات",
      }),
    );

    await waitFor(() => {
      expect(
        academicYearApi.create,
      ).toHaveBeenCalledWith({
        school: 1,
        name: "1405",
        start_date: "2026-03-21",
        end_date: "2027-03-20",
        is_active: true,
      });
    });

    expect(
      await screen.findByRole("heading", {
        name: "سال تعلیمی 1405",
      }),
    ).toBeInTheDocument();
  });


  it("updates an existing academic year", async () => {
    const user = userEvent.setup();

    mockYears([sampleYear]);

    vi.mocked(
      academicYearApi.update,
    ).mockImplementation(async (_id, data) => {
      const updatedYear = {
        ...sampleYear,
        ...data,
      };

      mockYears([updatedYear]);

      return updatedYear;
    });

    renderAcademicYears();

    await user.click(
      await screen.findByRole("button", {
        name: "ویرایش معلومات",
      }),
    );

    const nameInput =
      screen.getByLabelText(/نام سال تعلیمی/);

    expect(nameInput).toHaveValue("1405");

    await user.clear(nameInput);
    await user.type(nameInput, "1405-A");

    await user.click(
      screen.getByRole("button", {
        name: "ذخیره معلومات",
      }),
    );

    await waitFor(() => {
      expect(
        academicYearApi.update,
      ).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          name: "1405-A",
        }),
      );
    });

    expect(
      await screen.findByRole("heading", {
        name: "سال تعلیمی 1405-A",
      }),
    ).toBeInTheDocument();
  });


  it("cancels registration without saving", async () => {
    const user = userEvent.setup();

    renderAcademicYears();

    await user.click(
      await screen.findByRole("button", {
        name: "ثبت سال تعلیمی جدید",
      }),
    );

    await user.click(
      screen.getByRole("button", {
        name: "انصراف",
      }),
    );

    expect(
      screen.queryByRole("heading", {
        name: "ثبت سال تعلیمی جدید",
      }),
    ).not.toBeInTheDocument();

    expect(
      academicYearApi.create,
    ).not.toHaveBeenCalled();
  });


  it("displays an API loading error", async () => {
    vi.mocked(
      academicYearApi.list,
    ).mockRejectedValue(
      new Error("Network error"),
    );

    renderAcademicYears();

    expect(
      await screen.findByText(
        "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "تلاش مجدد",
      }),
    ).toBeInTheDocument();
  });

});
