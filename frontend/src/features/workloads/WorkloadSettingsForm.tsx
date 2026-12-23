import { useState } from "react";
import type { FormEvent } from "react";

import {
  Save,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  SlidersHorizontal,
  ShieldCheck,
} from "lucide-react";

import type {
  SchoolType,
  SchoolSettings,
  SchoolSettingsInput,
} from "../../types/school";

import "../../styles/schools.css";


interface WorkloadSettingsFormProps {
  academicYearId: number;
  schoolType: SchoolType;
  settings?: SchoolSettings;
  isSaving: boolean;
  error: string | null;
  onSubmit: (data: SchoolSettingsInput) => void;
}


function getDefaults(
  academicYearId: number,
  schoolType: SchoolType,
): SchoolSettingsInput {
  const isPublic = schoolType === "public";

  return {
    academic_year: academicYearId,

    minimum_teacher_workload:
      isPublic ? 24 : 0,

    maximum_teacher_workload:
      isPublic ? 30 : 36,

    default_period_duration: 45,

    prioritize_specialization: true,

    allow_secondary_subjects: true,

    balance_teacher_workloads: true,
  };
}


export default function WorkloadSettingsForm({
  academicYearId,
  schoolType,
  settings,
  isSaving,
  error,
  onSubmit,
}: WorkloadSettingsFormProps) {

  const isPublic = schoolType === "public";

  const minimumAllowed = isPublic ? 24 : 0;

  const maximumAllowed = isPublic ? 30 : 36;


  const [form, setForm] =
    useState<SchoolSettingsInput>(() => ({
      academic_year: academicYearId,

      minimum_teacher_workload:
        settings?.minimum_teacher_workload ??
        minimumAllowed,

      maximum_teacher_workload:
        settings?.maximum_teacher_workload ??
        maximumAllowed,

      default_period_duration:
        settings?.default_period_duration ?? 45,

      prioritize_specialization:
        settings?.prioritize_specialization ?? true,

      allow_secondary_subjects:
        settings?.allow_secondary_subjects ?? true,

      balance_teacher_workloads:
        settings?.balance_teacher_workloads ?? true,
    }));


  const [validationError, setValidationError] =
    useState<string | null>(null);


  function updateField<K extends keyof SchoolSettingsInput>(
    field: K,
    value: SchoolSettingsInput[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setValidationError(null);
  }


  function resetDefaults() {
    setForm(
      getDefaults(academicYearId, schoolType),
    );

    setValidationError(null);
  }


  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSaving) return;

    const minimum =
      form.minimum_teacher_workload;

    const maximum =
      form.maximum_teacher_workload;

    const duration =
      form.default_period_duration;


    if (
      !Number.isInteger(minimum) ||
      !Number.isInteger(maximum)
    ) {
      setValidationError(
        "تعداد ساعات تدریسی باید عدد صحیح باشد.",
      );

      return;
    }


    if (minimum < minimumAllowed) {
      setValidationError(
        `حداقل ساعات تدریسی نمی‌تواند کمتر از ${minimumAllowed} باشد.`,
      );

      return;
    }


    if (
      maximum < 1 ||
      maximum > maximumAllowed
    ) {
      setValidationError(
        `حداکثر ساعات تدریسی باید بین ۱ و ${maximumAllowed} باشد.`,
      );

      return;
    }


    if (minimum > maximum) {
      setValidationError(
        "حداقل ساعات نمی‌تواند بیشتر از حداکثر ساعات باشد.",
      );

      return;
    }


    if (
      !Number.isInteger(duration) ||
      duration < 1
    ) {
      setValidationError(
        "مدت ساعت درسی باید یک عدد صحیح مثبت باشد.",
      );

      return;
    }


    setValidationError(null);

    onSubmit({
      ...form,
      academic_year: academicYearId,
    });
  }


  return (
    <div className="school-form-panel" dir="rtl">

      <header className="school-form-heading">

        <h2>تنظیم قوانین ساعات تدریسی</h2>

        <SlidersHorizontal size={24} />

      </header>


      <div className="school-workload-preview">

        <strong>
          {isPublic
            ? "قوانین مکتب دولتی"
            : "قوانین مکتب خصوصی"}
        </strong>

        <p>
          {isPublic
            ? "ساعات تدریسی استادان باید بین ۲۴ الی ۳۰ ساعت در هفته باشد."
            : "ساعات تدریسی استادان نباید بیشتر از ۳۶ ساعت در هفته باشد."}
        </p>

        <small>
          این محدودیت‌ها توسط سیستم بررسی می‌شوند.
        </small>

      </div>


      {(validationError || error) && (
        <div
          className="school-error"
          role="alert"
          style={{ marginTop: 20 }}
        >
          <AlertCircle size={20} />

          <span>
            {validationError || error}
          </span>
        </div>
      )}


      <form
        onSubmit={handleSubmit}
        style={{ marginTop: 25 }}
      >

        <fieldset disabled={isSaving}>

          <div className="school-form-grid">

            <label className="school-field">

              <span>
                حداقل ساعات تدریسی در هفته
              </span>

              <input
                type="number"
                required
                step={1}
                min={minimumAllowed}
                max={maximumAllowed}
                value={
                  Number.isNaN(form.minimum_teacher_workload)
                    ? ""
                    : form.minimum_teacher_workload
                }
                onChange={(event) =>
                  updateField(
                    "minimum_teacher_workload",
                    event.target.valueAsNumber,
                  )
                }
              />

            </label>


            <label className="school-field">

              <span>
                حداکثر ساعات تدریسی در هفته
              </span>

              <input
                type="number"
                required
                step={1}
                min={Math.max(1, minimumAllowed)}
                max={maximumAllowed}
                value={
                  Number.isNaN(form.maximum_teacher_workload)
                    ? ""
                    : form.maximum_teacher_workload
                }
                onChange={(event) =>
                  updateField(
                    "maximum_teacher_workload",
                    event.target.valueAsNumber,
                  )
                }
              />

            </label>


            <label className="school-field full-width">

              <span>
                مدت هر ساعت درسی (دقیقه)
              </span>

              <input
                type="number"
                required
                step={1}
                min={1}
                value={
                  Number.isNaN(form.default_period_duration)
                    ? ""
                    : form.default_period_duration
                }
                onChange={(event) =>
                  updateField(
                    "default_period_duration",
                    event.target.valueAsNumber,
                  )
                }
              />

            </label>

          </div>


          <div
            className="school-workload-preview"
          >

            <strong>
              تنظیمات تخصیص مضامین
            </strong>


            <label className="school-checkbox">

              <input
                type="checkbox"
                checked={
                  form.prioritize_specialization
                }
                onChange={(event) =>
                  updateField(
                    "prioritize_specialization",
                    event.target.checked,
                  )
                }
              />

              اولویت دادن به تخصص استاد

            </label>


            <label className="school-checkbox">

              <input
                type="checkbox"
                checked={
                  form.allow_secondary_subjects
                }
                onChange={(event) =>
                  updateField(
                    "allow_secondary_subjects",
                    event.target.checked,
                  )
                }
              />

              اجازه تخصیص مضامین اضافی

            </label>


            <label className="school-checkbox">

              <input
                type="checkbox"
                checked={
                  form.balance_teacher_workloads
                }
                onChange={(event) =>
                  updateField(
                    "balance_teacher_workloads",
                    event.target.checked,
                  )
                }
              />

              متعادل‌سازی ساعات تدریسی استادان

            </label>

          </div>


          <div className="school-checkbox">

            <ShieldCheck size={20} />

            <span>
              محدودیت ساعات تدریسی باید رعایت شود.
            </span>

          </div>

        </fieldset>


        <footer className="school-form-actions">

          <button
            type="submit"
            className="school-primary-button"
            disabled={isSaving}
          >

            {isSaving ? (
              <LoaderCircle
                size={19}
                className="login-spinner"
              />
            ) : (
              <Save size={19} />
            )}

            {isSaving
              ? "در حال ذخیره..."
              : "ذخیره تنظیمات"}

          </button>


          <button
            type="button"
            className="school-secondary-button"
            disabled={isSaving}
            onClick={resetDefaults}
          >

            <RotateCcw size={18} />

            بازگرداندن مقادیر پیش‌فرض

          </button>

        </footer>

      </form>

    </div>
  );
}
