import { useState } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  CalendarDays,
  Clock,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Coffee,
  BookOpen,
} from "lucide-react";

import axios from "axios";

import {
  schoolApi,
  academicYearApi,
  schoolSettingsApi,
  shiftApi,
  workingDayApi,
  teachingPeriodApi,
} from "../../services/schools";

import type {
  GenerateScheduleInput,
  PaginatedResponse,
} from "../../types/school";

import ScheduleGenerationForm from "./ScheduleGenerationForm";

import "../../styles/schools.css";
import "../../styles/schedule-generation.css";


const DAY_NAMES = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];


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

      if (Array.isArray(data)) {
        return data.join("، ");
      }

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


export default function TeachingPeriodsTab() {
  const queryClient = useQueryClient();

  const [selectedSchoolId, setSelectedSchoolId] =
    useState(0);

  const [selectedYearId, setSelectedYearId] =
    useState(0);

  const [selectedShiftId, setSelectedShiftId] =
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

  const shiftsQuery = useQuery({
    queryKey: ["shifts", "all"],
    queryFn: () => loadAllPages(shiftApi.list),
  });

  const daysQuery = useQuery({
    queryKey: ["working-days", "all"],
    queryFn: () => loadAllPages(workingDayApi.list),
  });

  const periodsQuery = useQuery({
    queryKey: ["teaching-periods", "all"],
    queryFn: () => loadAllPages(teachingPeriodApi.list),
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


  const currentShift =
    shifts.find(
      (shift) => shift.id === selectedShiftId,
    ) ??
    shifts.find(
      (shift) => shift.is_active,
    ) ??
    shifts[0];


  const currentSettings = (
    settingsQuery.data ?? []
  ).find(
    (settings) =>
      settings.academic_year === currentYear?.id,
  );


  const workingDays = (
    daysQuery.data ?? []
  )
    .filter(
      (day) => day.shift === currentShift?.id,
    )
    .sort((a, b) => a.day - b.day);


  const workingDayIds = new Set(
    workingDays.map((day) => day.id),
  );


  const teachingPeriods = (
    periodsQuery.data ?? []
  ).filter(
    (period) =>
      workingDayIds.has(period.working_day),
  );


  const hasExistingSchedule =
    workingDays.length > 0;


  const generateMutation = useMutation({
    mutationFn: ({
      shiftId,
      data,
    }: {
      shiftId: number;
      data: GenerateScheduleInput;
    }) =>
      shiftApi.generateSchedule(shiftId, data),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["working-days"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["teaching-periods"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["shifts"],
        }),
      ]);
    },
  });


  function changeSchool(id: number) {
    generateMutation.reset();

    setSelectedSchoolId(id);
    setSelectedYearId(0);
    setSelectedShiftId(0);
  }


  function changeYear(id: number) {
    generateMutation.reset();

    setSelectedYearId(id);
    setSelectedShiftId(0);
  }


  function changeShift(id: number) {
    generateMutation.reset();

    setSelectedShiftId(id);
  }


  const queries = [
    schoolsQuery,
    yearsQuery,
    settingsQuery,
    shiftsQuery,
    daysQuery,
    periodsQuery,
  ];


  if (queries.some((query) => query.isPending)) {
    return (
      <div className="school-state">

        <LoaderCircle
          size={34}
          className="login-spinner"
        />

        <p>در حال دریافت ساعات درسی...</p>

      </div>
    );
  }


  const failedQuery = queries.find(
    (query) => query.isError,
  );


  if (failedQuery) {
    return (
      <div className="school-state">

        <AlertCircle size={36} />

        <p>
          {getErrorMessage(failedQuery.error)}
        </p>

        <button
          type="button"
          className="school-secondary-button"
          onClick={() => {
            void Promise.all(
              queries.map((query) => query.refetch()),
            );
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
          <h3>مدیریت ساعات درسی</h3>

          <p>
            تنظیم روزهای کاری و تولید خودکار ساعات درسی
          </p>
        </div>

      </div>


      <div className="schedule-selectors">

        <label className="school-field">

          <span>انتخاب مکتب</span>

          <select
            value={currentSchool.id}
            disabled={generateMutation.isPending}
            onChange={(event) =>
              changeSchool(Number(event.target.value))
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
              generateMutation.isPending ||
              academicYears.length === 0
            }
            onChange={(event) =>
              changeYear(Number(event.target.value))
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


        <label className="school-field">

          <span>انتخاب شیفت</span>

          <select
            value={currentShift?.id ?? ""}
            disabled={
              generateMutation.isPending ||
              shifts.length === 0
            }
            onChange={(event) =>
              changeShift(Number(event.target.value))
            }
          >
            {shifts.length === 0 && (
              <option value="">
                شیفت موجود نیست
              </option>
            )}

            {shifts.map((shift) => (
              <option
                key={shift.id}
                value={shift.id}
              >
                {shift.name}
                {!shift.is_active ? " - غیرفعال" : ""}
              </option>
            ))}
          </select>

        </label>

      </div>


      {!currentShift ? (
        <div className="school-state">

          <div className="school-empty-icon">
            <Clock size={38} />
          </div>

          <h3>شیفتی برای این سال تعلیمی موجود نیست</h3>

          <p>
            ابتدا سال تعلیمی و شیفت مربوطه را ثبت کنید.
          </p>

        </div>
      ) : (
        <>

          {generateMutation.isSuccess && (
            <div
              className="school-workload-preview"
              role="status"
            >
              <CheckCircle2 size={24} />

              <p>
                ساعات درسی با موفقیت ایجاد شد.
              </p>

              <small>
                تعداد ساعات درسی ایجادشده:{" "}
                {generateMutation.data.teaching_periods}
              </small>
            </div>
          )}


          {!hasExistingSchedule && (
            <ScheduleGenerationForm
              key={
                `${currentShift.id}:` +
                `${currentSettings?.default_period_duration ?? 45}`
              }
              shift={currentShift}
              defaultPeriodDuration={
                currentSettings?.default_period_duration ?? 45
              }
              isGenerating={generateMutation.isPending}
              hasExistingSchedule={false}
              error={
                generateMutation.isError
                  ? getErrorMessage(generateMutation.error)
                  : null
              }
              onSubmit={(data) =>
                generateMutation.mutate({
                  shiftId: currentShift.id,
                  data,
                })
              }
            />
          )}


          {hasExistingSchedule && (
            <>

              <div className="schedule-summary">

                <div className="school-card-workload">
                  <small>روزهای کاری فعال</small>
                  <strong>
                    {workingDays.filter(
                      (day) => day.is_active,
                    ).length}
                  </strong>
                  <span>روز در هفته</span>
                </div>

                <div className="school-card-workload">
                  <small>ظرفیت تدریسی هفتگی</small>
                  <strong>
                    {currentShift.weekly_capacity}
                  </strong>
                  <span>ساعت درسی فعال</span>
                </div>

                <div className="school-card-workload">
                  <small>تعداد تفریح‌های ثبت‌شده</small>
                  <strong>
                    {teachingPeriods.filter(
                      (period) =>
                        period.period_type === "break",
                    ).length}
                  </strong>
                  <span>تفریح در هفته</span>
                </div>

              </div>


              <div className="school-workload-preview">

                <strong>برنامه این شیفت ثبت شده است.</strong>

                <p>
                  برای جلوگیری از حذف معلومات،
                  تولید مجدد برنامه موجود مجاز نیست.
                </p>

              </div>


              <h3>برنامه هفتگی ساعات درسی</h3>


              <div className="weekly-schedule-grid">

                {workingDays.map((day) => {
                  const dailyPeriods = teachingPeriods
                    .filter(
                      (period) =>
                        period.working_day === day.id,
                    )
                    .sort(
                      (a, b) => a.number - b.number,
                    );

                  return (
                    <article
                      key={day.id}
                      className="school-card"
                    >

                      <header className="school-card-top">

                        <h3>{DAY_NAMES[day.day]}</h3>

                        <span
                          className={
                            day.is_active
                              ? "school-status active"
                              : "school-status inactive"
                          }
                        >
                          {day.is_active
                            ? "فعال"
                            : "غیرفعال"}
                        </span>

                      </header>


                      {dailyPeriods.length === 0 && (
                        <p>ساعت درسی ثبت نشده است.</p>
                      )}


                      {dailyPeriods.map((period) => (
                        <div
                          key={period.id}
                          className={
                            period.period_type === "break"
                              ? "schedule-period break"
                              : "schedule-period lesson"
                          }
                        >

                          {period.period_type === "break" ? (
                            <Coffee size={18} />
                          ) : (
                            <BookOpen size={18} />
                          )}


                          <div className="schedule-period-info">

                            <strong>
                              {period.period_type === "break"
                                ? "تفریح"
                                : period.name.replace(
                                    /^Period /,
                                    "ساعت درسی ",
                                  )}
                            </strong>

                            <small dir="ltr">
                              {period.start_time.slice(0, 5)}
                              {" - "}
                              {period.end_time.slice(0, 5)}
                            </small>

                            {!period.is_active && (
                              <small>غیرفعال</small>
                            )}

                          </div>


                          <span>
                            {period.duration_minutes} دقیقه
                          </span>

                        </div>
                      ))}

                    </article>
                  );
                })}

              </div>

            </>
          )}

        </>
      )}

    </div>
  );
}
