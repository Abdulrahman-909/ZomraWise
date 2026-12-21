
import {
  Users,
  School,
  BookOpen,
  Clock,
  ClipboardList,
  CalendarDays,
  ArrowLeft,
} from "lucide-react";

import { Link } from "react-router-dom";

const statistics = [
  {
    title: "تعداد استادان",
    value: "—",
    icon: Users,
    color: "purple",
  },
  {
    title: "تعداد صنوف",
    value: "—",
    icon: School,
    color: "blue",
  },
  {
    title: "تعداد مضامین",
    value: "—",
    icon: BookOpen,
    color: "green",
  },
  {
    title: "ساعات تدریسی",
    value: "—",
    icon: Clock,
    color: "orange",
  },
];

export default function DashboardPage() {
  return (
    <div className="dashboard">
      <section className="welcome-banner">
        <div>
          <span className="welcome-label">ZomraWise</span>

          <h1>به سیستم زمره‌وایز خوش آمدید</h1>

          <p>
            مدیریت هوشمند استادان، ساعات تدریسی،
            زمره و تقسیم اوقات مکاتب.
          </p>
        </div>

        <CalendarDays size={75} strokeWidth={1.2} />
      </section>

      <div className="section-heading">
        <h2>نمای کلی مکتب</h2>
        <p>خلاصه معلومات آموزشی و تدریسی</p>
      </div>

      <section className="statistics-grid">
        {statistics.map(({ title, value, icon: Icon, color }) => (
          <article className="stat-card" key={title}>
            <div className={`stat-icon ${color}`}>
              <Icon size={25} />
            </div>

            <span>{title}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <div className="section-heading">
        <h2>دسترسی سریع</h2>
        <p>بخش‌های اصلی سیستم</p>
      </div>

      <section className="quick-actions">
        <Link to="/zomra" className="action-card">
          <div className="stat-icon purple">
            <ClipboardList size={27} />
          </div>

          <h3>زمره استادان</h3>
          <p>توزیع هوشمند مضامین و ساعات تدریسی</p>

          <ArrowLeft size={20} />
        </Link>

        <Link to="/timetable" className="action-card">
          <div className="stat-icon blue">
            <CalendarDays size={27} />
          </div>

          <h3>تقسیم اوقات</h3>
          <p>تنظیم تقسیم اوقات درسی بدون تداخل</p>

          <ArrowLeft size={20} />
        </Link>
      </section>
    </div>
  );
}
