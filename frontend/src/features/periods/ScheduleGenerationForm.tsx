import { useState } from "react";
import type { FormEvent } from "react";

import {
  CalendarDays,
  Clock,
  WandSparkles,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type {
  Shift,
  GenerateScheduleInput,
  WorkingDayNumber,
} from "../../types/school";

import "../../styles/schools.css";
import "../../styles/schedule-generation.css";


interface ScheduleGenerationFormProps {
  shift: Shift;
  defaultPeriodDuration?: number;
  isGenerating: boolean;
  hasExistingSchedule: boolean;
  error: string | null;
  onSubmit: (data: GenerateScheduleInput) => void;
}


const WEEK_DAYS: {
  value: WorkingDayNumber;
  label: string;
}[] = [
  { value: 0, label: "شنبه" },
  { value: 1, label: "یکشنبه" },
  { value: 2, label: "دوشنبه" },
  { value: 3, label: "سه‌شنبه" },
  { value: 4, label: "چهارشنبه" },
  { value: 5, label: "پنجشنبه" },
  { value: 6, label: "جمعه" },
];


function timeToMinutes(value: string): number {
  const [hours, minutes, seconds = 0] =
    value.split(":").map(Number);

  return hours * 60 + minutes + seconds / 60;
}


export default function ScheduleGenerationForm({
  shift,
  defaultPeriodDuration = 45,
  isGenerating,
  hasExistingSchedule,
  error,
  onSubmit,
}: ScheduleGenerationFormProps) {

  const [workingDays, setWorkingDays] =
    useState<WorkingDayNumber[]>([
      0, 1, 2, 3, 4, 5,
    ]);

  const [periodsPerDay, setPeriodsPerDay] =
    useState(6);

  const [periodDuration, setPeriodDuration] =
    useState(defaultPeriodDuration);

  const [breakAfter, setBreakAfter] =
    useState(3);

  const [breakDuration, setBreakDuration] =
    useState(15);

  const [validationError, setValidationError] =
    useState<string | null>(null);


  const shiftDuration =
    timeToMinutes(shift.end_time) -
    timeToMinutes(shift.start_time);


  const requiredDuration =
    periodsPerDay * periodDuration +
    breakDuration;


  const weeklyCapacity =
    workingDays.length * periodsPerDay;


  const exceedsShift =
    requiredDuration > shiftDuration;


  const disabled =
    isGenerating ||
    hasExistingSchedule ||
    !shift.is_active;


  function toggleDay(day: WorkingDayNumber) {
    setWorkingDays((previous) =>
      previous.includes(day)
        ? previous.filter((item) => item !== day)
        : [...previous, day].sort((a, b) => a - b),
    );

    setValidationError(null);
  }


  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (disabled) return;

    if (workingDays.length === 0) {
      setValidationError(
        "حداقل یک روز کاری را انتخاب کنید.",
      );

      return;
    }

    if (
      !Number.isInteger(periodsPerDay) ||
      periodsPerDay < 1 ||
      periodsPerDay > 24
    ) {
      setValidationError(
        "تعداد درس روزانه باید بین ۱ و ۲۴ باشد.",
      );

      return;
    }

    if (
      !Number.isInteger(periodDuration) ||
      periodDuration < 1 ||
      periodDuration > 180
    ) {
      setValidationError(
        "مدت هر درس باید بین ۱ و ۱۸۰ دقیقه باشد.",
      );

      return;
    }

    if (
      !Number.isInteger(breakDuration) ||
      breakDuration < 0 ||
      breakDuration > 180
    ) {
      setValidationError(
        "مدت تفریح باید بین ۰ و ۱۸۰ دقیقه باشد.",
      );

      return;
    }

    if (
      breakDuration > 0 &&
      (
        !Number.isInteger(breakAfter) ||
        breakAfter < 1 ||
        breakAfter >= periodsPerDay
      )
    ) {
      setValidationError(
        "موقعیت تفریح معتبر نیست.",
      );

      return;
    }

    if (exceedsShift) {
      setValidationError(
        "مجموع مدت درس‌ها و تفریح از زمان شیفت بیشتر است.",
      );

      return;
    }

    setValidationError(null);

    onSubmit({
      working_days: [...workingDays].sort(
        (a, b) => a - b,
      ),
      periods_per_day: periodsPerDay,
      period_duration: periodDuration,
      break_after:
        breakDuration > 0 ? breakAfter : null,
      break_duration: breakDuration,
    });
  }


  return (
    <div className="school-form-panel" dir="rtl">

      <header className="school-form-heading">
        <h2>تولید خودکار ساعات درسی</h2>
        <CalendarDays size={25} />
      </header>


      <div className="school-workload-preview">

        <strong>{shift.name}</strong>

        <p>
          ساعت آغاز: {shift.start_time.slice(0, 5)}
        </p>

        <p>
          ساعت ختم: {shift.end_time.slice(0, 5)}
        </p>

        <small>
          مدت شیفت: {shiftDuration} دقیقه
        </small>

      </div>


      {hasExistingSchedule && (
        <div className="school-error" role="alert">
          <AlertCircle size={20} />
          <span>
            برای این شیفت قبلاً برنامه ایجاد شده است.
            بازنویسی برنامه موجود مجاز نیست.
          </span>
        </div>
      )}


      {!shift.is_active && (
        <div className="school-error" role="alert">
          <AlertCircle size={20} />
          <span>این شیفت غیرفعال است.</span>
        </div>
      )}


      {(validationError || error) && (
        <div
          className="school-error"
          role="alert"
          style={{ marginTop: 20 }}
        >
          <AlertCircle size={20} />
          <span>{validationError || error}</span>
        </div>
      )}


      <form
        onSubmit={handleSubmit}
        style={{ marginTop: 25 }}
      >

        <fieldset disabled={disabled}>

          <h3>روزهای کاری هفته</h3>

          <div className="schedule-days">

            {WEEK_DAYS.map((day) => (
              <label
                key={day.value}
                className={
                  workingDays.includes(day.value)
                    ? "schedule-day selected"
                    : "schedule-day"
                }
              >
                <input
                  type="checkbox"
                  checked={
                    workingDays.includes(day.value)
                  }
                  onChange={() => toggleDay(day.value)}
                />

                {day.label}
              </label>
            ))}

          </div>


          <div
            className="school-form-grid"
            style={{ marginTop: 25 }}
          >

            <label className="school-field">
              <span>تعداد ساعات درسی روزانه</span>

              <input
                type="number"
                required
                min={1}
                max={24}
                step={1}
                value={
                  Number.isNaN(periodsPerDay)
                    ? ""
                    : periodsPerDay
                }
                onChange={(event) => {
                  setPeriodsPerDay(
                    event.target.valueAsNumber,
                  );
                  setValidationError(null);
                }}
              />
            </label>


            <label className="school-field">
              <span>مدت هر درس (دقیقه)</span>

              <input
                type="number"
                required
                min={1}
                max={180}
                step={1}
                value={
                  Number.isNaN(periodDuration)
                    ? ""
                    : periodDuration
                }
                onChange={(event) => {
                  setPeriodDuration(
                    event.target.valueAsNumber,
                  );
                  setValidationError(null);
                }}
              />
            </label>


            <label className="school-field">
              <span>مدت تفریح (دقیقه)</span>

              <input
                type="number"
                required
                min={0}
                max={180}
                step={1}
                value={
                  Number.isNaN(breakDuration)
                    ? ""
                    : breakDuration
                }
                onChange={(event) => {
                  setBreakDuration(
                    event.target.valueAsNumber,
                  );
                  setValidationError(null);
                }}
              />
            </label>


            <label className="school-field">
              <span>تفریح بعد از درس شماره</span>

              <input
                type="number"
                required={breakDuration > 0}
                disabled={breakDuration === 0}
                min={1}
                max={Math.max(1, periodsPerDay - 1)}
                step={1}
                value={
                  Number.isNaN(breakAfter)
                    ? ""
                    : breakAfter
                }
                onChange={(event) => {
                  setBreakAfter(
                    event.target.valueAsNumber,
                  );
                  setValidationError(null);
                }}
              />
            </label>

          </div>


          <div className="schedule-summary">

            <div className="school-card-workload">
              <small>روزهای کاری</small>
              <strong>{workingDays.length}</strong>
              <span>روز در هفته</span>
            </div>

            <div className="school-card-workload">
              <small>ظرفیت تدریسی هفتگی</small>
              <strong>
                {Number.isFinite(weeklyCapacity)
                  ? weeklyCapacity
                  : 0}
              </strong>
              <span>ساعت درسی</span>
            </div>

            <div className="school-card-workload">
              <small>مدت برنامه روزانه</small>
              <strong>
                {Number.isFinite(requiredDuration)
                  ? requiredDuration
                  : 0}
              </strong>
              <span>دقیقه</span>
            </div>

          </div>


          {exceedsShift && (
            <div className="school-error" role="alert">
              <Clock size={20} />
              <span>
                مدت برنامه از زمان مجاز شیفت بیشتر است.
              </span>
            </div>
          )}

        </fieldset>


        <footer className="school-form-actions">

          <button
            type="submit"
            className="school-primary-button"
            disabled={disabled || exceedsShift}
          >

            {isGenerating ? (
              <LoaderCircle
                size={19}
                className="login-spinner"
              />
            ) : (
              <WandSparkles size={19} />
            )}

            {isGenerating
              ? "در حال تولید برنامه..."
              : "تولید خودکار ساعات درسی"}

          </button>

        </footer>

      </form>

    </div>
  );
}
