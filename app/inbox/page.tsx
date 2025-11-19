/**
 * Inbox Page - 3 Column Email Dashboard
 * 
 * Layout:
 * - Left: Mailbox list (folders)
 * - Center: Email list
 * - Right: Email detail
 */

'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import MailboxList from '@/components/MailboxList';
import EmailList from '@/components/EmailList';
import EmailDetail from '@/components/EmailDetail';
import Header from '@/components/Header';
import { emailService } from '@/lib/emailService';
import type { Mailbox, Email } from '@/lib/types';

function InboxPage() {
  const [mailboxes, setMailboxes] = useState<Mailbox[]>([]);
  const [selectedMailbox, setSelectedMailbox] = useState<Mailbox | null>(null);
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [isLoadingMailboxes, setIsLoadingMailboxes] = useState(true);
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Fetch mailboxes on mount
  useEffect(() => {
    fetchMailboxes();
  }, []);

  // Fetch emails when mailbox changes
  useEffect(() => {
    if (selectedMailbox) {
      fetchEmails(selectedMailbox.id, 0);
    }
  }, [selectedMailbox]);

  const fetchMailboxes = async () => {
    try {
      setIsLoadingMailboxes(true);
      setError(null);
      const response = await emailService.getMailboxes();
      setMailboxes(response.data);

      // Auto-select first mailbox (Inbox)
      if (response.data.length > 0) {
        setSelectedMailbox(response.data[0]);
      }
    } catch (err) {
      console.error('Error fetching mailboxes:', err);
      const errorMsg = err instanceof Error ? err.message : 'Failed to load mailboxes';
      setError(errorMsg);
    } finally {
      setIsLoadingMailboxes(false);
    }
  };

  const fetchEmails = async (mailboxId: string, page: number = 0) => {
    try {
      setIsLoadingEmails(true);
      setError(null);
      const response = await emailService.getEmailsByMailbox(mailboxId, page, 20);
      setEmails(response.data.content);
      setCurrentPage(response.data.page.currentPage);
      setTotalPages(response.data.page.totalPages);

      // Clear selected email when switching mailboxes
      if (page === 0) {
        setSelectedEmail(null);
      }
    } catch (err) {
      console.error('Error fetching emails:', err);
      const errorMsg = err instanceof Error ? err.message : 'Failed to load emails';
      setError(errorMsg);
    } finally {
      setIsLoadingEmails(false);
    }
  };

  const handleMailboxSelect = (mailbox: Mailbox) => {
    setSelectedMailbox(mailbox);
    setCurrentPage(0);
  };

  const handleEmailSelect = async (email: Email) => {
    try {
      // Fetch full email detail with body
      const response = await emailService.getEmailDetail(email.id);
      setSelectedEmail(response.data);
    } catch (err) {
      console.error('Error fetching email detail:', err);
      // Fallback to basic email info if detail fetch fails
      setSelectedEmail(email);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (selectedMailbox) {
      fetchEmails(selectedMailbox.id, newPage);
    }
  };

  const handleRefresh = () => {
    if (selectedMailbox) {
      fetchEmails(selectedMailbox.id, currentPage);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-gray-100">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Column 1: Mailbox List (Left, ~20%) */}
        <aside className="w-64 border-r border-gray-200 bg-white">
          <MailboxList
            mailboxes={mailboxes}
            selectedMailbox={selectedMailbox}
            onSelectMailbox={handleMailboxSelect}
            isLoading={isLoadingMailboxes}
          />
        </aside>

        {/* Column 2: Email List (Center, ~40%) */}
        <div className="flex w-2/5 flex-col border-r border-gray-200 bg-white">
          <EmailList
            emails={emails}
            selectedEmail={selectedEmail}
            onSelectEmail={handleEmailSelect}
            isLoading={isLoadingEmails}
            onRefresh={handleRefresh}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            mailboxName={selectedMailbox?.name}
          />
        </div>

        {/* Column 3: Email Detail (Right, ~40%) */}
        <main className="flex-1 bg-white">
          <EmailDetail
            email={selectedEmail}
            onRefresh={handleRefresh}
          />
        </main>
      </div>

      {/* Error Toast */}
      {error && (
        <div className="fixed bottom-4 right-4 max-w-md rounded-lg bg-red-500 p-4 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-4 text-white hover:text-gray-200"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <ProtectedRoute>
      <InboxPage />
    </ProtectedRoute>
  );
}
