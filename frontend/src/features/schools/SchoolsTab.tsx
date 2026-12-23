
import { useState } from "react";
import "../../styles/schools.css";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  School as SchoolIcon,
  Plus,
  Pencil,
  MapPin,
  UserRound,
  Phone,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

import axios from "axios";

import { schoolApi } from "../../services/schools";

import type {
  School,
  SchoolInput,
} from "../../types/school";

import SchoolForm from "./SchoolForm";

import "../../styles/schools.css";


function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 403) {
      return "شما صلاحیت انجام این عملیات را ندارید یا نشست شما پایان یافته است.";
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


export default function SchoolsTab() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);

  const [showForm, setShowForm] =
    useState(false);

  const [editingSchool, setEditingSchool] =
    useState<School | undefined>(undefined);


  const schoolsQuery = useQuery({
    queryKey: ["schools", page],
    queryFn: () => schoolApi.list(page),
  });


  const saveMutation = useMutation({
    mutationFn: (data: SchoolInput) => {
      if (editingSchool) {
        return schoolApi.update(
          editingSchool.id,
          data,
        );
      }

      return schoolApi.create(data);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["schools"],
      });

      setShowForm(false);
      setEditingSchool(undefined);
    },
  });


  function openCreateForm() {
    saveMutation.reset();
    setEditingSchool(undefined);
    setShowForm(true);
  }


  function openEditForm(school: School) {
    saveMutation.reset();
    setEditingSchool(school);
    setShowForm(true);
  }


  function closeForm() {
    saveMutation.reset();
    setShowForm(false);
    setEditingSchool(undefined);
  }


  const schools =
    schoolsQuery.data?.results ?? [];


  return (
    <div className="schools-tab">

      <div className="schools-toolbar">

        <div>
          <h3>مکاتب ثبت‌شده</h3>

          <p>
            تعداد مکاتب: {schoolsQuery.data?.count ?? 0}
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            className="school-primary-button"
            onClick={openCreateForm}
          >
            <Plus size={20} />
            ثبت مکتب جدید
          </button>
        )}

      </div>


      {showForm && (
        <SchoolForm
          key={editingSchool?.id ?? "new"}
          school={editingSchool}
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


      {schoolsQuery.isPending && (
        <div className="school-state">
          <LoaderCircle
            size={34}
            className="login-spinner"
          />
          <p>در حال دریافت معلومات مکاتب...</p>
        </div>
      )}


      {schoolsQuery.isError && (
        <div className="school-state">
          <AlertCircle size={36} />

          <p>
            {getErrorMessage(schoolsQuery.error)}
          </p>

          <button
            type="button"
            className="school-secondary-button"
            onClick={() => void schoolsQuery.refetch()}
          >
            <RefreshCw size={18} />
            تلاش مجدد
          </button>
        </div>
      )}


      {schoolsQuery.isSuccess &&
        schools.length === 0 && (
          <div className="school-state">

            <div className="school-empty-icon">
              <SchoolIcon size={38} />
            </div>

            <h3>هنوز مکتبی ثبت نشده است</h3>

            <p>
              برای شروع، اولین مکتب خود را ثبت کنید.
            </p>

            {!showForm && (
              <button
                type="button"
                className="school-primary-button"
                onClick={openCreateForm}
              >
                <Plus size={19} />
                ثبت اولین مکتب
              </button>
            )}

          </div>
        )}


      <div className="schools-grid">

        {schools.map((school) => (
          <article
            className="school-card"
            key={school.id}
          >

            <div className="school-card-top">

              <div className="school-card-icon">
                <SchoolIcon size={28} />
              </div>

              <span
                className={
                  school.is_active
                    ? "school-status active"
                    : "school-status inactive"
                }
              >
                {school.is_active
                  ? "فعال"
                  : "غیرفعال"}
              </span>

            </div>

            <h3>{school.name}</h3>

            <div className="school-card-meta">
              <span dir="ltr">{school.code}</span>

              <span>
                {school.school_type === "public"
                  ? "دولتی"
                  : "خصوصی"}
              </span>
            </div>

            <div className="school-card-details">

              <div>
                <MapPin size={17} />
                <span>
                  {school.province}
                  {school.district
                    ? `، ${school.district}`
                    : ""}
                </span>
              </div>

              <div>
                <UserRound size={17} />
                <span>
                  {school.director_name || "مدیر تعیین نشده"}
                </span>
              </div>

              <div>
                <Phone size={17} />
                <span dir="ltr">
                  {school.phone || "—"}
                </span>
              </div>

            </div>

            <div className="school-card-workload">

              <small>محدوده پیش‌فرض ساعات تدریسی</small>

              <strong>
                {school.school_type === "public"
                  ? "۲۴ – ۳۰"
                  : "حداکثر ۳۶"}
              </strong>

              <span>ساعت در هفته</span>

            </div>

            <button
              type="button"
              className="school-secondary-button"
              onClick={() => openEditForm(school)}
              disabled={showForm}
            >
              <Pencil size={17} />
              ویرایش معلومات
            </button>

          </article>
        ))}

      </div>


      {schoolsQuery.data &&
        (schoolsQuery.data.next ||
          schoolsQuery.data.previous) && (
          <div className="schools-pagination">

            <button
              type="button"
              className="school-secondary-button"
              disabled={
                !schoolsQuery.data.previous || showForm
              }
              onClick={() =>
                setPage((previous) => previous - 1)
              }
            >
              <ChevronRight size={18} />
              قبلی
            </button>

            <span>صفحه {page}</span>

            <button
              type="button"
              className="school-secondary-button"
              disabled={
                !schoolsQuery.data.next || showForm
              }
              onClick={() =>
                setPage((previous) => previous + 1)
              }
            >
              بعدی
              <ChevronLeft size={18} />
            </button>

          </div>
        )}

    </div>
  );
}
