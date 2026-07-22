'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Applicant, Status } from '@/lib/types';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, Briefcase, Globe, Loader2, AlertCircle, Save, Clock, CheckCircle, XCircle, Star, ExternalLink } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect } from 'react';

export default function ApplicantDetailPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const applicantId = params.id as string;

  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<Status>('pending');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  const {
    data: applicant,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['applicant', applicantId],
    queryFn: () => api.applicants.get(applicantId),
    enabled: isAuthenticated && !!applicantId,
  });

  useEffect(() => {
    if (applicant) {
      setNotes(applicant.notes || '');
      setStatus(applicant.status);
    }
  }, [applicant]);

  const updateStatusMutation = useMutation({
    mutationFn: (newStatus: Status) => api.applicants.updateStatus(applicantId, newStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicant', applicantId] });
      queryClient.invalidateQueries({ queryKey: ['applicants'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2000);
    },
    onError: () => {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 2000);
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: (newNotes: string | null) => api.applicants.updateNotes(applicantId, newNotes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicant', applicantId] });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2000);
    },
    onError: () => {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 2000);
    },
  });

  const handleStatusChange = (newStatus: Status) => {
    setStatus(newStatus);
    setSaveStatus('saving');
    updateStatusMutation.mutate(newStatus);
  };

  const handleNotesSave = () => {
    setSaveStatus('saving');
    updateNotesMutation.mutate(notes || null);
  };

  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'shortlisted':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'accepted':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (status: Status) => {
    switch (status) {
      case 'pending':
        return Clock;
      case 'shortlisted':
        return Star;
      case 'accepted':
        return CheckCircle;
      case 'rejected':
        return XCircle;
      default:
        return Clock;
    }
  };

  useEffect(() => {
    if (error && (error as any).statusCode === 401) {
      router.push('/login');
    }
  }, [error, router]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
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
              <h3 className="text-lg font-medium text-red-800 mb-2">Error loading applicant</h3>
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

  if (!applicant) {
    return (
      <DashboardLayout>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Applicant not found</h3>
          <button
            onClick={() => router.push('/applicants')}
            className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            Back to Applicants
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/applicants')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{applicant.fullName}</h1>
            <p className="text-gray-600 mt-1">{applicant.email}</p>
          </div>
        </div>

        {/* Status Update */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Application Status</h2>
          <div className="flex flex-wrap gap-3">
            {(['pending', 'shortlisted', 'accepted', 'rejected'] as Status[]).map((statusOption) => {
              const StatusIcon = getStatusIcon(statusOption);
              return (
                <button
                  key={statusOption}
                  onClick={() => handleStatusChange(statusOption)}
                  disabled={saveStatus === 'saving'}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                    status === statusOption
                      ? getStatusColor(statusOption)
                      : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <StatusIcon className="w-4 h-4" />
                  <span className="font-medium capitalize">{statusOption}</span>
                </button>
              );
            })}
          </div>
          {saveStatus === 'success' && (
            <p className="text-sm text-green-600 mt-3">Status updated successfully</p>
          )}
          {saveStatus === 'error' && (
            <p className="text-sm text-red-600 mt-3">Failed to update status</p>
          )}
        </div>

        {/* Applicant Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="text-gray-900">{applicant.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="text-gray-900">{applicant.phoneNumber}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Country</p>
                  <p className="text-gray-900">{applicant.country}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Applied On</p>
                  <p className="text-gray-900">
                    {new Date(applicant.applicationDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Application Details */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Application Details</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Briefcase className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Track</p>
                  <p className="text-gray-900 capitalize">{applicant.track.replace('-', ' ')}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-2">Experience Level</p>
                <span className="inline-block px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm capitalize">
                  {applicant.experienceLevel}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-2">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {applicant.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Links */}
          {(applicant.portfolioUrl || applicant.githubUrl || applicant.linkedInUrl) && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Links</h2>
              <div className="flex flex-wrap gap-4">
                {applicant.portfolioUrl && (
                  <a
                    href={applicant.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <Globe className="w-4 h-4" />
                    <span className="text-sm font-medium">Portfolio</span>
                  </a>
                )}
                {applicant.githubUrl && (
                  <a
                    href={applicant.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="text-sm font-medium">GitHub</span>
                  </a>
                )}
                {applicant.linkedInUrl && (
                  <a
                    href={applicant.linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="text-sm font-medium">LinkedIn</span>
                  </a>
                )}
              </div>
            </div>
          )}

        {/* Motivation */}
          {applicant.motivation && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Motivation</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{applicant.motivation}</p>
            </div>
          )}

        {/* Internal Notes */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Internal Notes</h2>
            <button
              onClick={handleNotesSave}
              disabled={saveStatus === 'saving'}
              className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saveStatus === 'saving' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Notes
            </button>
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add internal notes about this applicant..."
            rows={6}
            maxLength={1000}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none resize-none"
          />
          <p className="text-sm text-gray-500 mt-2">
            {notes.length}/1000 characters
          </p>
          {saveStatus === 'success' && (
            <p className="text-sm text-green-600 mt-2">Notes saved successfully</p>
          )}
          {saveStatus === 'error' && (
            <p className="text-sm text-red-600 mt-2">Failed to save notes</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
