export type UserRole = 'ADMIN_HRD' | 'EMPLOYEE';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type DayStatus =
  | 'APPROVED'
  | 'PENDING'
  | 'REJECTED'
  | 'INCOMPLETE'
  | 'ABSENT'
  | 'NOT_YET'
  | 'HOLIDAY'
  | 'FUTURE';

export type EventType = 'CHECK_IN' | 'CHECK_OUT';

export interface User {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  phone: string | null;
  joinDate: string;
  isActive: boolean;
  mustChangePassword?: boolean;
  createdAt?: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employee?: User;
  attendanceDate: string;
  checkInAt: string | null;
  checkInPhotoPath: string | null;
  checkInPhotoUrl: string | null;
  checkInNote: string | null;
  checkOutAt: string | null;
  checkOutPhotoPath: string | null;
  checkOutPhotoUrl: string | null;
  checkOutNote: string | null;
  workDurationMinutes: number | null;
  isLate: boolean;
  approvalStatus: ApprovalStatus;
  checkInApprovalStatus: ApprovalStatus;
  checkInReviewNote: string | null;
  checkOutApprovalStatus: ApprovalStatus | null;
  checkOutReviewNote: string | null;
  checkInStatus?: ApprovalStatus;
  checkOutStatus?: ApprovalStatus | null;
  reviewedBy: string | null;
  reviewer?: User | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
}

export interface CalendarDay {
  date: string;
  dayStatus: DayStatus;
  holidayName: string | null;
  isLate: boolean;
  attendanceId: string | null;
}

export interface MyMonthResponse {
  month: string;
  items: Attendance[];
  calendarDays: CalendarDay[];
  summary: {
    present: number;
    approved: number;
    pending: number;
    rejected: number;
    absent: number;
    late: number;
  };
}

export interface WorkSettings {
  id: number;
  workStartTime: string;
  workEndTime: string;
  lateToleranceMinutes: number;
  workingDays: number[];
}

export interface Holiday {
  id: string;
  holidayDate: string;
  name: string;
}

export interface AdminDashboardSummary {
  today: string;
  activeEmployees: number;
  checkedInToday: number;
  absentToday: number;
  pendingReviewCount: number;
  lateToday: number;
  pendingList: Attendance[];
  chart: Array<{ date: string; count: number }>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
