// types/shift.ts

export type Shift = {
  workLocation: any;
  _id: string;
  jobId: JobDetails;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  status: ShiftStatus;
  assignees: any[]; // agar assignee ka structure fix hai to define kar sakte ho
  createdBy: CreatedBy;
  createdAt: string;
  updatedAt: string;
  shiftId: string;
};

export type JobDetails = {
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
  paymentType: string;
  preferredShift: string;
  matchScore: number;
  enableSmartRecommendations: boolean;
  autoShortlistCandidates: boolean;
  experienceLevel: string;
  education: string;
  positions: number;
  requiredSkills: string[];
  postedBy: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  jobId: string;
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
};
 
export enum ShiftStatus {
  Open = 'open',
  Closed = 'closed',
  Completed = 'completed',
}
