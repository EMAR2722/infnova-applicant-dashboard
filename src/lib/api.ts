import {
  LoginCredentials,
  LoginResponse,
  PaginatedApplicants,
  Applicant,
  ApplicantSummary,
  DashboardSummary,
  ReferenceList,
  ApplicantFilters,
  ApiError as ApiErrorResponse,
} from './types';

const API_BASE_URL = 'https://infnova-intern.vercel.app/api';

class ApiError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = 'An error occurred';
    let statusCode = response.status;
    try {
      const error: ApiErrorResponse = await response.json();
      errorMessage = error.message || errorMessage;
      statusCode = error.statusCode || statusCode;
    } catch {
      errorMessage = response.statusText || errorMessage;
    }

    if (response.status === 401 && endpoint !== '/auth/login') {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('token_expires_at');
        window.dispatchEvent(new CustomEvent('auth:session-expired'));
      }
      throw new ApiError(401, 'Session expired. Please log in again.');
    }

    throw new ApiError(statusCode, errorMessage);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const api = {
  auth: {
    login: (credentials: LoginCredentials) =>
      request<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    logout: () =>
      request('/auth/logout', { method: 'POST' }),
    me: () =>
      request('/auth/me'),
  },
  applicants: {
    list: (filters: ApplicantFilters = {}) => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
      const queryString = params.toString();
      return request<PaginatedApplicants>(
        `/applicants${queryString ? `?${queryString}` : ''}`
      );
    },
    get: (id: string) =>
      request<Applicant>(`/applicants/${id}`),
    updateStatus: (id: string, status: string) =>
      request<ApplicantSummary>(`/applicants/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    updateNotes: (id: string, notes: string | null) =>
      request<{ id: string; notes: string | null; updatedAt: string }>(
        `/applicants/${id}/notes`,
        {
          method: 'PATCH',
          body: JSON.stringify({ notes }),
        }
      ),
  },
  dashboard: {
    summary: () =>
      request<DashboardSummary>('/dashboard/summary'),
  },
  reference: {
    tracks: () =>
      request<ReferenceList>('/tracks'),
    statuses: () =>
      request<ReferenceList>('/application-statuses'),
    countries: () =>
      request<ReferenceList>('/countries'),
    experienceLevels: () =>
      request<ReferenceList>('/experience-levels'),
  },
  session: {
    reset: () =>
      request('/session/reset', { method: 'POST' }),
  },
};
