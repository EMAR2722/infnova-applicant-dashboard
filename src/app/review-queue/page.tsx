'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { ApplicantSummary, ApplicantFilters } from '@/lib/types';
import { Loader2, AlertCircle, Clock, FileText, Check, X as XIcon, Star, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { ApplicantDrawer } from '@/components/ui/applicant-drawer';
import { CardSkeleton, TableRowSkeleton } from '@/components/ui/skeleton';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

export default function ReviewQueuePage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [filters, setFilters] = useState<ApplicantFilters>({
    page: 1,
    limit: 10,
    status: 'pending',
    sortBy: 'applicationDate',
    sortOrder: 'asc',
  });

  const {
    data: applicantsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['applicants', filters],
    queryFn: () => api.applicants.list(filters),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  useEffect(() => {
    if (error && (error as any).statusCode === 401) {
      router.push('/login');
    }
  }, [error, router]);

  const handlePageChange = (page: number) => {
    setFilters({ ...filters, page });
  };

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      api.applicants.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicants'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
  });

  const handleQuickAction = (id: string, status: string) => {
    updateStatusMutation.mutate({ id, status });
  };

  const handleViewDetails = (id: string) => {
    setSelectedApplicantId(id);
    setIsDrawerOpen(true);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <div className="h-8 bg-gray-200 rounded animate-pulse w-40" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-64 mt-2" />
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <tbody>
                  {[...Array(5)].map((_, i) => (
                    <TableRowSkeleton key={i} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-lg font-medium text-red-800 mb-2">Error loading review queue</h3>
              <p className="text-red-600 mb-4">
                {(error as Error).message || 'Failed to load applicant data'}
              </p>
              <button
                onClick={() => refetch()}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const applicants = applicantsData?.data || [];
  const meta = applicantsData?.meta;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Review Queue</h1>
          <p className="text-gray-600 mt-1">
            Applicants pending review ({meta?.total || 0})
          </p>
        </div>

        {applicants.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No pending applicants</h3>
            <p className="text-gray-500">
              All applicants have been reviewed
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Applicant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Track
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Country
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Applied
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Quick Actions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {applicants.map((applicant) => {
                    const initials = applicant.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                    return (
                      <tr key={applicant.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center flex-shrink-0 text-white font-semibold text-sm">
                              {initials}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{applicant.fullName}</p>
                              <p className="text-sm text-gray-500">{applicant.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 text-gray-900 text-sm font-medium capitalize">
                            {applicant.track.replace('-', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-900 font-medium">{applicant.country}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-sm text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(applicant.applicationDate).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleQuickAction(applicant.id, 'accepted')}
                              disabled={updateStatusMutation.isPending}
                              className="p-2 rounded-lg bg-green-100 text-green-600 hover:bg-green-200 hover:shadow-md hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                              title="Accept"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleQuickAction(applicant.id, 'shortlisted')}
                              disabled={updateStatusMutation.isPending}
                              className="p-2 rounded-lg bg-purple-100 text-purple-600 hover:bg-purple-200 hover:shadow-md hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                              title="Shortlist"
                            >
                              <Star className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleQuickAction(applicant.id, 'rejected')}
                              disabled={updateStatusMutation.isPending}
                              className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 hover:shadow-md hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                              title="Reject"
                            >
                              <XIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleViewDetails(applicant.id)}
                            className="text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
                <p className="text-sm text-gray-600">
                  Showing {((meta.page - 1) * meta.limit) + 1} to {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} applicants
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(meta.page - 1)}
                    disabled={meta.page === 1}
                    className="p-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-sm font-medium text-gray-700">
                    Page {meta.page} of {meta.totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(meta.page + 1)}
                    disabled={meta.page === meta.totalPages}
                    className="p-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        <ApplicantDrawer
          applicantId={selectedApplicantId || ''}
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
        />
      </div>
    </DashboardLayout>
  );
}
