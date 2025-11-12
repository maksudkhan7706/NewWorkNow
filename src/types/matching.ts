export interface MatchScore {
  percentage: number;
  breakdown: {
    skills: number;
    experience: number;
    location: number;
    education: number;
    availability?: number;
  };
}

export interface RecommendedJob {
  job: any;
  matchScore: MatchScore;
}

