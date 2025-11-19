/**
 * Mailbox List Component (Column 1)
 * 
 * Displays folders: Inbox, Starred, Sent, Drafts, Archive, Trash
 * Shows unread counts for each folder
 */

'use client';

import type { Mailbox } from '@/lib/types';

interface MailboxListProps {
  mailboxes: Mailbox[];
  selectedMailbox: Mailbox | null;
  onSelectMailbox: (mailbox: Mailbox) => void;
  isLoading: boolean;
}

// Mailbox icons mapping
const mailboxIcons: Record<string, string> = {
  Inbox: '📥',
  Starred: '⭐',
  Sent: '📤',
  Drafts: '📝',
  Archive: '🗄️',
  Trash: '🗑️',
};

export default function MailboxList({ mailboxes, selectedMailbox, onSelectMailbox, isLoading }: MailboxListProps) {

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-2 text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 px-4 py-4">
        <h2 className="text-lg font-semibold text-gray-900">Folders</h2>
      </div>

      {/* Mailbox List */}
      <div className="flex-1 overflow-y-auto">
        <nav className="space-y-1 p-2">
          {mailboxes.map((mailbox) => {
            const isSelected = selectedMailbox?.id === mailbox.id;
            const icon = mailboxIcons[mailbox.name] || '📁';

            return (
              <button
                key={mailbox.id}
                onClick={() => onSelectMailbox(mailbox)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${isSelected
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
                  }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{icon}</span>
                  <span>{mailbox.name}</span>
                </div>
                {mailbox.unreadCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${isSelected
                      ? 'bg-blue-200 text-blue-800'
                      : 'bg-gray-200 text-gray-800'
                      }`}
                  >
                    {mailbox.unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
