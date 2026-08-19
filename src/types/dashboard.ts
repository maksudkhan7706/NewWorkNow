import {ShiftStatus} from './shifts';

export interface DashboardStatsResponse {
  activeJobs: number;
  totalApplications: number;
  hiredWorkers: {
    activeShifts: number;
    inactiveShifts: number;
  };
}

export interface DashboardUpcomingShiftsItem {
  _id: string;
  jobId: {
    _id: string;
  };
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  assignees: {
    _id: string;
    first_name: string;
    last_name: string;
  }[];
  shiftId: string;
  status: ShiftStatus;
}

export interface DashboardUpcomingShiftsResponse {
  upcomingShifts: DashboardUpcomingShiftsItem[];
  total: number;
  limit: number;
  page: number;
  totalPages: number;
}

// Seeker Dashboard Types
export interface SeekerDashboardStatsResponse {
  activeJobs: number;
  totalApplications: number;
  earnings: {
    totalExpenditure: number;
    processed: number;
    pending: number;
  };
  setupProgress: {
    totalSteps: number;
    completedSteps: number;
    steps: Array<{
      step: string;
      completed: boolean;
    }>;
  };
}

export interface RecommendedGig {
  _id: string;
  jobTitle: string;
  jobDescription: string;
  jobAmount: number;
  jobPaymentType: string;
  jobWorkLocation: string;
  jobIndustry: string;
  jobType: string;
  jobRequiredSkills: string[];
  matchScore?: number;
  createdAt: string;
}

export interface RecommendedGigsResponse {
  recommendedGigs: RecommendedGig[];
  total: number;
  limit: number;
  page: number;
  totalPages: number;
}

export interface SeekerApplication {
  _id: string;
  jobId: {
    _id: string;
    jobTitle: string;
    jobWorkLocation: string;
    jobAmount: number;
    jobPaymentType: string;
  } | string; // Can be object (populated) or string (just ID)
  status: string;
  appliedAt: string;
  coverLetter?: string;
}

export interface SeekerApplicationsResponse {
  applications: SeekerApplication[];
  total: number;
  limit: number;
  page: number;
  totalPages: number;
}

export interface SeekerEarning {
  _id: string;
  shiftId: {
    _id: string;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
  };
  jobId: {
    _id: string;
    jobTitle: string;
  };
  amount: number;
  status: string;
  createdAt: string;
}

export interface SeekerEarningsResponse {
  earnings: SeekerEarning[];
  total: number;
  limit: number;
  page: number;
  totalPages: number;
}

