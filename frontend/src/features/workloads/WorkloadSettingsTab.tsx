import { useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  SlidersHorizontal,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

import axios from "axios";

import {
  schoolApi,
  academicYearApi,
  schoolSettingsApi,
} from "../../services/schools";

import type {
  SchoolSettingsInput,
  PaginatedResponse,
} from "../../types/school";

import WorkloadSettingsForm from "./WorkloadSettingsForm";

import "../../styles/schools.css";


async function loadAllPages<T>(
  fetchPage: (
    page: number,
  ) => Promise<PaginatedResponse<T>>,
): Promise<T[]> {
  const records: T[] = [];

  let page = 1;

  while (true) {
    const response = await fetchPage(page);

    records.push(...response.results);

    if (!response.next) {
      return records;
    }

    page += 1;
  }
}


function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 403) {
      return "شما صلاحیت انجام این عملیات را ندارید.";
    }

    if (error.response?.status === 400) {
      const data = error.response.data;

      if (data && typeof data === "object") {
        return Object.entries(data)
          .map(([field, message]) =>
            `${field}: ${
              Array.isArray(message)
                ? message.join("، ")
                : String(message)
            }`,
          )
          .join(" | ");
      }

      return "معلومات واردشده معتبر نیست.";
    }
  }

  return "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.";
}


