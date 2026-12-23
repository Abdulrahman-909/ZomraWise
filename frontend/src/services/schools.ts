
import api, { initializeCsrf } from "./api";

import type {
  PaginatedResponse,
  School,
  SchoolInput,
  AcademicYear,
  AcademicYearInput,
  SchoolSettings,
  SchoolSettingsInput,
  Shift,
  ShiftInput,
  WorkingDay,
  WorkingDayInput,
  TeachingPeriod,
  TeachingPeriodInput,
  GenerateScheduleInput,
  GenerateScheduleResponse,
  WeeklyCapacityResponse,
} from "../types/school";


const BASE_URL = "configuration/";


// ============================================================
// GENERIC API HELPERS
// ============================================================

async function listRecords<T>(
  resource: string,
  page = 1,
): Promise<PaginatedResponse<T>> {
  const response =
    await api.get<PaginatedResponse<T>>(
      `${BASE_URL}${resource}/`,
      {
        params: { page },
      },
    );

  return response.data;
}


async function retrieveRecord<T>(
  resource: string,
  id: number,
): Promise<T> {
  const response = await api.get<T>(
    `${BASE_URL}${resource}/${id}/`,
  );

  return response.data;
}


async function createRecord<T, TInput>(
  resource: string,
  data: TInput,
): Promise<T> {
  await initializeCsrf();

  const response = await api.post<T>(
    `${BASE_URL}${resource}/`,
    data,
  );

  return response.data;
}


async function updateRecord<T, TInput>(
  resource: string,
  id: number,
  data: Partial<TInput>,
): Promise<T> {
  await initializeCsrf();

  const response = await api.patch<T>(
    `${BASE_URL}${resource}/${id}/`,
    data,
  );

  return response.data;
}


// ============================================================
// SCHOOL API
// ============================================================

export const schoolApi = {
  list: (page = 1) =>
    listRecords<School>("schools", page),

  retrieve: (id: number) =>
    retrieveRecord<School>("schools", id),

  create: (data: SchoolInput) =>
    createRecord<School, SchoolInput>(
      "schools",
      data,
    ),

  update: (
    id: number,
    data: Partial<SchoolInput>,
  ) =>
    updateRecord<School, SchoolInput>(
      "schools",
      id,
      data,
    ),
};


// ============================================================
// ACADEMIC YEAR API
// ============================================================

export const academicYearApi = {
  list: (page = 1) =>
    listRecords<AcademicYear>(
      "academic-years",
      page,
    ),

  retrieve: (id: number) =>
    retrieveRecord<AcademicYear>(
      "academic-years",
      id,
    ),

  create: (data: AcademicYearInput) =>
    createRecord<AcademicYear, AcademicYearInput>(
      "academic-years",
      data,
    ),

  update: (
    id: number,
    data: Partial<AcademicYearInput>,
  ) =>
    updateRecord<AcademicYear, AcademicYearInput>(
      "academic-years",
      id,
      data,
    ),
};


// ============================================================
// SCHOOL SETTINGS API
// ============================================================

export const schoolSettingsApi = {
  list: (page = 1) =>
    listRecords<SchoolSettings>(
      "settings",
      page,
    ),

  retrieve: (id: number) =>
    retrieveRecord<SchoolSettings>(
      "settings",
      id,
    ),

  create: (
    data: Partial<SchoolSettingsInput> &
      Pick<SchoolSettingsInput, "academic_year">,
  ) =>
    createRecord<SchoolSettings, typeof data>(
      "settings",
      data,
    ),

  update: (
    id: number,
    data: Partial<SchoolSettingsInput>,
  ) =>
    updateRecord<
      SchoolSettings,
      SchoolSettingsInput
    >(
      "settings",
      id,
      data,
    ),
};


// ============================================================
// SHIFT API
// ============================================================

export const shiftApi = {
  list: (page = 1) =>
    listRecords<Shift>("shifts", page),

  retrieve: (id: number) =>
    retrieveRecord<Shift>("shifts", id),

  create: (data: ShiftInput) =>
    createRecord<Shift, ShiftInput>(
      "shifts",
      data,
    ),

  update: (
    id: number,
    data: Partial<ShiftInput>,
  ) =>
    updateRecord<Shift, ShiftInput>(
      "shifts",
      id,
      data,
    ),

  generateSchedule: async (
    id: number,
    data: GenerateScheduleInput,
  ): Promise<GenerateScheduleResponse> => {
    await initializeCsrf();

    const response =
      await api.post<GenerateScheduleResponse>(
        `${BASE_URL}shifts/${id}/generate-schedule/`,
        data,
      );

    return response.data;
  },

  weeklyCapacity: async (
    id: number,
  ): Promise<WeeklyCapacityResponse> => {
    const response =
      await api.get<WeeklyCapacityResponse>(
        `${BASE_URL}shifts/${id}/weekly-capacity/`,
      );

    return response.data;
  },
};


// ============================================================
// WORKING DAY API
// ============================================================

export const workingDayApi = {
  list: (page = 1) =>
    listRecords<WorkingDay>(
      "working-days",
      page,
    ),

  retrieve: (id: number) =>
    retrieveRecord<WorkingDay>(
      "working-days",
      id,
    ),

  create: (data: WorkingDayInput) =>
    createRecord<WorkingDay, WorkingDayInput>(
      "working-days",
      data,
    ),

  update: (
    id: number,
    data: Partial<WorkingDayInput>,
  ) =>
    updateRecord<WorkingDay, WorkingDayInput>(
      "working-days",
      id,
      data,
    ),
};


// ============================================================
// TEACHING PERIOD API
// ============================================================

export const teachingPeriodApi = {
  list: (page = 1) =>
    listRecords<TeachingPeriod>(
      "teaching-periods",
      page,
    ),

  retrieve: (id: number) =>
    retrieveRecord<TeachingPeriod>(
      "teaching-periods",
      id,
    ),

  create: (data: TeachingPeriodInput) =>
    createRecord<
      TeachingPeriod,
      TeachingPeriodInput
    >(
      "teaching-periods",
      data,
    ),

  update: (
    id: number,
    data: Partial<TeachingPeriodInput>,
  ) =>
    updateRecord<
      TeachingPeriod,
      TeachingPeriodInput
    >(
      "teaching-periods",
      id,
      data,
    ),
};
