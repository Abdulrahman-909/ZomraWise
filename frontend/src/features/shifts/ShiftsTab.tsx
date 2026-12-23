import { useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  Sunrise,
  Plus,
  Pencil,
  Clock,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import axios from "axios";

import {
  schoolApi,
  academicYearApi,
  shiftApi,
} from "../../services/schools";

import type {
  Shift,
  ShiftInput,
  PaginatedResponse,
} from "../../types/school";

import ShiftForm from "./ShiftForm";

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


export default function ShiftsTab() {
  const queryClient = useQueryClient();

  const [selectedSchoolId, setSelectedSchoolId] =
    useState(0);

  const [selectedYearId, setSelectedYearId] =
    useState(0);

  const [showForm, setShowForm] =
    useState(false);

  const [editingShift, setEditingShift] =
    useState<Shift | undefined>(undefined);


  const schoolsQuery = useQuery({
    queryKey: ["schools", "all"],
    queryFn: () => loadAllPages(schoolApi.list),
  });


  const yearsQuery = useQuery({
    queryKey: ["academic-years", "all"],
    queryFn: () => loadAllPages(academicYearApi.list),
  });


  const shiftsQuery = useQuery({
    queryKey: ["shifts", "all"],
    queryFn: () => loadAllPages(shiftApi.list),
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


  const shifts = (
    shiftsQuery.data ?? []
  ).filter(
    (shift) =>
      shift.academic_year === currentYear?.id,
  );


  const saveMutation = useMutation({
    mutationFn: (data: ShiftInput) => {
      if (editingShift) {
        return shiftApi.update(
          editingShift.id,
          data,
        );
      }

      return shiftApi.create(data);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["shifts"],
      });

      setShowForm(false);
      setEditingShift(undefined);
    },
  });


  function openCreateForm() {
    saveMutation.reset();
    setEditingShift(undefined);
    setShowForm(true);
  }


  function openEditForm(shift: Shift) {
    saveMutation.reset();
    setEditingShift(shift);
    setShowForm(true);
  }


  function closeForm() {
    saveMutation.reset();
    setShowForm(false);
    setEditingShift(undefined);
  }


  function changeSchool(schoolId: number) {
    setSelectedSchoolId(schoolId);
    setSelectedYearId(0);
    closeForm();
  }


  function changeYear(yearId: number) {
    setSelectedYearId(yearId);
    closeForm();
  }


  if (
    schoolsQuery.isPending ||
    yearsQuery.isPending ||
    shiftsQuery.isPending
  ) {
    return (
      <div className="school-state">

        <LoaderCircle
          size={34}
          className="login-spinner"
        />

        <p>در حال دریافت معلومات شیفت‌ها...</p>

      </div>
    );
  }


  if (
    schoolsQuery.isError ||
    yearsQuery.isError ||
    shiftsQuery.isError
  ) {
    return (
      <div className="school-state">

        <AlertCircle size={36} />

        <p>
          {getErrorMessage(
            schoolsQuery.error ??
            yearsQuery.error ??
            shiftsQuery.error,
          )}
        </p>

        <button
          type="button"
          className="school-secondary-button"
          onClick={() => {
            void schoolsQuery.refetch();
            void yearsQuery.refetch();
            void shiftsQuery.refetch();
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
          <Sunrise size={38} />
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
          <h3>مدیریت شیفت‌ها</h3>

          <p>
            تعداد شیفت‌ها: {shifts.length}
          </p>
        </div>

        {currentYear && !showForm && (
          <button
            type="button"
            className="school-primary-button"
            onClick={openCreateForm}
          >
            <Plus size={20} />
            ثبت شیفت جدید
          </button>
        )}

      </div>


      <div className="school-form-grid">

        <label className="school-field">

          <span>انتخاب مکتب</span>

          <select
            value={currentSchool.id}
            disabled={showForm}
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
              showForm ||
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


      {!currentYear && (
        <div className="school-state">

          <div className="school-empty-icon">
            <Sunrise size={38} />
          </div>

          <h3>هنوز سال تعلیمی ثبت نشده است</h3>

          <p>
            ابتدا برای این مکتب یک سال تعلیمی ثبت کنید.
          </p>

        </div>
      )}


      {currentYear && showForm && (
        <ShiftForm
          key={editingShift?.id ?? "new"}
          academicYearId={currentYear.id}
          academicYearName={currentYear.name}
          schoolName={currentSchool.name}
          shift={editingShift}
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


      {currentYear &&
        shifts.length === 0 &&
        !showForm && (
          <div className="school-state">

            <div className="school-empty-icon">
              <Sunrise size={38} />
            </div>

            <h3>هنوز شیفتی ثبت نشده است</h3>

            <p>
              برای سال تعلیمی انتخاب‌شده یک شیفت ثبت کنید.
            </p>

          </div>
        )}


      <div className="schools-grid">

        {shifts.map((shift) => (
          <article
            key={shift.id}
            className="school-card"
          >

            <div className="school-card-top">

              <div className="school-card-icon">
                <Sunrise size={28} />
              </div>

              <span
                className={
                  shift.is_active
                    ? "school-status active"
                    : "school-status inactive"
                }
              >
                {shift.is_active
                  ? "فعال"
                  : "غیرفعال"}
              </span>

            </div>


            <h3>{shift.name}</h3>

            <div className="school-card-meta">
              <span dir="ltr">{shift.code}</span>
            </div>


            <div className="school-card-details">

              <div>
                <Clock size={18} />

                <span>ساعت آغاز:</span>

                <strong dir="ltr">
                  {shift.start_time.slice(0, 5)}
                </strong>
              </div>

              <div>
                <Clock size={18} />

                <span>ساعت ختم:</span>

                <strong dir="ltr">
                  {shift.end_time.slice(0, 5)}
                </strong>
              </div>

            </div>


            <div className="school-card-workload">

              <small>ظرفیت تدریسی هفتگی</small>

              <strong>
                {shift.weekly_capacity}
              </strong>

              <span>ساعت درسی در هفته</span>

            </div>


            <button
              type="button"
              className="school-secondary-button"
              disabled={showForm}
              onClick={() => openEditForm(shift)}
            >
              <Pencil size={17} />
              ویرایش شیفت
            </button>

          </article>
        ))}

      </div>

    </div>
  );
}
