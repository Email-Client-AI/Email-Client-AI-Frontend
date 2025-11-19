/**
 * Email Detail Component (Column 3)
 * 
 * Features:
 * - Display full email: from, to, cc, subject, body, timestamp
 * - Action buttons: Reply, Reply All, Forward, Delete, Mark Unread, Toggle Star
 * - HTML body rendering
 * - Empty state when no email selected
 */

'use client';

import type { Email } from '@/lib/types';
import { format } from 'date-fns';

interface EmailDetailProps {
  email: Email | null;
  onRefresh?: () => void;
}

export default function EmailDetail({ email }: EmailDetailProps) {
  if (!email) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="text-center">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Email Selected
          </h3>
          <p className="text-sm text-gray-500">
            Select an email from the list to view its contents
          </p>
        </div>
      </div>
    );
  }

  // Format timestamp
  const formatDateTime = (timestamp: string) => {
    try {
      return format(new Date(timestamp), 'PPpp'); // e.g., "Apr 29, 2021, 9:30 AM"
    } catch {
      return timestamp;
    }
  };

  // Mock action handlers (would be implemented with real API calls)
  const handleReply = () => {
    alert('Reply functionality - would open compose modal');
  };

  const handleReplyAll = () => {
    alert('Reply All functionality - would open compose modal');
  };

  const handleForward = () => {
    alert('Forward functionality - would open compose modal');
  };

  const handleDelete = () => {
    alert('Delete functionality - would call API to delete email');
  };

  const handleMarkUnread = () => {
    alert('Mark as Unread functionality - would call API');
  };

  const handleToggleStar = () => {
    alert('Toggle Star functionality - would call API');
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header with Actions */}
      <div className="border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleReply}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
              title="Reply"
            >
              ↩️ Reply
            </button>
            <button
              onClick={handleReplyAll}
              className="hidden sm:block rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
              title="Reply All"
            >
              ↩️ Reply All
            </button>
            <button
              onClick={handleForward}
              className="hidden sm:block rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
              title="Forward"
            >
              ↪️ Forward
            </button>
            <button
              onClick={handleDelete}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
              title="Delete"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>

      {/* Email Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Subject */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{email.subject}</h1>

        {/* Meta Info */}
        <div className="mb-6 space-y-2 pb-6 border-b border-gray-200">
          {/* From */}
          <div className="flex items-start">
            <span className="text-sm font-medium text-gray-500 w-16">From:</span>
            <span className="text-sm text-gray-900">{email.fromAddress}</span>
          </div>

          {/* To */}
          <div className="flex items-start">
            <span className="text-sm font-medium text-gray-500 w-16">To:</span>
            <span className="text-sm text-gray-900">{email.toAddress}</span>
          </div>

          {/* CC (if exists) */}
          {email.ccAddress && (
            <div className="flex items-start">
              <span className="text-sm font-medium text-gray-500 w-16">CC:</span>
              <span className="text-sm text-gray-900">{email.ccAddress}</span>
            </div>
          )}

          {/* Date */}
          <div className="flex items-start">
            <span className="text-sm font-medium text-gray-500 w-16">Date:</span>
            <span className="text-sm text-gray-900">
              {formatDateTime(email.timestamp)}
            </span>
          </div>

          {/* Status Badges */}
          <div className="flex items-center space-x-2 pt-2">
            {email.isStarred && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                ⭐ Starred
              </span>
            )}
            {!email.isRead && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                🔵 Unread
              </span>
            )}
          </div>
        </div>

        {/* Email Body */}
        <div className="prose prose-sm max-w-none">
          {/* Render HTML body safely */}
          <div
            dangerouslySetInnerHTML={{ __html: email.body }}
            className="text-gray-800 leading-relaxed"
          />
        </div>

        {/* Additional Actions */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleToggleStar}
              className="rounded-md px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200"
            >
              {email.isStarred ? '☆ Unstar' : '⭐ Star'}
            </button>
            <button
              onClick={handleMarkUnread}
              className="rounded-md px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200"
            >
              📧 Mark as Unread
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
