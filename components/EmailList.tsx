/**
 * Email List Component (Column 2)
 * 
 * Features:
 * - Display paginated list of emails
 * - Show sender, subject, preview, timestamp
 * - Star indicator and read status
 * - Action buttons: Compose, Refresh, Select All, Delete, Mark Read/Unread
 * - Keyboard navigation (Arrow keys)
 */

'use client';

import { useEffect } from 'react';
import type { Email } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

interface EmailListProps {
  emails: Email[];
  selectedEmail: Email | null;
  onSelectEmail: (email: Email) => void;
  isLoading: boolean;
  onRefresh: () => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  mailboxName?: string;
}

export default function EmailList({
  emails,
  selectedEmail,
  onSelectEmail,
  isLoading,
  onRefresh,
  currentPage,
  totalPages,
  onPageChange,
  mailboxName,
}: EmailListProps) {

  // Format timestamp
  const formatTime = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return timestamp;
    }
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!emails.length) return;

      const currentIndex = selectedEmail
        ? emails.findIndex((email) => email.id === selectedEmail.id)
        : -1;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIndex = Math.min(currentIndex + 1, emails.length - 1);
        onSelectEmail(emails[nextIndex]);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIndex = Math.max(currentIndex - 1, 0);
        onSelectEmail(emails[prevIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [emails, selectedEmail, onSelectEmail]);

  return (
    <div className="flex h-full flex-col">
      {/* Header with Actions */}
      <div className="border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {mailboxName || 'Emails'}
          </h2>

          <div className="flex items-center space-x-2">
            <button
              onClick={onRefresh}
              className="rounded-md p-2 hover:bg-gray-100"
              title="Refresh"
            >
              🔄
            </button>
            <button
              className="rounded-md p-2 hover:bg-gray-100"
              title="Compose"
            >
              ✏️
            </button>
          </div>
        </div>
      </div>

      {/* Email List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-blue-600 border-r-transparent"></div>
              <p className="mt-2 text-sm text-gray-600">Loading emails...</p>
            </div>
          </div>
        ) : emails.length === 0 ? (
          <div className="flex h-full items-center justify-center p-4">
            <p className="text-sm text-gray-500">No emails in this folder</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {emails.map((email) => {
              const isSelected = selectedEmail?.id === email.id;

              return (
                <button
                  key={email.id}
                  onClick={() => onSelectEmail(email)}
                  className={`flex w-full items-start p-4 text-left transition-colors hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''
                    } ${!email.isRead ? 'bg-blue-50/30 font-medium' : ''}`}
                >
                  {/* Star */}
                  <div className="mr-3 mt-1">
                    <span className="text-lg">
                      {email.isStarred ? '⭐' : '☆'}
                    </span>
                  </div>

                  {/* Email Info */}
                  <div className="flex-1 min-w-0">
                    {/* From */}
                    <div className="flex items-center justify-between">
                      <p
                        className={`text-sm truncate ${!email.isRead
                          ? 'font-semibold text-gray-900'
                          : 'text-gray-900'
                          }`}
                      >
                        {email.fromAddress}
                      </p>
                      <span className="ml-2 text-xs text-gray-500 whitespace-nowrap">
                        {formatTime(email.timestamp)}
                      </span>
                    </div>

                    {/* Subject */}
                    <p
                      className={`mt-1 text-sm truncate ${!email.isRead
                        ? 'font-semibold text-gray-900'
                        : 'text-gray-700'
                        }`}
                    >
                      {email.subject}
                    </p>

                    {/* Preview */}
                    <p className="mt-1 text-sm text-gray-500 truncate">
                      {email.preview}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="border-t border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => onPageChange(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0}
              className="rounded-md px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage + 1} of {totalPages}
            </span>
            <button
              onClick={() => onPageChange(Math.min(totalPages - 1, currentPage + 1))}
              disabled={currentPage === totalPages - 1}
              className="rounded-md px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
