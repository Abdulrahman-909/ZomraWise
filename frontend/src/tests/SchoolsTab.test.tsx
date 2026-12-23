import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import SchoolsTab from "../features/schools/SchoolsTab";

import { schoolApi } from "../services/schools";

import type {
  School,
  SchoolInput,
} from "../types/school";

vi.mock("../services/schools", () => ({
  schoolApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}));

const sampleSchool: School = {
  id: 1,
  name: "Sample High School",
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
  created_at: "2026-12-23T00:00:00Z",
  updated_at: "2026-12-23T00:00:00Z",
};

function mockSchools(schools: School[] = []) {
  vi.mocked(schoolApi.list).mockResolvedValue({
    count: schools.length,
    next: null,
    previous: null,
    results: schools,
  });
}

function renderSchools() {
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
      <SchoolsTab />
    </QueryClientProvider>,
  );
}

describe("School management", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockSchools();
  });

  it("displays the empty school list", async () => {
    renderSchools();

    expect(
      await screen.findByText(
        "هنوز مکتبی ثبت نشده است",
      ),
    ).toBeInTheDocument();
  });

  it("displays registered schools", async () => {
    mockSchools([sampleSchool]);

    renderSchools();

    expect(
      await screen.findByText(sampleSchool.name),
    ).toBeInTheDocument();

    expect(
      screen.getByText(sampleSchool.code),
    ).toBeInTheDocument();
  });

  it("opens the school registration form", async () => {
    const user = userEvent.setup();

    renderSchools();

    await user.click(
      screen.getByRole("button", {
        name: "ثبت مکتب جدید",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "ثبت مکتب جدید",
      }),
    ).toBeInTheDocument();
  });

  it("displays public school workload limits", async () => {
    const user = userEvent.setup();

    renderSchools();

    await user.click(
      screen.getByRole("button", {
        name: "ثبت مکتب جدید",
      }),
    );

    await user.selectOptions(
      screen.getByRole("combobox"),
      "public",
    );

    expect(
      screen.getByText(
        "حداقل ۲۴ و حداکثر ۳۰ ساعت در هفته",
      ),
    ).toBeInTheDocument();
  });

  it("creates a new school", async () => {
    const user = userEvent.setup();

    vi.mocked(schoolApi.create).mockImplementation(
      async (data: SchoolInput) => {
        const createdSchool = {
          ...sampleSchool,
          ...data,
        };

        mockSchools([createdSchool]);

        return createdSchool;
      },
    );

    renderSchools();

    await user.click(
      screen.getByRole("button", {
        name: "ثبت مکتب جدید",
      }),
    );

    await user.type(
      screen.getByLabelText(/نام مکتب/),
      "Sample High School",
    );

    await user.type(
      screen.getByLabelText(/کود مکتب/),
      "SCH-001",
    );

    await user.type(
      screen.getByLabelText(/ولایت/),
      "Kabul",
    );

    await user.click(
      screen.getByRole("button", {
        name: "ذخیره معلومات",
      }),
    );

    await waitFor(() => {
      expect(schoolApi.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Sample High School",
          code: "SCH-001",
          province: "Kabul",
          school_type: "private",
          is_active: true,
        }),
      );
    });

    expect(
      await screen.findByRole("heading", {
        name: "Sample High School",
      }),
    ).toBeInTheDocument();
  });

  it("opens an existing school for editing", async () => {
    const user = userEvent.setup();

    mockSchools([sampleSchool]);

    renderSchools();

    await user.click(
      await screen.findByRole("button", {
        name: "ویرایش معلومات",
      }),
    );

    expect(
      screen.getByLabelText(/نام مکتب/),
    ).toHaveValue(sampleSchool.name);

    expect(
      screen.getByLabelText(/کود مکتب/),
    ).toHaveValue(sampleSchool.code);
  });

  it("updates an existing school", async () => {
    const user = userEvent.setup();

    mockSchools([sampleSchool]);

    vi.mocked(schoolApi.update).mockImplementation(
      async (_id, data) => {
        const updatedSchool = {
          ...sampleSchool,
          ...data,
        };

        mockSchools([updatedSchool]);

        return updatedSchool;
      },
    );

    renderSchools();

    await user.click(
      await screen.findByRole("button", {
        name: "ویرایش معلومات",
      }),
    );

    const nameInput =
      screen.getByLabelText(/نام مکتب/);

    await user.clear(nameInput);

    await user.type(
      nameInput,
      "Updated High School",
    );

    await user.click(
      screen.getByRole("button", {
        name: "ذخیره معلومات",
      }),
    );

    await waitFor(() => {
      expect(schoolApi.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          name: "Updated High School",
        }),
      );
    });

    expect(
      await screen.findByRole("heading", {
        name: "Updated High School",
      }),
    ).toBeInTheDocument();
  });

  it("cancels school registration without saving", async () => {
    const user = userEvent.setup();

    renderSchools();

    await user.click(
      screen.getByRole("button", {
        name: "ثبت مکتب جدید",
      }),
    );

    await user.click(
      screen.getByRole("button", {
        name: "انصراف",
      }),
    );

    expect(
      screen.queryByRole("heading", {
        name: "ثبت مکتب جدید",
      }),
    ).not.toBeInTheDocument();

    expect(schoolApi.create).not.toHaveBeenCalled();
  });

  it("displays an error when loading schools fails", async () => {
    vi.mocked(schoolApi.list).mockRejectedValue(
      new Error("Network error"),
    );

    renderSchools();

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
