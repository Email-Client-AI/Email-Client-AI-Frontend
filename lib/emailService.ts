/**
 * Email Service
 * 
 * Handles all email-related API calls:
 * - Fetch mailboxes
 * - Fetch emails by mailbox
 * - Fetch email details
 */

import { apiClient } from './apiClient';
import type { MailboxListResponse, EmailListResponse, EmailDetailResponse } from './types';

export const emailService = {
  /**
   * Get all mailboxes for the authenticated user
   */
  async getMailboxes(): Promise<MailboxListResponse> {
    const response = await apiClient.get<MailboxListResponse>('/api/mailboxes');
    return response.data;
  },

  /**
   * Get emails by mailbox ID with pagination
   */
  async getEmailsByMailbox(
    mailboxId: string,
    page: number = 0,
    size: number = 20
  ): Promise<EmailListResponse> {
    const response = await apiClient.get<EmailListResponse>(
      `/api/mailboxes/${mailboxId}/emails`,
      {
        params: { page, size },
      }
    );
    return response.data;
  },

  /**
   * Get email detail by ID
   */
  async getEmailDetail(emailId: string): Promise<EmailDetailResponse> {
    const response = await apiClient.get<EmailDetailResponse>(`/api/emails/${emailId}`);
    return response.data;
  },
};
