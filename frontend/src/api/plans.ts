import { apiRequest } from "./client";

export type TaskStatus = "todo" | "submitted" | "revision_needed" | "approved";

export interface SubtestItem {
  id: string;
  group_name: "TPS" | "Literasi";
  name: string;
  question_count: number;
  duration_minutes: number;
  description: string;
  example_skills: string[];
  sort_order: number;
}

export interface TaskItem {
  id: string;
  student_id: string;
  student_name: string;
  subtest_id: string;
  subtest_name: string;
  subtest_group: "TPS" | "Literasi";
  week_start: string;
  due_date: string;
  due_date_wib: string;
  due_day_wib: string;
  title: string;
  instructions: string;
  weight: number;
  status: TaskStatus;
  created_by_id: string;
  created_at: string;
  updated_at: string;
  is_overdue: boolean;
  is_due_soon: boolean;
  is_due_today: boolean;
}

export interface StatusCounts {
  approved: number;
  submitted: number;
  revision_needed: number;
  todo: number;
  total: number;
}

export interface WeeklyProgress {
  total_weight: number;
  approved_weight: number;
  waiting_weight: number;
  empty_week: boolean;
  approved_pct: number | null;
  waiting_pct: number | null;
  approved_blocks: number;
  waiting_blocks: number;
  is_complete: boolean;
  counts?: StatusCounts;
}

export interface TaskListResponse {
  week_start: string;
  week_end: string;
  progress: WeeklyProgress;
  counts: StatusCounts;
  tasks: TaskItem[];
}

export interface GoalPreview {
  id: string;
  rank: number;
  university_name: string;
  program_name: string;
  target_score?: number | null;
}

export interface StudentHomeResponse {
  goals: GoalPreview[];
  countdown: {
    days_remaining: number;
    exam_date: string;
    exam_window: string;
    key_dates: Array<{ label: string; date_range: string }>;
  };
  week_start: string;
  week_end: string;
  weekly_progress: WeeklyProgress;
  reminder_counts: {
    overdue: number;
    revision_needed: number;
    due_soon: number;
    due_today: number;
  };
  reminders: TaskItem[];
}

export interface CreateTaskPayload {
  student_id: string;
  subtest_id: string;
  week_start?: string;
  due_date: string;
  title: string;
  instructions?: string;
  weight: number;
  copy_to_student_ids?: string[];
}

export interface UpdateTaskPayload {
  subtest_id?: string;
  due_date?: string;
  title?: string;
  instructions?: string;
  weight?: number;
}

export function fetchSubtests(): Promise<SubtestItem[]> {
  return apiRequest<SubtestItem[]>("/api/v1/subtests/");
}

export function fetchStudentHome(weekStart?: string): Promise<StudentHomeResponse> {
  const qs = weekStart ? `?week_start=${encodeURIComponent(weekStart)}` : "";
  return apiRequest<StudentHomeResponse>(`/api/v1/student/home/${qs}`);
}

export function fetchTasks(params: {
  weekStart?: string;
  studentId?: string;
}): Promise<TaskListResponse> {
  const sp = new URLSearchParams();
  if (params.weekStart) sp.set("week_start", params.weekStart);
  if (params.studentId) sp.set("student_id", params.studentId);
  const qs = sp.toString();
  return apiRequest<TaskListResponse>(`/api/v1/tasks/${qs ? `?${qs}` : ""}`);
}

export function fetchTaskDetail(taskId: string): Promise<TaskItem> {
  return apiRequest<TaskItem>(`/api/v1/tasks/${taskId}/`);
}

export function createTask(
  payload: CreateTaskPayload
): Promise<{ task: TaskItem; copied_count: number }> {
  return apiRequest("/api/v1/tasks/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateTask(
  taskId: string,
  payload: UpdateTaskPayload
): Promise<TaskItem> {
  return apiRequest<TaskItem>(`/api/v1/tasks/${taskId}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteTask(taskId: string): Promise<null> {
  return apiRequest<null>(`/api/v1/tasks/${taskId}/`, {
    method: "DELETE",
  });
}

export function copyTask(
  taskId: string,
  studentIds: string[]
): Promise<{ copied_count: number; tasks: TaskItem[] }> {
  return apiRequest(`/api/v1/tasks/${taskId}/copy/`, {
    method: "POST",
    body: JSON.stringify({ student_ids: studentIds }),
  });
}

export function duplicateWeek(payload: {
  student_id: string;
  source_week: string;
  target_week: string;
}): Promise<{ duplicated_count: number; tasks: TaskItem[] }> {
  return apiRequest("/api/v1/tasks/duplicate-week/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function moveTaskForward(
  taskId: string,
  targetWeek?: string
): Promise<TaskItem> {
  return apiRequest<TaskItem>(`/api/v1/tasks/${taskId}/move-forward/`, {
    method: "POST",
    body: JSON.stringify(targetWeek ? { target_week: targetWeek } : {}),
  });
}
