
import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import DashboardPage from "./pages/DashboardPage";
import PlaceholderPage from "./pages/PlaceholderPage";

import "./styles/global.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<DashboardPage />} />

          <Route
            path="teachers"
            element={<PlaceholderPage title="مدیریت استادان" />}
          />

          <Route
            path="classes"
            element={<PlaceholderPage title="صنوف و شعبات" />}
          />

          <Route
            path="subjects"
            element={<PlaceholderPage title="مدیریت مضامین" />}
          />

          <Route
            path="curriculum"
            element={<PlaceholderPage title="نصاب تعلیمی" />}
          />

          <Route
            path="zomra"
            element={<PlaceholderPage title="زمره استادان" />}
          />

          <Route
            path="timetable"
            element={<PlaceholderPage title="تقسیم اوقات" />}
          />

          <Route
            path="reports"
            element={<PlaceholderPage title="گزارشات" />}
          />

          <Route
            path="settings"
            element={<PlaceholderPage title="تنظیمات سیستم" />}
          />

          <Route
            path="*"
            element={<PlaceholderPage title="صفحه یافت نشد" />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
