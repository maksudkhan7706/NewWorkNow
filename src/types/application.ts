export type Application = {
  applicantId: string;
  applicantName: string;
  applicationId: string;
  applicationStatus: ApplicationStatus;
  appliedAt: string;
  jobDescription: string;
  jobId: string;
};

export type ApplicationListingResponse = {
  applications: Application[];
  limit: number;
  page: number;
  total: number;
  totalPages: number;
};

export enum ApplicationStatus {
  Applied,
  Shortlisted,
  Rejected,
  Hired,
  Completed,
}

export enum ApplicationStatusColor {
  Applied = '#FF9800',
  Shortlisted = '#4CAF50',
  Rejected = '#F44336',
  Hired = '#2196F3',
  Completed = '#9C27B0',
}
