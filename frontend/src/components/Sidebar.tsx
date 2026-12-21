
import {
  LayoutDashboard,
  Users,
  School,
  BookOpen,
  Library,
  ClipboardList,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  GraduationCap,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
  { title: "داشبورد", path: "/", icon: LayoutDashboard },
  { title: "استادان", path: "/teachers", icon: Users },
  { title: "صنوف و شعبات", path: "/classes", icon: School },
  { title: "مضامین", path: "/subjects", icon: BookOpen },
  { title: "نصاب تعلیمی", path: "/curriculum", icon: Library },
  { title: "زمره استادان", path: "/zomra", icon: ClipboardList },
  { title: "تقسیم اوقات", path: "/timetable", icon: CalendarDays },
  { title: "گزارشات", path: "/reports", icon: ChartNoAxesCombined },
  { title: "تنظیمات", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <GraduationCap size={28} />
        </div>

        <div>
          <h1>ZomraWise</h1>
          <span>سیستم مدیریت زمره</span>
        </div>
      </div>

      <div className="navigation-label">منوی اصلی</div>

      <nav className="sidebar-navigation">
        {navigation.map(({ title, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <Icon size={20} />
            <span>{title}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <strong>ZomraWise</strong>
        <span>نسخه در حال توسعه</span>
        <small>Version 0.1.0</small>
      </div>
    </aside>
  );
}
