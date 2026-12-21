
import { UserRound, School } from "lucide-react";

export default function Header() {
  return (
    <header className="main-header">
      <div className="header-school">
        <School size={23} />

        <div>
          <strong>سیستم مدیریت زمره و تقسیم اوقات</strong>
          <span>مدیریت آموزشی مکاتب</span>
        </div>
      </div>

      <div className="header-actions">
        <div className="header-profile">
          <div className="profile-avatar">
            <UserRound size={21} />
          </div>

          <div>
            <strong>مدیریت سیستم</strong>
            <span>محیط توسعه</span>
          </div>
        </div>
      </div>
    </header>
  );
}
