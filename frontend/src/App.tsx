
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import DashboardPage from "./pages/DashboardPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import LoginPage from "./pages/LoginPage";
import SchoolConfigurationPage from "./pages/SchoolConfigurationPage";

import "./styles/global.css";


export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public routes */}

        <Route
          path="/login"
          element={<LoginPage />}
        />

        {/* Protected routes */}

        <Route element={<ProtectedRoute />}>

          <Route element={<MainLayout />}>

            {/* Dashboard */}

            <Route
              index
              element={<DashboardPage />}
            />

            {/* Teacher management */}

            <Route
              path="teachers"
              element={
                <PlaceholderPage title="مدیریت استادان" />
              }
            />

            {/* Classes and sections */}

            <Route
              path="classes"
              element={
                <PlaceholderPage title="صنوف و شعبات" />
              }
            />

            {/* Subject management */}

            <Route
              path="subjects"
              element={
                <PlaceholderPage title="مدیریت مضامین" />
              }
            />

            {/* Curriculum management */}

            <Route
              path="curriculum"
              element={
                <PlaceholderPage title="نصاب تعلیمی" />
              }
            />

            {/* Teacher workload allocation */}

            <Route
              path="zomra"
              element={
                <PlaceholderPage title="زمره استادان" />
              }
            />

            {/* School timetable */}

            <Route
              path="timetable"
              element={
                <PlaceholderPage title="تقسیم اوقات" />
              }
            />

            {/* Reports */}

            <Route
              path="reports"
              element={
                <PlaceholderPage title="گزارشات" />
              }
            />

            {/* School configuration */}

            <Route
              path="settings"
              element={<SchoolConfigurationPage />}
            />

            {/* Not found */}

            <Route
              path="*"
              element={
                <PlaceholderPage title="صفحه یافت نشد" />
              }
            />

          </Route>

        </Route>

      </Routes>
    </BrowserRouter>
  );
}
