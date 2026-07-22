export type Status = 'pending' | 'shortlisted' | 'accepted' | 'rejected';
export type Track = 'frontend' | 'backend' | 'ui-ux' | 'data-analytics' | 'mobile';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type SortBy = 'fullName' | 'email' | 'applicationDate' | 'status' | 'track';
export type SortOrder = 'asc' | 'desc';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface ApplicantSummary {
  id: string;
  fullName: string;
  email: string;
  country: string;
  track: Track;
  status: Status;
  applicationDate: string;
}

export interface Applicant extends ApplicantSummary {
  phoneNumber: string;
  skills: string[];
  experienceLevel: ExperienceLevel;
  portfolioUrl: string | null;
  githubUrl: string | null;
  linkedInUrl: string | null;
  motivation: string | null;
  notes: string | null;
  updatedAt: string;
}

export interface PaginatedApplicants {
  data: ApplicantSummary[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DashboardSummary {
  totalApplicants: number;
  byStatus: Record<string, number>;
  byTrack: Record<string, number>;
}

export interface ReferenceItem {
  value: string;
  label: string;
}

export interface ReferenceList {
  data: ReferenceItem[];
}

export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface ApplicantFilters {
  search?: string;
  status?: Status;
  track?: Track;
  country?: string;
  experienceLevel?: ExperienceLevel;
  page?: number;
  limit?: number;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
  simulateError?: boolean;
  delay?: number;
}
