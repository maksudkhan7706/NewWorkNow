export type Job = {
  _id: string;
  jobId: string;
  jobTitle: string;
  description: string;
  status: string;
  createdAt: string;
  applicantsCount: number;
  jobType: string;
  industry: string;
  shiftDuration: string;
  shiftStartsAt: string;
  shiftEndsAt: string;
  workLocation: string;
  amount: number;
  paymentType: 'hourly' | 'contractual';
  preferredShift: 'Morning' | 'Evening' | 'Night' | '';
  enableSmartRecommendations: boolean;
  autoShortlistCandidates: boolean;
  matchScore: number;
  experienceLevel: string;
  education: string;
  requiredSkills: string[];
  positions?: number;
  updatedAt?: string;
};

export type JobDetails = {
  _id: string;
  jobId: string;
  jobTitle: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  jobType: string;
  industry: string;
  shiftDuration: string;
  shiftStartsAt: string;
  shiftEndsAt: string;
  workLocation: string;
  amount: number;
  paymentType: 'hourly' | 'contractual';
  preferredShift: 'Morning' | 'Evening' | 'Night' | '';
  enableSmartRecommendations: boolean;
  autoShortlistCandidates: boolean;
  matchScore: number;
  experienceLevel: string;
  education: string;
  requiredSkills: string[];
  positions: number;
  saveStatus?: 'draft' | 'publish';
};

export type JobListingResponse = {
  jobs: Job[];
  limit: number;
  page: number;
  total: number;
  totalPages: number;
};

export type PostAJobPayload = {
  saveStatus: 'draft' | 'publish';
  jobTitle: string;
  jobType: string;
  industry: string;
  shiftDuration: string;
  shiftStartsAt: string;
  shiftEndsAt: string;
  workLocation: string;
  description: string;
  amount: number;
  paymentType: 'hourly' | 'contractual';
  preferredShift: 'Morning' | 'Evening' | 'Night' | '';
  enableSmartRecommendations: boolean;
  autoShortlistCandidates: boolean;
  matchScore: number;
  experienceLevel: string;
  education: string;
  positions: number;
  requiredSkills: string[];
};

export type UpdateAJobPayload = {
  _id: string;
  jobTitle: string;
  jobType: string;
  industry: string;
  shiftDuration: string;
  shiftStartsAt: string;
  shiftEndsAt: string;
  workLocation: string;
  description: string;
  amount: number;
  paymentType: 'hourly' | 'contractual';
  preferredShift: 'Morning' | 'Evening' | 'Night' | '';
  enableSmartRecommendations: boolean;
  autoShortlistCandidates: boolean;
  matchScore: number;
  experienceLevel: string;
  education: string;
  positions: number;
  requiredSkills: string[];
};

export type ActiveNonAssignedJobItem = {
  _id: string;
  status: string;
  appliedBy: {
    _id: string;
    first_name: string;
    last_name: string;
    email: string;
    role: string;
  };
  appliedFor: {
    _id: string;
    jobTitle: string;
    jobType: string;
    industry: string;
    shiftStartsAt: string;
    shiftEndsAt: string;
    postedBy: string;
  };
  createdAt: string;
  updatedAt: string;
  appId: string;
  __v: number;
};

export enum JobStatus {
  ACTIVE = 'active',
  ONGOING = 'ongoing',
  CANCELLED = 'cancelled',
  CLOSED = 'closed',
}

export enum JobStatusColor {
  ACTIVE = '#4CAF50',
  ONGOING = '#FF9800',
  CANCELLED = '#F44336',
  CLOSED = '#2196F3',
}
