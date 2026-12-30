import { apiRequest } from "./client";

export type UserRole = "student" | "mentor";

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  initials: string;
  avatar_color: string;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  user: UserProfile;
  drive_connected: boolean;
}

export interface StudentAdminItem extends UserProfile {
  has_pending_invite: boolean;
}

export interface CreateStudentPayload {
  email: string;
  full_name: string;
  avatar_color?: string;
  password?: string;
}

export interface CreateStudentResponse {
  student: StudentAdminItem;
  invite_token: string | null;
  invite_url: string | null;
}

export interface UpdateStudentPayload {
  full_name?: string;
  initials?: string;
  avatar_color?: string;
  is_active?: boolean;
  regenerate_invite?: boolean;
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/api/v1/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logout(): Promise<{ detail: string }> {
  return apiRequest<{ detail: string }>("/api/v1/auth/logout/", {
    method: "POST",
  });
}

export function fetchMe(): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/api/v1/auth/me/");
}

export function activateInvite(
  token: string,
  password: string
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/api/v1/auth/activate/", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

export function listStudents(): Promise<StudentAdminItem[]> {
  return apiRequest<StudentAdminItem[]>("/api/v1/admin/students/");
}

export function createStudent(
  payload: CreateStudentPayload
): Promise<CreateStudentResponse> {
  return apiRequest<CreateStudentResponse>("/api/v1/admin/students/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateStudent(
  id: string,
  payload: UpdateStudentPayload
): Promise<{
  student: StudentAdminItem;
  invite_token?: string;
  invite_url?: string;
}> {
  return apiRequest(`/api/v1/admin/students/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
