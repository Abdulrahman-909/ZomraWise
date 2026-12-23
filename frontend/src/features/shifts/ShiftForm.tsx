import { useState } from "react";
import type { FormEvent } from "react";

import {
  Save,
  X,
  LoaderCircle,
  AlertCircle,
  Sunrise,
} from "lucide-react";

import type {
  Shift,
  ShiftInput,
} from "../../types/school";

import "../../styles/schools.css";


interface ShiftFormProps {
  academicYearId: number;
  academicYearName: string;
  schoolName: string;
  shift?: Shift;
  isSaving: boolean;
  error: string | null;
  onSubmit: (data: ShiftInput) => void;
  onCancel: () => void;
}


function normalizeTime(value: string): string {
  return value.length === 5
    ? `${value}:00`
    : value;
}


export default function ShiftForm({
  academicYearId,
  academicYearName,
  schoolName,
  shift,
  isSaving,
  error,
  onSubmit,
  onCancel,
}: ShiftFormProps) {

  const [form, setForm] = useState<ShiftInput>({
    academic_year: academicYearId,
    name: shift?.name ?? "",
    code: shift?.code ?? "",
    start_time: shift?.start_time ?? "07:00",
    end_time: shift?.end_time ?? "12:00",
    is_active: shift?.is_active ?? true,
  });


  const [validationError, setValidationError] =
    useState<string | null>(null);


  function updateField<K extends keyof ShiftInput>(
    field: K,
    value: ShiftInput[K],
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

    if (!academicYearId) {
      setValidationError(
        "لطفاً سال تعلیمی را انتخاب کنید.",
      );

      return;
    }

    if (!form.name.trim()) {
      setValidationError(
        "لطفاً نام شیفت را وارد کنید.",
      );

      return;
    }

    if (!form.code.trim()) {
      setValidationError(
        "لطفاً کود شیفت را وارد کنید.",
      );

      return;
    }

    if (!form.start_time || !form.end_time) {
      setValidationError(
        "ساعت آغاز و ختم شیفت را تعیین کنید.",
      );

      return;
    }

    const startTime =
      normalizeTime(form.start_time);

    const endTime =
      normalizeTime(form.end_time);

    if (endTime <= startTime) {
      setValidationError(
        "ساعت ختم باید بعد از ساعت آغاز باشد.",
      );

      return;
    }

    setValidationError(null);

    onSubmit({
      ...form,
      academic_year: academicYearId,
      name: form.name.trim(),
      code: form.code.trim(),
      start_time: startTime,
      end_time: endTime,
    });
  }


  return (
    <div className="school-form-panel" dir="rtl">

      <header className="school-form-heading">

        <h2>
          {shift
            ? "ویرایش شیفت"
            : "ثبت شیفت جدید"}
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


      <div className="school-workload-preview">

        <Sunrise size={25} />

        <p>
          مکتب: {schoolName}
        </p>

        <p>
          سال تعلیمی: {academicYearName}
        </p>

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

              <span>نام شیفت *</span>

              <input
                required
                placeholder="مثلاً شیفت صبح"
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

              <span>کود شیفت *</span>

              <input
                required
                dir="ltr"
                placeholder="MORNING"
                value={form.code}
                onChange={(event) =>
                  updateField(
                    "code",
                    event.target.value,
                  )
                }
              />

            </label>


            <label className="school-field">

              <span>ساعت آغاز *</span>

              <input
                type="time"
                required
                step={1}
                dir="ltr"
                value={form.start_time}
                onChange={(event) =>
                  updateField(
                    "start_time",
                    event.target.value,
                  )
                }
              />

            </label>


            <label className="school-field">

              <span>ساعت ختم *</span>

              <input
                type="time"
                required
                step={1}
                dir="ltr"
                value={form.end_time}
                onChange={(event) =>
                  updateField(
                    "end_time",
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

            شیفت فعال است

          </label>


          <div className="school-workload-preview">

            <strong>
              معلومات مهم
            </strong>

            <p>
              ظرفیت تدریسی شیفت پس از تعیین
              روزهای کاری و ساعات درسی محاسبه می‌شود.
            </p>

            <small>
              ساعت ختم شیفت باید بعد از ساعت آغاز باشد.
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
              : "ذخیره شیفت"}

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
