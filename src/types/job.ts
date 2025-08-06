export type Job = {
  applicantsCount: string;
  createdAt: string;
  description: string;
  jobTitle: string;
  status: string;
  _id: string;
};

export type JobListingResponse = {
  jobs: Job[];
  limit: number;
  page: number;
  total: number;
  totalPages: number;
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
