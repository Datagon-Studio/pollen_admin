import { request } from "@/lib/api-client";

export type ReportDuration = "7d" | "30d" | "3m" | "6m" | "12m" | "ytd" | "all" | "custom";

export type DashboardTrendRange = "today" | "yesterday" | "week" | "month" | "ytd" | "6m" | "12m";

export interface CollectionTrend {
  range: DashboardTrendRange;
  trend: Array<{
    month: string;
    label: string;
    online: number;
    manual: number;
    total: number;
  }>;
}

export interface PlatformReport {
  duration: ReportDuration;
  startDate: string | null;
  endDate: string | null;
  recordCount: number;
  recordsLimited: boolean;
  summary: {
    collected: number;
    online: number;
    manual: number;
    contributionCount: number;
    accountCount: number;
    fundCount: number;
    expenses: number;
    net: number;
  };
  trend: Array<{
    month: string;
    label: string;
    online: number;
    manual: number;
    total: number;
  }>;
  records: AdminContributionRow[];
}

export interface PlatformDashboard {
  totalAccounts: number;
  activeAccounts: number;
  inactiveAccounts: number;
  suspendedAccounts: number;
  activeFunds: number;
  totalFunds: number;
  totalCollected: number;
  totalCollectedOnline: number;
  totalCollectedManual: number;
  collectedThisMonth: number;
  collectedThisMonthOnline: number;
  collectedThisMonthManual: number;
  totalSettlement: number;
  currentBalance: number;
  pendingKycCount: number;
  monthlyTrend: Array<{
    month: string;
    online: number;
    manual: number;
    total: number;
  }>;
}

export interface AdminAccountSummary {
  account_id: string;
  account_name: string | null;
  account_logo: string | null;
  status: string;
  kyc_status: string;
  created_at: string;
  member_count: number;
  fund_count: number;
  active_fund_count: number;
  total_collected: number;
  online_collected: number;
  manual_collected: number;
  total_disbursed: number;
  expense_count: number;
}

export interface AdminAccountDetail extends AdminAccountSummary {
  short_url: string | null;
  updated_at: string;
}

export interface AdminMemberSummary {
  member_id: string;
  account_id: string;
  account_name: string | null;
  full_name: string;
  email: string | null;
  phone: string;
  phone_verified: boolean;
  email_verified: boolean;
  membership_number: string | null;
  is_active: boolean;
  status: "active" | "suspended";
  also_in_count: number;
  contribution_count: number;
  contribution_total: number;
  created_at: string;
}

export interface AdminMemberOtherGroup {
  member_id: string;
  account_id: string;
  account_name: string | null;
  full_name: string;
}

export interface AdminContributionRow {
  contribution_id: string;
  account_id: string;
  account_name: string | null;
  fund_id: string;
  fund_name: string | null;
  member_id: string | null;
  member_name: string | null;
  amount: number;
  channel: "offline" | "online";
  payment_method: string | null;
  payment_reference: string | null;
  status: string;
  date_received: string;
  comment: string | null;
  received_by_user_id: string | null;
  created_at: string;
}

export interface AdminMemberDetail extends AdminMemberSummary {
  dob: string | null;
  other_groups: AdminMemberOtherGroup[];
  contributions: AdminContributionRow[];
}

export interface AdminFundSummary {
  fund_id: string;
  account_id: string;
  account_name: string | null;
  fund_name: string;
  fund_goal: number | null;
  amount_collected: number;
  is_public: boolean;
  is_active: boolean;
  settlement_status: string | null;
  created_at: string;
}

export interface AdminFundDetail extends AdminFundSummary {
  description: string | null;
  default_amount: number | null;
  updated_at: string;
  contributions: AdminContributionRow[];
}

export interface AdminContributionDetail extends AdminContributionRow {
  updated_at: string;
}

export type PaymentStatus =
  | "pending"
  | "successful"
  | "failed"
  | "abandoned"
  | "needs_review";

