import { useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  CalendarDays,
  Plus,
  Pencil,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import axios from "axios";

import {
  schoolApi,
  academicYearApi,
} from "../../services/schools";

import type {
  AcademicYear,
  AcademicYearInput,
  PaginatedResponse,
} from "../../types/school";

import AcademicYearForm from "./AcademicYearForm";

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


function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "fa-AF-u-ca-persian",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: "UTC",
    },
  ).format(date);
}


export default function AcademicYearsTab() {
  const queryClient = useQueryClient();

  const [selectedSchoolId, setSelectedSchoolId] =
    useState<number>(0);

  const [showForm, setShowForm] =
    useState(false);

  const [editingYear, setEditingYear] =
    useState<AcademicYear | undefined>(undefined);


  const schoolsQuery = useQuery({
    queryKey: ["schools", "all"],
    queryFn: () => loadAllPages(schoolApi.list),
  });


  const yearsQuery = useQuery({
    queryKey: ["academic-years", "all"],
    queryFn: () => loadAllPages(academicYearApi.list),
  });


  const schools = schoolsQuery.data ?? [];

  const currentSchoolId =
    schools.some(
      (school) => school.id === selectedSchoolId,
    )
      ? selectedSchoolId
      : schools[0]?.id ?? 0;


  const academicYears = (
    yearsQuery.data ?? []
  ).filter(
    (year) => year.school === currentSchoolId,
  );


  const saveMutation = useMutation({
    mutationFn: (data: AcademicYearInput) => {
      if (editingYear) {
        return academicYearApi.update(
          editingYear.id,
          data,
        );
      }

      return academicYearApi.create(data);
    },

    onSuccess: async (savedYear) => {
      setSelectedSchoolId(savedYear.school);

      await queryClient.invalidateQueries({
        queryKey: ["academic-years"],
      });

      setShowForm(false);
      setEditingYear(undefined);
    },
  });


  function openCreateForm() {
    saveMutation.reset();
    setEditingYear(undefined);
    setShowForm(true);
  }


  function openEditForm(year: AcademicYear) {
    saveMutation.reset();
    setEditingYear(year);
    setShowForm(true);
  }


  function closeForm() {
    saveMutation.reset();
    setShowForm(false);
    setEditingYear(undefined);
  }


  if (
    schoolsQuery.isPending ||
    yearsQuery.isPending
  ) {
    return (
      <div className="school-state">
        <LoaderCircle
          size={34}
          className="login-spinner"
        />

        <p>
          در حال دریافت معلومات سال‌های تعلیمی...
        </p>
      </div>
    );
  }


  if (
    schoolsQuery.isError ||
    yearsQuery.isError
  ) {
    return (
      <div className="school-state">

        <AlertCircle size={36} />

        <p>
          {getErrorMessage(
            schoolsQuery.error ?? yearsQuery.error,
          )}
        </p>

        <button
          type="button"
          className="school-secondary-button"
          onClick={() => {
            void schoolsQuery.refetch();
            void yearsQuery.refetch();
          }}
        >
          <RefreshCw size={18} />
          تلاش مجدد
        </button>

      </div>
    );
  }


  if (schools.length === 0) {
    return (
      <div className="school-state">

        <div className="school-empty-icon">
          <CalendarDays size={38} />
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
          <h3>سال‌های تعلیمی</h3>

          <p>
            تعداد سال‌های تعلیمی: {academicYears.length}
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            className="school-primary-button"
            onClick={openCreateForm}
          >
            <Plus size={20} />
            ثبت سال تعلیمی جدید
          </button>
        )}

      </div>


      <label className="school-field">

        <span>انتخاب مکتب</span>

        <select
          value={currentSchoolId}
          disabled={showForm}
          onChange={(event) =>
            setSelectedSchoolId(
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


      {showForm && (
        <AcademicYearForm
          key={editingYear?.id ?? "new"}
          schools={schools}
          selectedSchoolId={currentSchoolId}
          academicYear={editingYear}
          isSaving={saveMutation.isPending}
          error={
            saveMutation.isError
              ? getErrorMessage(saveMutation.error)
              : null
          }
          onSubmit={(data) =>
            saveMutation.mutate(data)
          }
          onCancel={closeForm}
        />
      )}


      {academicYears.length === 0 && (
        <div className="school-state">

          <div className="school-empty-icon">
            <CalendarDays size={38} />
          </div>

          <h3>هنوز سال تعلیمی ثبت نشده است</h3>

          <p>
            برای مکتب انتخاب‌شده یک سال تعلیمی ثبت کنید.
          </p>

        </div>
      )}


      <div className="schools-grid">

        {academicYears.map((year) => (
          <article
            key={year.id}
            className="school-card"
          >

            <div className="school-card-top">

              <div className="school-card-icon">
                <CalendarDays size={28} />
              </div>

              <span
                className={
                  year.is_active
                    ? "school-status active"
                    : "school-status inactive"
                }
              >
                {year.is_active
                  ? "فعال"
                  : "غیرفعال"}
              </span>

            </div>


            <h3>سال تعلیمی {year.name}</h3>

            <div className="school-card-meta">
              {schools.find(
                (school) => school.id === year.school,
              )?.name}
            </div>


            <div className="school-card-workload">

              <small>تاریخ آغاز (هجری شمسی)</small>

              <strong>
                {formatDate(year.start_date)}
              </strong>

            </div>


            <div className="school-card-workload">

              <small>تاریخ ختم (هجری شمسی)</small>

              <strong>
                {formatDate(year.end_date)}
              </strong>

            </div>


            <button
              type="button"
              className="school-secondary-button"
              disabled={showForm}
              onClick={() => openEditForm(year)}
            >
              <Pencil size={17} />
              ویرایش معلومات
            </button>

          </article>
        ))}

      </div>

    </div>
  );
}
