import { useState } from "react";
import type { FormEvent } from "react";

import {
  Save,
  X,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type {
  AcademicYear,
  AcademicYearInput,
  School,
} from "../../types/school";

import "../../styles/schools.css";


interface AcademicYearFormProps {
  schools: School[];
  selectedSchoolId: number;
  academicYear?: AcademicYear;
  isSaving: boolean;
  error: string | null;
  onSubmit: (data: AcademicYearInput) => void;
  onCancel: () => void;
}


export default function AcademicYearForm({
  schools,
  selectedSchoolId,
  academicYear,
  isSaving,
  error,
  onSubmit,
  onCancel,
}: AcademicYearFormProps) {

  const [form, setForm] = useState<AcademicYearInput>({
    school: academicYear?.school ?? selectedSchoolId,
    name: academicYear?.name ?? "",
    start_date: academicYear?.start_date ?? "",
    end_date: academicYear?.end_date ?? "",
    is_active: academicYear?.is_active ?? false,
  });

  const [validationError, setValidationError] =
    useState<string | null>(null);


  function updateField<K extends keyof AcademicYearInput>(
    field: K,
    value: AcademicYearInput[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setValidationError(null);
  }


  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSaving) return;

    if (!form.school) {
      setValidationError(
        "لطفاً مکتب مورد نظر را انتخاب کنید.",
      );

      return;
    }

    if (!form.name.trim()) {
      setValidationError(
        "لطفاً نام سال تعلیمی را وارد کنید.",
      );

      return;
    }

    if (!form.start_date || !form.end_date) {
      setValidationError(
        "تاریخ آغاز و ختم سال تعلیمی را وارد کنید.",
      );

      return;
    }

    if (form.end_date < form.start_date) {
      setValidationError(
        "تاریخ ختم نمی‌تواند قبل از تاریخ آغاز باشد.",
      );

      return;
    }

    setValidationError(null);

    onSubmit({
      ...form,
      name: form.name.trim(),
    });
  }


  return (
    <div className="school-form-panel" dir="rtl">

      <header className="school-form-heading">

        <h2>
          {academicYear
            ? "ویرایش سال تعلیمی"
            : "ثبت سال تعلیمی جدید"}
        </h2>

        <button
          type="button"
          className="school-icon-button"
          aria-label="بستن فورم"
          onClick={onCancel}
          disabled={isSaving}
        >
          <X size={22} />
        </button>

      </header>


      {(validationError || error) && (
        <div className="school-error" role="alert">
          <AlertCircle size={20} />

          <span>
            {validationError || error}
          </span>
        </div>
      )}


      <form onSubmit={handleSubmit}>

        <fieldset disabled={isSaving}>

          <div className="school-form-grid">

            <label className="school-field">

              <span>مکتب *</span>

              <select
                required
                value={form.school || ""}
                disabled={Boolean(academicYear)}
                onChange={(event) =>
                  updateField(
                    "school",
                    Number(event.target.value),
                  )
                }
              >
                <option value="">
                  انتخاب مکتب
                </option>

                {schools.map((school) => (
                  <option
                    key={school.id}
                    value={school.id}
                  >
                    {school.name}
                  </option>
                ))}

              </select>

            </label>


            <label className="school-field">

              <span>نام سال تعلیمی *</span>

              <input
                required
                maxLength={30}
                placeholder="مثلاً ۱۴۰۵"
                value={form.name}
                onChange={(event) =>
                  updateField(
                    "name",
                    event.target.value,
                  )
                }
              />

            </label>


            <label className="school-field">

              <span>تاریخ آغاز (میلادی) *</span>

              <input
                type="date"
                required
                dir="ltr"
                value={form.start_date}
                onChange={(event) =>
                  updateField(
                    "start_date",
                    event.target.value,
                  )
                }
              />

            </label>


            <label className="school-field">

              <span>تاریخ ختم (میلادی) *</span>

              <input
                type="date"
                required
                dir="ltr"
                min={form.start_date || undefined}
                value={form.end_date}
                onChange={(event) =>
                  updateField(
                    "end_date",
                    event.target.value,
                  )
                }
              />

            </label>

          </div>


          <label className="school-checkbox">

            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(event) =>
                updateField(
                  "is_active",
                  event.target.checked,
                )
              }
            />

            سال تعلیمی فعال است

          </label>


          <div className="school-workload-preview">

            <strong>قوانین سال تعلیمی</strong>

            <p>
              هر مکتب در یک زمان فقط می‌تواند
              یک سال تعلیمی فعال داشته باشد.
            </p>

            <small>
              قبل از فعال‌سازی سال جدید، سال تعلیمی
              قبلی را غیرفعال کنید.
            </small>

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
              : "ذخیره معلومات"}

          </button>


          <button
            type="button"
            className="school-secondary-button"
            disabled={isSaving}
            onClick={onCancel}
          >
            انصراف
          </button>

        </footer>

      </form>

    </div>
  );
}
