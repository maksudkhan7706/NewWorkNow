// types/shift.ts
import {Job} from './job';

export type Shift = {
  _id: string;
  shiftTitle?: string;
  job_provider?: string;
  jobId: Job;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  status: ShiftStatus;
  assignees: ShiftAssignee[] | string[];
  createdBy?: CreatedBy;
  createdAt: string;
  updatedAt: string;
  shiftId: string;
  location?: string;
  notes?: string;
  breakMinutes?: number;
  appId?: string;
  assigneeId?: string;
};

export type ShiftDetails = {
  _id: string;
  appId: string;
  assigneeId: string;
  jobId: Job;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  status: ShiftStatus;
  assignees: ShiftAssignee[] | string[];
  location?: string;
  notes?: string;
  breakMinutes?: number;
  createdAt: string;
  updatedAt: string;
};

export type ShiftAssignee = {
  _id: string;
  first_name: string;
  last_name: string;
  email?: string;
};

export type ShiftAssignment = {
  _id: string;
  shiftId: string;
  workerId: {
    _id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  checkInTime?: string;
  checkOutTime?: string;
  isLateCheckIn?: boolean;
  hoursWorked?: number;
  rating?: number;
  feedback?: string;
};

export type CreateShiftPayload = {
  appId: string;
  jobId: string;
  assigneeId: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  location?: string;
  notes?: string;
  breakMinutes?: number;
};

export type UpdateShiftPayload = {
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  status?: ShiftStatus;
  location?: string;
  notes?: string;
  breakMinutes?: number;
};

export type CreatedBy = {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: number;
  password: string;
  role: string;
  jobPostings: any[];
  createdAt: string;
  updatedAt: string;
};

export type ShiftListingResponse = {
  shifts: Shift[];
  limit: number;
  page: number;
  total: number;
  totalPages: number;
};

export type SeekerShiftItem = {
  _id: string;
  shiftId: string;
  jobId: {
    _id: string;
    jobTitle: string;
    jobWorkLocation: string;
    jobAmount: number;
    jobPaymentType: string;
  };
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  status: string;
  appliedAt?: string;
  assignedAt?: string;
};

export type SeekerShiftsResponse = {
  shifts: SeekerShiftItem[];
  total: number;
  limit: number;
  page: number;
  totalPages: number;
};
 
export enum ShiftStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  MISSED = 'missed',
  CANCELLED = 'cancelled',
}