export default function WorkloadSettingsTab() {
  const queryClient = useQueryClient();

  const [selectedSchoolId, setSelectedSchoolId] =
    useState(0);

  const [selectedYearId, setSelectedYearId] =
    useState(0);


  const schoolsQuery = useQuery({
    queryKey: ["schools", "all"],
    queryFn: () => loadAllPages(schoolApi.list),
  });


  const yearsQuery = useQuery({
    queryKey: ["academic-years", "all"],
    queryFn: () => loadAllPages(academicYearApi.list),
  });


  const settingsQuery = useQuery({
    queryKey: ["school-settings", "all"],
    queryFn: () => loadAllPages(schoolSettingsApi.list),
  });


  const schools = schoolsQuery.data ?? [];


  const currentSchool =
    schools.find(
      (school) => school.id === selectedSchoolId,
    ) ?? schools[0];


  const academicYears = (
    yearsQuery.data ?? []
  ).filter(
    (year) => year.school === currentSchool?.id,
  );


  const currentYear =
    academicYears.find(
      (year) => year.id === selectedYearId,
    ) ??
    academicYears.find(
      (year) => year.is_active,
    ) ??
    academicYears[0];


  const currentSettings = (
    settingsQuery.data ?? []
  ).find(
    (settings) =>
      settings.academic_year === currentYear?.id,
  );


  const saveMutation = useMutation({
    mutationFn: (data: SchoolSettingsInput) => {
      if (currentSettings) {
        return schoolSettingsApi.update(
          currentSettings.id,
          data,
        );
      }

      return schoolSettingsApi.create(data);
    },

    onSuccess: async (savedSettings) => {
      queryClient.setQueryData<
        typeof settingsQuery.data
      >(
        ["school-settings", "all"],
        (previous) => [
          ...(previous ?? []).filter(
            (item) =>
              item.academic_year !==
              savedSettings.academic_year,
          ),
          savedSettings,
        ],
      );

      await queryClient.invalidateQueries({
        queryKey: ["school-settings"],
      });
    },
  });


  function changeSchool(schoolId: number) {
    saveMutation.reset();

    setSelectedSchoolId(schoolId);
    setSelectedYearId(0);
  }


  function changeYear(yearId: number) {
    saveMutation.reset();

    setSelectedYearId(yearId);
  }


  if (
    schoolsQuery.isPending ||
    yearsQuery.isPending ||
    settingsQuery.isPending
  ) {
    return (
      <div className="school-state">
        <LoaderCircle
          size={34}
          className="login-spinner"
        />

        <p>
          در حال دریافت قوانین تدریسی...
        </p>
      </div>
    );
  }


  if (
    schoolsQuery.isError ||
    yearsQuery.isError ||
    settingsQuery.isError
  ) {
    return (
      <div className="school-state">

        <AlertCircle size={36} />

        <p>
          {getErrorMessage(
            schoolsQuery.error ??
            yearsQuery.error ??
            settingsQuery.error,
          )}
        </p>

        <button
          type="button"
          className="school-secondary-button"
          onClick={() => {
            void schoolsQuery.refetch();
            void yearsQuery.refetch();
            void settingsQuery.refetch();
          }}
        >
          <RefreshCw size={18} />

          تلاش مجدد
        </button>

      </div>
    );
  }


  if (!currentSchool) {
    return (
      <div className="school-state">

        <div className="school-empty-icon">
          <SlidersHorizontal size={38} />
        </div>

        <h3>هنوز مکتبی ثبت نشده است</h3>

        <p>
          ابتدا در بخش مکاتب یک مکتب ثبت کنید.
        </p>

      </div>
    );
  }


  return (
    <div className="schools-tab">

      <div className="schools-toolbar">

        <div>
          <h3>قوانین ساعات تدریسی</h3>

          <p>
            تنظیم قوانین تدریسی برای هر سال تعلیمی
          </p>
        </div>

      </div>


      <div className="school-form-grid">

        <label className="school-field">

          <span>انتخاب مکتب</span>

          <select
            value={currentSchool.id}
            disabled={saveMutation.isPending}
            onChange={(event) =>
              changeSchool(
                Number(event.target.value),
              )
            }
          >

            {schools.map((school) => (
              <option
                key={school.id}
                value={school.id}
              >
                {school.name} ({school.code})
              </option>
            ))}

          </select>

        </label>


        <label className="school-field">

          <span>انتخاب سال تعلیمی</span>

          <select
            value={currentYear?.id ?? ""}
            disabled={
              saveMutation.isPending ||
              academicYears.length === 0
            }
            onChange={(event) =>
              changeYear(
                Number(event.target.value),
              )
            }
          >

            {academicYears.length === 0 && (
              <option value="">
                سال تعلیمی موجود نیست
              </option>
            )}

            {academicYears.map((year) => (
              <option
                key={year.id}
                value={year.id}
              >
                {year.name}
                {year.is_active ? " - فعال" : ""}
              </option>
            ))}

          </select>

        </label>

      </div>


      {!currentYear ? (
        <div className="school-state">

          <div className="school-empty-icon">
            <SlidersHorizontal size={38} />
          </div>

          <h3>هنوز سال تعلیمی ثبت نشده است</h3>

          <p>
            ابتدا برای این مکتب یک سال تعلیمی ثبت کنید.
          </p>

        </div>
      ) : (
        <>

          <div className="school-card-workload">

            <small>نوع مکتب</small>

            <strong>
              {currentSchool.school_type === "public"
                ? "دولتی"
                : "خصوصی"}
            </strong>

            <span>
              {currentSettings
                ? "تنظیمات این سال تعلیمی ثبت شده است."
                : "تنظیمات هنوز ثبت نشده است."}
            </span>

          </div>


          {saveMutation.isSuccess && (
            <div
              className="school-workload-preview"
              role="status"
            >
              <CheckCircle2 size={22} />

              <p>
                تنظیمات با موفقیت ذخیره شد.
              </p>
            </div>
          )}


          <WorkloadSettingsForm
            key={
              `${currentYear.id}:` +
              `${currentSettings?.id ?? "new"}:` +
              `${currentSettings?.updated_at ?? ""}`
            }
            academicYearId={currentYear.id}
            schoolType={currentSchool.school_type}
            settings={currentSettings}
            isSaving={saveMutation.isPending}
            error={
              saveMutation.isError
                ? getErrorMessage(saveMutation.error)
                : null
            }
            onSubmit={(data) =>
              saveMutation.mutate(data)
            }
          />

        </>
      )}

    </div>
  );
}
