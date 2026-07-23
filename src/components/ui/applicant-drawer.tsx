'use client';

import { useState, useEffect } from 'react';
import { X, Mail, MapPin, Briefcase, GraduationCap, ExternalLink, Check, X as XIcon, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { Applicant } from '@/lib/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface ApplicantDrawerProps {
  applicantId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ApplicantDrawer({ applicantId, isOpen, onClose }: ApplicantDrawerProps) {
  const [applicant, setApplicant] = useState<Applicant | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isOpen && applicantId) {
      setIsLoading(true);
      api.applicants.get(applicantId)
        .then((data) => {
          setApplicant(data);
          setNotes(data.notes || '');
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, applicantId]);

  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    try {
      await api.applicants.updateNotes(applicantId, notes || null);
      queryClient.invalidateQueries({ queryKey: ['applicants'] });
    } catch (err) {
      console.error('Failed to save notes:', err);
    } finally {
      setIsSavingNotes(false);
    }
  };

  const updateStatusMutation = useMutation({
    mutationFn: (status: string) => api.applicants.updateStatus(applicantId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicants'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      onClose();
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      
      {/* Drawer */}
      <div className="relative ml-auto h-full w-full max-w-2xl bg-white shadow-xl overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Applicant Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded animate-pulse w-1/3" />
              <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2" />
              <div className="h-4 bg-gray-200 rounded animate-pulse w-1/4" />
            </div>
          ) : applicant ? (
            <>
              {/* Name & Email */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{applicant.fullName}</h3>
                  <div className="flex items-center gap-2 mt-2 text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span>{applicant.email}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{applicant.country}</span>
                  </div>
                </div>
              </div>

              {/* Track & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-600 mb-1">
                    <Briefcase className="w-4 h-4" />
                    <span className="text-sm font-medium">Track</span>
                  </div>
                  <p className="text-lg font-semibold text-gray-900 capitalize">
                    {applicant.track.replace('-', ' ')}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-600 mb-1">
                    <GraduationCap className="w-4 h-4" />
                    <span className="text-sm font-medium">Experience</span>
                  </div>
                  <p className="text-lg font-semibold text-gray-900 capitalize">
                    {applicant.experienceLevel}
                  </p>
                </div>
              </div>

              {/* Skills */}
              {applicant.skills && applicant.skills.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {applicant.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1.5 bg-orange-50 text-orange-700 rounded-full text-sm font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Links */}
              <div className="space-y-3">
                {applicant.portfolioUrl && (
                  <a
                    href={applicant.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Portfolio
                  </a>
                )}
                {applicant.githubUrl && (
                  <a
                    href={applicant.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium"
                  >
                    <ExternalLink className="w-4 h-4" />
                    GitHub
                  </a>
                )}
                {applicant.linkedInUrl && (
                  <a
                    href={applicant.linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium"
                  >
                    <ExternalLink className="w-4 h-4" />
                    LinkedIn
                  </a>
                )}
              </div>

              {/* Motivation */}
              {applicant.motivation && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Motivation</h4>
                  <p className="text-gray-600 bg-gray-50 rounded-lg p-4">{applicant.motivation}</p>
                </div>
              )}

              {/* Notes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-gray-700">Notes</h4>
                  <button
                    onClick={handleSaveNotes}
                    disabled={isSavingNotes || notes === (applicant.notes || '')}
                    className="px-3 py-1 bg-orange-600 text-white text-xs font-medium rounded-md hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isSavingNotes ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={1000}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none resize-none"
                  rows={4}
                  placeholder="Add notes about this applicant..."
                />
                <p className="text-xs text-gray-400 text-right mt-1">{notes.length}/1000</p>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => updateStatusMutation.mutate('accepted')}
                  disabled={updateStatusMutation.isPending}
                  className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  <Check className="w-4 h-4" />
                  Accept
                </button>
                <button
                  onClick={() => updateStatusMutation.mutate('shortlisted')}
                  disabled={updateStatusMutation.isPending}
                  className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  <Star className="w-4 h-4" />
                  Shortlist
                </button>
                <button
                  onClick={() => updateStatusMutation.mutate('rejected')}
                  disabled={updateStatusMutation.isPending}
                  className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  <XIcon className="w-4 h-4" />
                  Reject
                </button>
              </div>
            </>
          ) : (
            <p className="text-gray-500">Failed to load applicant details</p>
          )}
        </div>
      </div>
    </div>
  );
}
