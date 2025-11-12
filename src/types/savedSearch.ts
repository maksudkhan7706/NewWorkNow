export interface SavedSearch {
  _id: string;
  name: string;
  searchCriteria: {
    location?: string;
    jobType?: string;
    industry?: string;
    payRange?: {
      min?: number;
      max?: number;
    };
    skills?: string[];
  };
  notificationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SavedSearchResponse {
  savedSearches: SavedSearch[];
  total: number;
  limit: number;
  page: number;
  totalPages: number;
}

export interface CreateSavedSearchPayload {
  name: string;
  searchCriteria: {
    location?: string;
    jobType?: string;
    industry?: string;
    payRange?: {
      min?: number;
      max?: number;
    };
    skills?: string[];
  };
  notificationsEnabled?: boolean;
}

export interface UpdateSavedSearchPayload
  extends Partial<CreateSavedSearchPayload> {}

