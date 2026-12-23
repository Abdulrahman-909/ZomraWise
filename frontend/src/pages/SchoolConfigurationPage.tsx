
import { useState } from "react";

import {
  School,
  CalendarDays,
  SlidersHorizontal,
  Sunrise,
  Clock,
  Settings,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import SchoolsTab from "../features/schools/SchoolsTab";
import AcademicYearsTab from "../features/academic-years/AcademicYearsTab";
import WorkloadSettingsTab from "../features/workloads/WorkloadSettingsTab";
import ShiftsTab from "../features/shifts/ShiftsTab";
import TeachingPeriodsTab from "../features/periods/TeachingPeriodsTab";

import "../styles/school-configuration.css";


type ConfigurationTab =
  | "schools"
  | "academic-years"
  | "workloads"
  | "shifts"
  | "periods";


const tabs = [
  {
    id: "schools",
    label: "مکاتب",
    icon: School,
  },
  {
    id: "academic-years",
    label: "سال تعلیمی",
    icon: CalendarDays,
  },
  {
    id: "workloads",
    label: "قوانین تدریسی",
    icon: SlidersHorizontal,
  },
  {
    id: "shifts",
    label: "شیفت‌ها",
    icon: Sunrise,
  },
  {
    id: "periods",
    label: "ساعات درسی",
    icon: Clock,
  },
] as const;


const descriptions: Record<
  ConfigurationTab,
  string
> = {
  schools: "ثبت و مدیریت معلومات مکاتب",

  "academic-years":
    "مدیریت سال‌های تعلیمی مکاتب",

  workloads:
    "تنظیم حداقل و حداکثر ساعات تدریسی استادان",

  shifts:
    "مدیریت شیفت‌های آموزشی مکاتب",

  periods:
    "تنظیم روزهای کاری و ساعات درسی",
};


export default function SchoolConfigurationPage() {
  const { isSuperuser } = useAuth();

  const [activeTab, setActiveTab] =
    useState<ConfigurationTab>("schools");

  const selectedTab = tabs.find(
    (tab) => tab.id === activeTab,
  )!;

  const ActiveIcon = selectedTab.icon;


  if (!isSuperuser) {
    return (
      <section
        className="configuration-access-denied"
        dir="rtl"
      >
        <ShieldAlert size={48} />

        <h2>دسترسی غیرمجاز</h2>

        <p>
          شما صلاحیت مدیریت تنظیمات مکتب را ندارید.
        </p>
      </section>
    );
  }


  return (
    <section
      className="school-configuration"
      dir="rtl"
    >

      <header className="configuration-heading">

        <div className="configuration-heading-icon">
          <Settings size={28} />
        </div>

        <div>
          <h1>تنظیمات مکتب</h1>

          <p>
            مدیریت معلومات و قوانین آموزشی مکاتب
          </p>
        </div>

      </header>


      <nav
        className="configuration-tabs"
        aria-label="بخش‌های تنظیمات مکتب"
      >

        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              className={
                activeTab === tab.id
                  ? "configuration-tab active"
                  : "configuration-tab"
              }
              aria-pressed={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={20} />

              <span>{tab.label}</span>
            </button>
          );
        })}

      </nav>


      <div className="configuration-content">

        <div className="configuration-section-heading">

          <h2>{selectedTab.label}</h2>

          <p>{descriptions[activeTab]}</p>

        </div>


        {activeTab === "schools" ? (
          <SchoolsTab />
        ) : activeTab === "academic-years" ? (<AcademicYearsTab />) : activeTab === "workloads" ? (<WorkloadSettingsTab />) : activeTab === "shifts" ? (<ShiftsTab />) : activeTab === "periods" ? (<TeachingPeriodsTab />) : (
          <div className="configuration-placeholder">

            <div className="configuration-placeholder-icon">
              <ActiveIcon size={36} />
            </div>

            <h3>{selectedTab.label}</h3>

            <p>{descriptions[activeTab]}</p>

            <span>
              این بخش در حال توسعه است.
            </span>

          </div>
        )}

      </div>

    </section>
  );
}
