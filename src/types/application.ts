export type Application = {
  applicantId?: string;
  applicantName: string;
  applicationId: string;
  applicationStatus: ApplicationStatus;
  appliedAt: string;
  jobDescription?: string;
  jobId?: string;
  ratingReviews?: number;
};

export type ApplicationDetail = {
  applicationId: string;
  appId: string;
  status: string;
  appliedAt: string;
  applicantId?: string;
  applicantName: string;
  applicantEmail: string;
  jobId: string;
  jobMongoId?: string;
  jobTitle: string;
  jobDescription?: string;
  workLocation?: string;
  amount?: number;
  shiftStartsAt?: string;
  shiftEndsAt?: string;
  jobStatus?: string;
  coverLetter?: string;
};

export type ApplicationListingResponse = {
  applications: Application[];
  limit: number;
  page: number;
  total: number;
  totalPages: number;
};

export enum ApplicationStatus {
  APPLIED = 'applied',
  SHORTLISTED = 'shortlisted',
  REJECTED = 'rejected',
  HIRED = 'hired',
  COMPLETED = 'completed',
}

export enum ApplicationStatusColor {
  APPLIED = '#FF9800',
  SHORTLISTED = '#4CAF50',
  REJECTED = '#F44336',
  HIRED = '#2196F3',
  COMPLETED = '#9C27B0',
}
