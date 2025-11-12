import {JobStatus} from './job';
import {ShiftStatus} from './shifts';

export type SeekerItem = {
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerPhone: number;
  seekerRole: string;
  jobId: string;
  jobMongoId?: string;
  jobTitle: string;
  jobDescription: string;
  jobStatus: string;
  jobRequiredSkills: string[];
  jobAmount: number;
  jobPaymentType: string;
  jobWorkLocation: string;
  jobIndustry: string;
  jobType: string;
  jobExperienceLevel: string;
  jobEducation: string;
  jobPositions: number;
  appliedAt: string;
  applicationStatus: JobStatus;
  applicationId: string;
  applicationMongoId?: string;
  shiftId: string;
  shiftMongoId?: string;
  shiftStartDate: string;
  shiftEndDate: string;
  shiftStartTime: string;
  shiftEndTime: string;
  shiftStatus: ShiftStatus;
  rating: number;
};

export type SeekerListResponse = {
  seekers: SeekerItem[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
};

