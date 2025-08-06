export enum Role {
  GigLister = 'job_provider',
  GigSeeker = 'job_seeker',
}

export const UserRoleList = {
  [Role.GigLister]: 'Gig Lister',
  [Role.GigSeeker]: 'Gig Seeker',
};

export enum PageSize {
  SIZE_10 = 10,
  SIZE_20 = 20,
  SIZE_30 = 30,
  SIZE_40 = 40,
}

export enum Industries {
  Hospitality = 'hospitality',
  Construction = 'construction',
  HealthCare = 'healthcare',
  Retail = 'retail',
  IT = 'it',
  Education = 'education',
  Finance = 'finance',
  Manufacturing = 'manufacturing',
  Transportation = 'transportation',
  Agriculture = 'agriculture',
  Media = 'media',
  Government = 'government',
  RealEstate = 'real_estate',
  Legal = 'legal',
  Energy = 'energy',
  Telecommunication = 'telecommunication',
  Marketing = 'marketing',
  Others = 'others',
}

export const IndustryLabels: Record<Industries, string> = {
  [Industries.Hospitality]: 'Hospitality',
  [Industries.Construction]: 'Construction',
  [Industries.HealthCare]: 'Healthcare',
  [Industries.Retail]: 'Retail',
  [Industries.IT]: 'Information Technology (IT)',
  [Industries.Education]: 'Education & Training',
  [Industries.Finance]: 'Banking & Finance',
  [Industries.Manufacturing]: 'Manufacturing',
  [Industries.Transportation]: 'Transportation & Logistics',
  [Industries.Agriculture]: 'Agriculture & Farming',
  [Industries.Media]: 'Media & Entertainment',
  [Industries.Government]: 'Government / Public Sector',
  [Industries.RealEstate]: 'Real Estate & Property',
  [Industries.Legal]: 'Legal & Law',
  [Industries.Energy]: 'Energy & Utilities',
  [Industries.Telecommunication]: 'Telecommunications',
  [Industries.Marketing]: 'Marketing & Advertising',
  [Industries.Others]: 'Others / Miscellaneous',
};

export enum ShiftDuration {
  ShortTerm = 'short-term',
  LongTerm = 'long-term',
  Hourly = 'hourly',
}

export const ShiftDurationLabels: Record<ShiftDuration, string> = {
  [ShiftDuration.ShortTerm]: 'Short-Term (Temporary)',
  [ShiftDuration.LongTerm]: 'Long-Term (Ongoing)',
  [ShiftDuration.Hourly]: 'Hourly Based',
};

export enum JobType {
  PartTime = 'part-time',
  FullTime = 'full-time',
  Contract = 'contract',
  Freelance = 'freelance',
}

export const JobTypeLabels: Record<JobType, string> = {
  [JobType.PartTime]: 'Part-Time',
  [JobType.FullTime]: 'Full-Time',
  [JobType.Contract]: 'Contract-Based',
  [JobType.Freelance]: 'Freelance / Project-Based',
};

export enum ExperienceValue {
  FRESHER = '0',
  ZERO_TO_ONE = '0-1',
  ONE_TO_TWO = '1-2',
  TWO_TO_THREE = '2-3',
  THREE_TO_FIVE = '3-5',
  FIVE_TO_SEVEN = '5-7',
  SEVEN_TO_TEN = '7-10',
  TEN_TO_FIFTEEN = '10-15',
  FIFTEEN_PLUS = '15+',
  ANY = 'any',
}

export const ExperienceLabels: Record<ExperienceValue, string> = {
  [ExperienceValue.FRESHER]: 'Fresher (0 Years)',
  [ExperienceValue.ZERO_TO_ONE]: '0–1 Years',
  [ExperienceValue.ONE_TO_TWO]: '1–2 Years',
  [ExperienceValue.TWO_TO_THREE]: '2–3 Years',
  [ExperienceValue.THREE_TO_FIVE]: '3–5 Years',
  [ExperienceValue.FIVE_TO_SEVEN]: '5–7 Years',
  [ExperienceValue.SEVEN_TO_TEN]: '7–10 Years',
  [ExperienceValue.TEN_TO_FIFTEEN]: '10–15 Years',
  [ExperienceValue.FIFTEEN_PLUS]: '15+ Years',
  [ExperienceValue.ANY]: 'Any Experience',
};

export enum EducationLevel {
  HIGH_SCHOOL = 'high_school',
  DIPLOMA = 'diploma',
  BACHELORS = 'bachelors',
  MASTERS = 'masters',
  DOCTORATE = 'doctorate',
  POST_DOCTORATE = 'post_doctorate',
  OTHER = 'other',
  NOT_SPECIFIED = 'not_specified',
}

export const EducationLevelLabels: Record<EducationLevel, string> = {
  [EducationLevel.HIGH_SCHOOL]: 'High School / 12th Pass',
  [EducationLevel.DIPLOMA]: 'Diploma',
  [EducationLevel.BACHELORS]: "Bachelor's Degree",
  [EducationLevel.MASTERS]: "Master's Degree",
  [EducationLevel.DOCTORATE]: 'Doctorate / Ph.D',
  [EducationLevel.POST_DOCTORATE]: 'Post Doctorate',
  [EducationLevel.OTHER]: 'Other',
  [EducationLevel.NOT_SPECIFIED]: 'Not Specified',
};

export enum ShiftStatus {
  APPLY = 'apply',
  APPLIED = 'applied',
  CONFIRMED = 'confirmed',
}

export enum SeekerStatus {
  INCOMING = 'incoming',
  COMPLETED = 'completed',
  CONFIRMED = 'confirmed',
}