export interface AdminPaymentRow {
  payment_id: string;
  reference: string;
  account_id: string;
  account_name: string | null;
  fund_id: string;
  fund_name: string | null;
  member_id: string | null;
  contribution_id: string | null;
  user_email: string;
  contributor_name: string;
  phone: string | null;
  contribution_amount: number;
  fee_amount: number;
  charged_amount: number;
  currency: string;
  status: PaymentStatus;
  paystack_status: string | null;
  paid_at: string | null;
  webhook_received_at: string | null;
  last_verified_at: string | null;
  verification_attempts: number;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentSummaryCounts {
  pending: number;
  successful: number;
  failed: number;
  abandoned: number;
  needs_review: number;
  total: number;
}

export interface AdminPaymentsPage {
  payments: AdminPaymentRow[];
  summary: PaymentSummaryCounts;
}

export interface AccountStaffMember {
  user_id: string;
  email: string;
  full_name: string | null;
  phone_number: string | null;
  account_role: string;
  pages?: string[];
  linked_at: string;
}

export interface AdminAccountTeam {
  managers: AccountStaffMember[];
  officers: AccountStaffMember[];
}

export interface AdminAccountKycRecord {
  kyc_id: string;
  account_id: string;
  account_type: "individual" | "business";
  official_name: string;
  business_registration_url: string | null;
  passport_photo_url: string | null;
  national_id_url: string;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminAccountKyc {
  account_kyc_status: string;
  kyc: AdminAccountKycRecord | null;
}

export interface AuditLogEntry {
  audit_id: string;
  action_type: string;
  action_category: string;
  user_id: string | null;
  account_id: string | null;
  entity_type: string | null;
  entity_id: string | null;
  action_details: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  status: string;
  error_message: string | null;
  created_at: string;
  actor_name?: string | null;
  actor_email?: string | null;
}

export type SettlementRequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "disbursed";

export interface AdminSettlementRequest {
  request_id: string;
  account_id: string;
  account_name: string;
  fund_id: string;
  fund_name: string;
  requested_by_user_id: string;
  requester_name: string | null;
  requester_email: string | null;
  amount: number;
  settlement_fee: number;
  settlement_amount: number;
  status: SettlementRequestStatus;
  request_note: string | null;
  admin_note: string | null;
  destination_type: "bank" | "mobile_money";
  destination_account_name: string;
  destination_account_number: string;
  destination_bank_name: string | null;
  destination_bank_branch: string | null;
  destination_provider: string | null;
  reviewed_by_user_id: string | null;
  reviewed_at: string | null;
  disbursed_at: string | null;
  disbursement_reference: string | null;
  created_at: string;
  updated_at: string;
}

export interface SettlementRequestHistory {
  history_id: string;
  previous_status: SettlementRequestStatus | null;
  new_status: SettlementRequestStatus;
  changed_by_user_id: string;
  changed_by_name: string | null;
  changed_by_email: string | null;
  note: string | null;
  created_at: string;
}

export interface AdminSettlementRequestDetail extends AdminSettlementRequest {
  history: SettlementRequestHistory[];
  fund_collected: number;
  fund_disbursed: number;
}

export type FundSettlementStatus = "pending" | "successful" | "canceled";

export interface AdminFundSettlement {
  settlement_id: string;
  account_id: string;
  account_name: string | null;
  fund_id: string;
  fund_name: string;
  recorded_by_user_id: string;
  amount: number;
  settlement_date: string;
  status: FundSettlementStatus;
  reference: string | null;
  notes: string | null;
  is_archived: boolean;
  created_at: string;
}

export interface FundSettlementAvailability {
  fund_id: string;
  collected: number;
  onlineCollected: number;
  offlineCollected: number;
  feeAmount: number;
  feePercent: number;
  reservedAmount: number;
  availableAmount: number;
}

function qs(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") search.set(k, v);
  }
  const s = search.toString();
  return s ? `?${s}` : "";
}

export interface AdminStaffMember {
  user_id: string;
  email: string;
  full_name: string | null;
  role: "superadmin" | "ops" | "support";
  created_at: string;
  last_sign_in_at: string | null;
}

export interface InvitedStaff extends AdminStaffMember {
  delivery: "password-link" | "sign-in-link" | "password-set";
}

export interface InviteStaffInput {
  email: string;
  fullName?: string;
  role: AdminStaffMember["role"];
  signIn: "email" | "password";
  password?: string;
  autoConfirm?: boolean;
  /** Portal origin for env-aware invite / password links. */
  portalOrigin?: string;
}

export interface AccountFeeOverride {
  account_id: string;
  account_name: string | null;
  rate: number;
  percent: number;
}

export interface PlatformFeesSnapshot {
  globalRate: number;
  globalPercent: number;
  overrides: AccountFeeOverride[];
}

export interface AccountFeeUpdateResult {
  account_id: string;
  overrideRate: number | null;
  overridePercent: number | null;
  effectiveRate: number;
  effectivePercent: number;
  source: "account" | "global" | "default";
}

export const adminApi = {
  async getFees(): Promise<PlatformFeesSnapshot> {
    const response = await request<PlatformFeesSnapshot>("/admin/fees", { method: "GET" });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load transaction fees");
    }
    return response.data;
  },

