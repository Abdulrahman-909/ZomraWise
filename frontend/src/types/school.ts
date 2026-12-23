
export type SchoolType = "public" | "private";

export type PeriodType = "lesson" | "break";

export type WorkingDayNumber =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6;


// ============================================================
// PAGINATION
// ============================================================

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}


// ============================================================
// SCHOOL
// ============================================================

export interface SchoolInput {
  name: string;
  code: string;
  school_type: SchoolType;
  province: string;
  district: string;
  address: string;
  phone: string;
  email: string;
  director_name: string;
  is_active: boolean;
}

export interface School extends SchoolInput {
  id: number;
  school_type_display: string;
  created_at: string;
  updated_at: string;
}


// ============================================================
// ACADEMIC YEAR
// ============================================================

export interface AcademicYearInput {
  school: number;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface AcademicYear extends AcademicYearInput {
  id: number;
  school_name: string;
  created_at: string;
  updated_at: string;
}


// ============================================================
// SCHOOL SETTINGS
// ============================================================

export interface SchoolSettingsInput {
  academic_year: number;
  minimum_teacher_workload: number;
  maximum_teacher_workload: number;
  default_period_duration: number;
  prioritize_specialization: boolean;
  allow_secondary_subjects: boolean;
  balance_teacher_workloads: boolean;
}

export interface SchoolSettings
  extends SchoolSettingsInput {
  id: number;
  academic_year_name: string;
  created_at: string;
  updated_at: string;
}


// ============================================================
// SHIFT
// ============================================================

export interface ShiftInput {
  academic_year: number;
  name: string;
  code: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export interface Shift extends ShiftInput {
  id: number;
  academic_year_name: string;
  weekly_capacity: number;
  created_at: string;
  updated_at: string;
}


// ============================================================
// WORKING DAY
// ============================================================

export interface WorkingDayInput {
  shift: number;
  day: WorkingDayNumber;
  is_active: boolean;
}

export interface WorkingDay extends WorkingDayInput {
  id: number;
  shift_name: string;
  day_display: string;
  created_at: string;
  updated_at: string;
}


// ============================================================
// TEACHING PERIOD
// ============================================================

export interface TeachingPeriodInput {
  working_day: number;
  number: number;
  name: string;
  period_type: PeriodType;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export interface TeachingPeriod
  extends TeachingPeriodInput {
  id: number;
  period_type_display: string;
  duration_minutes: number;
  is_teaching_period: boolean;
  created_at: string;
  updated_at: string;
}


// ============================================================
// SCHEDULE GENERATION
// ============================================================

export interface GenerateScheduleInput {
  working_days: WorkingDayNumber[];
  periods_per_day: number;
  period_duration: number;
  break_after: number | null;
  break_duration: number;
}

export interface GenerateScheduleResponse {
  shift_id: number;
  working_days: number;
  teaching_periods: number;
  breaks: number;
  total_periods: number;
}

export interface WeeklyCapacityResponse {
  shift_id: number;
  shift_name: string;
  weekly_capacity: number;
}
