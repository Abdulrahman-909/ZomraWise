
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Save,
  X,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type {
  School,
  SchoolInput,
  SchoolType,
} from "../../types/school";


interface SchoolFormProps {
  school?: School;
  isSaving: boolean;
  error: string | null;
  onSubmit: (data: SchoolInput) => void;
  onCancel: () => void;
}


export default function SchoolForm({
  school,
  isSaving,
  error,
  onSubmit,
  onCancel,
}: SchoolFormProps) {

  const [form, setForm] = useState<SchoolInput>({
    name: school?.name ?? "",
    code: school?.code ?? "",
    school_type: school?.school_type ?? "private",
    province: school?.province ?? "",
    district: school?.district ?? "",
    address: school?.address ?? "",
    phone: school?.phone ?? "",
    email: school?.email ?? "",
    director_name: school?.director_name ?? "",
    is_active: school?.is_active ?? true,
  });


  function updateField<K extends keyof SchoolInput>(
    field: K,
    value: SchoolInput[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }


  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSaving) return;

    onSubmit({
      ...form,
      name: form.name.trim(),
      code: form.code.trim(),
      province: form.province.trim(),
      district: form.district.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      director_name: form.director_name.trim(),
    });
  }


  return (
    <div className="school-form-panel" dir="rtl">

      <header className="school-form-heading">

        <h2>
          {school
            ? "ویرایش معلومات مکتب"
            : "ثبت مکتب جدید"}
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

      {error && (
        <div className="school-error" role="alert">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>

        <fieldset disabled={isSaving}>

          <div className="school-form-grid">

            <label className="school-field">
              <span>نام مکتب *</span>
              <input
                required
                maxLength={200}
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
              />
            </label>

            <label className="school-field">
              <span>کود مکتب *</span>
              <input
                required
                maxLength={30}
                dir="ltr"
                value={form.code}
                onChange={(event) =>
                  updateField("code", event.target.value)
                }
              />
            </label>

            <label className="school-field">
              <span>نوع مکتب</span>
              <select
                value={form.school_type}
                onChange={(event) =>
                  updateField(
                    "school_type",
                    event.target.value as SchoolType,
                  )
                }
              >
                <option value="private">خصوصی</option>
                <option value="public">دولتی</option>
              </select>
            </label>

            <label className="school-field">
              <span>ولایت *</span>
              <input
                required
                maxLength={100}
                value={form.province}
                onChange={(event) =>
                  updateField("province", event.target.value)
                }
              />
            </label>

            <label className="school-field">
              <span>ولسوالی / ناحیه</span>
              <input
                maxLength={100}
                value={form.district}
                onChange={(event) =>
                  updateField("district", event.target.value)
                }
              />
            </label>

            <label className="school-field">
              <span>نام مدیر مکتب</span>
              <input
                maxLength={150}
                value={form.director_name}
                onChange={(event) =>
                  updateField(
                    "director_name",
                    event.target.value,
                  )
                }
              />
            </label>

            <label className="school-field">
              <span>شماره تماس</span>
              <input
                type="tel"
                dir="ltr"
                maxLength={30}
                value={form.phone}
                onChange={(event) =>
                  updateField("phone", event.target.value)
                }
              />
            </label>

            <label className="school-field">
              <span>ایمیل</span>
              <input
                type="email"
                dir="ltr"
                value={form.email}
                onChange={(event) =>
                  updateField("email", event.target.value)
                }
              />
            </label>

            <label className="school-field full-width">
              <span>آدرس مکتب</span>
              <textarea
                rows={3}
                value={form.address}
                onChange={(event) =>
                  updateField("address", event.target.value)
                }
              />
            </label>

          </div>

          <div className="school-workload-preview">

            <strong>قوانین پیش‌فرض ساعات تدریسی</strong>

            <p>
              {form.school_type === "public"
                ? "حداقل ۲۴ و حداکثر ۳۰ ساعت در هفته"
                : "حداکثر ۳۶ ساعت در هفته"}
            </p>

            <small>
              تنظیمات نهایی در بخش قوانین تدریسی تعیین می‌شوند.
            </small>

          </div>

          <label className="school-checkbox">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(event) =>
                updateField("is_active", event.target.checked)
              }
            />
            مکتب فعال است
          </label>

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
            onClick={onCancel}
            disabled={isSaving}
          >
            انصراف
          </button>

        </footer>

      </form>

    </div>
  );
}