  async setGlobalFee(percent: number): Promise<{ rate: number; percent: number }> {
    const response = await request<{ rate: number; percent: number }>("/admin/fees/global", {
      method: "PUT",
      body: JSON.stringify({ percent }),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to save global fee");
    }
    return response.data;
  },

  async setAccountFee(
    accountId: string,
    input: { percent: number } | { clear: true },
  ): Promise<AccountFeeUpdateResult> {
    const response = await request<AccountFeeUpdateResult>(`/admin/fees/accounts/${accountId}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to save account fee");
    }
    return response.data;
  },

  async listSettlementRequests(params?: {
    status?: SettlementRequestStatus;
    accountId?: string;
    fundId?: string;
  }): Promise<AdminSettlementRequest[]> {
    const response = await request<AdminSettlementRequest[]>(
      `/admin/settlement-requests${qs({
        status: params?.status,
        accountId: params?.accountId,
        fundId: params?.fundId,
      })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load settlement requests");
    }
    return response.data;
  },

  async getSettlementRequest(
    requestId: string
  ): Promise<AdminSettlementRequestDetail> {
    const response = await request<AdminSettlementRequestDetail>(
      `/admin/settlement-requests/${requestId}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load settlement request");
    }
    return response.data;
  },

  async listFundSettlements(params?: {
    status?: FundSettlementStatus;
    accountId?: string;
    fundId?: string;
    includeArchived?: boolean;
  }): Promise<AdminFundSettlement[]> {
    const response = await request<AdminFundSettlement[]>(
      `/admin/fund-settlements${qs({
        status: params?.status,
        accountId: params?.accountId,
        fundId: params?.fundId,
        includeArchived: params?.includeArchived ? "true" : undefined,
      })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load recorded settlements");
    }
    return response.data;
  },

  async getFundSettlementAvailability(
    accountId: string,
    fundId: string
  ): Promise<FundSettlementAvailability> {
    const response = await request<FundSettlementAvailability>(
      `/admin/fund-settlements/availability${qs({ accountId, fundId })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load settlement availability");
    }
    return response.data;
  },

  async recordFundSettlement(input: {
    account_id: string;
    fund_id: string;
    amount: number;
    settlement_date: string;
    status: "pending" | "successful";
    reference?: string;
    notes?: string;
  }): Promise<AdminFundSettlement> {
    const response = await request<AdminFundSettlement>("/admin/fund-settlements", {
      method: "POST",
      body: JSON.stringify(input),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to record settlement");
    }
    return response.data;
  },

  async updateFundSettlementStatus(
    settlementId: string,
    input: {
      status: "successful" | "canceled";
      reference?: string;
      notes?: string;
    }
  ): Promise<AdminFundSettlement> {
    const response = await request<AdminFundSettlement>(
      `/admin/fund-settlements/${settlementId}/status`,
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to update settlement");
    }
    return response.data;
  },

  async archiveFundSettlement(settlementId: string): Promise<AdminFundSettlement> {
    const response = await request<AdminFundSettlement>(
      `/admin/fund-settlements/${settlementId}/archive`,
      { method: "POST", body: JSON.stringify({}) }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to archive settlement");
    }
    return response.data;
  },

  async updateSettlementRequestStatus(
    requestId: string,
    input: {
      status: Exclude<SettlementRequestStatus, "pending">;
      note?: string;
      disbursement_reference?: string;
    }
  ): Promise<AdminSettlementRequest> {
    const response = await request<AdminSettlementRequest>(
      `/admin/settlement-requests/${requestId}/status`,
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to update settlement request");
    }
    return response.data;
  },

  async getCollectionTrend(range: DashboardTrendRange): Promise<CollectionTrend> {
    const response = await request<CollectionTrend>(
      `/admin/dashboard/trend${qs({ range })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load collection trend");
    }
    return response.data;
  },

  async getDashboard(): Promise<PlatformDashboard> {
    const response = await request<PlatformDashboard>("/admin/dashboard", {
      method: "GET",
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load dashboard");
    }
    return response.data;
  },

  async getReport(params: {
    duration: ReportDuration;
    dateFrom?: string;
    dateTo?: string;
    month?: number;
    years?: number[];
    accountId?: string;
    channel?: "offline" | "online";
    status?: string;
  }): Promise<PlatformReport> {
    const response = await request<PlatformReport>(
      `/admin/reports${qs({
        duration: params.duration,
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
        month: params.month ? String(params.month) : undefined,
        years: params.years?.length ? params.years.join(",") : undefined,
        accountId: params.accountId,
        channel: params.channel,
        status: params.status,
      })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load report");
    }
    return response.data;
  },

  async listAccounts(): Promise<AdminAccountSummary[]> {
    const response = await request<AdminAccountSummary[]>("/admin/accounts", {
      method: "GET",
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load accounts");
    }
    return response.data;
  },

  async getAccount(accountId: string): Promise<AdminAccountDetail> {
    const response = await request<AdminAccountDetail>(
      `/admin/accounts/${accountId}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load account");
    }
    return response.data;
  },

  async deactivateAccount(accountId: string, reason: string): Promise<void> {
    const response = await request(`/admin/accounts/${accountId}/deactivate`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
    if (!response.success) {
      throw new Error(response.error || "Failed to deactivate account");
    }
  },

  async reactivateAccount(accountId: string, reason: string): Promise<void> {
    const response = await request(`/admin/accounts/${accountId}/reactivate`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
    if (!response.success) {
      throw new Error(response.error || "Failed to reactivate account");
    }
  },

  async suspendAccount(accountId: string, reason: string): Promise<void> {
    const response = await request(`/admin/accounts/${accountId}/suspend`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
    if (!response.success) {
      throw new Error(response.error || "Failed to suspend account");
    }
  },

  async unsuspendAccount(accountId: string, reason: string): Promise<void> {
    const response = await request(`/admin/accounts/${accountId}/unsuspend`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
    if (!response.success) {
      throw new Error(response.error || "Failed to lift the suspension");
    }
  },

  async suspendMember(memberId: string, reason: string): Promise<void> {
    const response = await request(`/admin/members/${memberId}/suspend`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
    if (!response.success) {
      throw new Error(response.error || "Failed to suspend membership");
    }
  },

  async unsuspendMember(memberId: string, reason: string): Promise<void> {
    const response = await request(`/admin/members/${memberId}/unsuspend`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
    if (!response.success) {
      throw new Error(response.error || "Failed to lift the suspension");
    }
  },

  async listMembers(params?: {
    accountId?: string;
    verified?: boolean;
    search?: string;
  }): Promise<AdminMemberSummary[]> {
    const response = await request<AdminMemberSummary[]>(
      `/admin/members${qs({
        accountId: params?.accountId,
        search: params?.search,
        verified:
          params?.verified === true
            ? "true"
            : params?.verified === false
              ? "false"
              : undefined,
      })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load members");
    }
    return response.data;
  },

  async getMember(
    memberId: string,
    scope: "account" | "all" = "account"
  ): Promise<AdminMemberDetail> {
    const response = await request<AdminMemberDetail>(
      `/admin/members/${memberId}${qs({ scope: scope === "all" ? "all" : undefined })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load member");
    }
    return response.data;
  },

  async listFunds(params?: {
    accountId?: string;
    isActive?: boolean;
    isPublic?: boolean;
    search?: string;
  }): Promise<AdminFundSummary[]> {
    const response = await request<AdminFundSummary[]>(
      `/admin/funds${qs({
        accountId: params?.accountId,
        search: params?.search,
        isActive:
          params?.isActive === true
            ? "true"
            : params?.isActive === false
              ? "false"
              : undefined,
        isPublic:
          params?.isPublic === true
            ? "true"
            : params?.isPublic === false
              ? "false"
              : undefined,
      })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load funds");
    }
    return response.data;
  },

  async getFund(fundId: string): Promise<AdminFundDetail> {
    const response = await request<AdminFundDetail>(`/admin/funds/${fundId}`, {
      method: "GET",
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load fund");
    }
    return response.data;
  },

  async listContributions(params?: {
    accountId?: string;
    fundId?: string;
    channel?: "offline" | "online";
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
  }): Promise<AdminContributionRow[]> {
    const response = await request<AdminContributionRow[]>(
      `/admin/contributions${qs({
        accountId: params?.accountId,
        fundId: params?.fundId,
        channel: params?.channel,
        status: params?.status,
        dateFrom: params?.dateFrom,
        dateTo: params?.dateTo,
        search: params?.search,
      })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load contributions");
    }
    return response.data;
  },

  async getContribution(contributionId: string): Promise<AdminContributionDetail> {
    const response = await request<AdminContributionDetail>(
      `/admin/contributions/${contributionId}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load contribution");
    }
    return response.data;
  },

  async listPayments(params?: {
    status?: PaymentStatus;
    accountId?: string;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
  }): Promise<AdminPaymentsPage> {
    const response = await request<AdminPaymentsPage>(
      `/admin/payments${qs({
        status: params?.status,
        accountId: params?.accountId,
        dateFrom: params?.dateFrom,
        dateTo: params?.dateTo,
        search: params?.search,
      })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load payments");
    }
    return response.data;
  },

  async getPayment(paymentId: string): Promise<AdminPaymentRow> {
    const response = await request<AdminPaymentRow>(`/admin/payments/${paymentId}`, {
      method: "GET",
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load payment");
    }
    return response.data;
  },

  async verifyPayment(paymentId: string): Promise<AdminPaymentRow> {
    const response = await request<AdminPaymentRow>(`/admin/payments/${paymentId}/verify`, {
      method: "POST",
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to verify payment");
    }
    return response.data;
  },

  async addClientPerson(
    accountId: string,
    input: {
      fullName: string;
      email: string;
      role: "admin" | "officer" | "collector";
      pages: string[];
    }
  ): Promise<void> {
    const response = await request(`/admin/accounts/${accountId}/team`, {
      method: "POST",
      body: JSON.stringify({ ...input, origin: window.location.origin }),
    });
    if (!response.success) {
      throw new Error(response.error || "Failed to add this person");
    }
  },

  async getAccountTeam(accountId: string): Promise<AdminAccountTeam> {
    const response = await request<AdminAccountTeam>(
      `/admin/accounts/${accountId}/team`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load account team");
    }
    return response.data;
  },

  async getAccountKyc(accountId: string): Promise<AdminAccountKyc> {
    const response = await request<AdminAccountKyc>(
      `/admin/accounts/${accountId}/kyc`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load account KYC");
    }
    return response.data;
  },

  async listAuditLogs(params?: {
    accountId?: string;
    category?: string;
    limit?: number;
  }): Promise<AuditLogEntry[]> {
    const response = await request<AuditLogEntry[]>(
      `/admin/audit-logs${qs({
        accountId: params?.accountId,
        category: params?.category,
        limit: params?.limit?.toString(),
      })}`,
      { method: "GET" }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load audit logs");
    }
    return response.data;
  },

  async listStaff(): Promise<AdminStaffMember[]> {
    const response = await request<AdminStaffMember[]>("/admin/staff", { method: "GET" });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load staff");
    }
    return response.data;
  },

  async inviteStaff(input: InviteStaffInput): Promise<InvitedStaff> {
    const response = await request<InvitedStaff>("/admin/staff/invite", {
      method: "POST",
      body: JSON.stringify({
        ...input,
        portalOrigin: input.portalOrigin || window.location.origin,
      }),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to invite staff");
    }
    return response.data;
  },

  async changeStaffRole(userId: string, role: AdminStaffMember["role"]): Promise<void> {
    const response = await request(`/admin/staff/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    if (!response.success) {
      throw new Error(response.error || "Failed to change role");
    }
  },

  async getFees(): Promise<PlatformFeesSnapshot> {
    const response = await request<PlatformFeesSnapshot>("/admin/fees", { method: "GET" });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load transaction fees");
    }
    return response.data;
  },

  async setGlobalFee(percent: number): Promise<{ rate: number; percent: number }> {
    const response = await request<{ rate: number; percent: number }>("/admin/fees/global", {
      method: "PUT",
      body: JSON.stringify({ percent }),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to save global fee");
    }
    return response.data;
  },

  async setAccountFee(
    accountId: string,
    input: { percent: number } | { clear: true }
  ): Promise<AccountFeeUpdateResult> {
    const response = await request<AccountFeeUpdateResult>(`/admin/fees/accounts/${accountId}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to save account fee");
    }
    return response.data;
  },

  async getSettlementFees(): Promise<PlatformFeesSnapshot> {
    const response = await request<PlatformFeesSnapshot>("/admin/settlement-fees", { method: "GET" });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to load settlement fees");
    }
    return response.data;
  },

  async setGlobalSettlementFee(percent: number): Promise<{ rate: number; percent: number }> {
    const response = await request<{ rate: number; percent: number }>("/admin/settlement-fees/global", {
      method: "PUT",
      body: JSON.stringify({ percent }),
    });
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to save global settlement fee");
    }
    return response.data;
  },

  async setAccountSettlementFee(
    accountId: string,
    input: { percent: number } | { clear: true }
  ): Promise<AccountFeeUpdateResult> {
    const response = await request<AccountFeeUpdateResult>(
      `/admin/settlement-fees/accounts/${accountId}`,
      { method: "PUT", body: JSON.stringify(input) }
    );
    if (!response.success || !response.data) {
      throw new Error(response.error || "Failed to save account settlement fee");
    }
    return response.data;
  },

  async revokeStaff(userId: string): Promise<void> {
    const response = await request(`/admin/staff/${userId}/revoke`, { method: "POST" });
    if (!response.success) {
      throw new Error(response.error || "Failed to revoke access");
    }
  },
};
