import { Fragment, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { formatDate } from "@/lib/format";
import { useSortedRows } from "@/lib/table-sort";
import { SortableTh } from "@/components/ui/sortable-th";
import { TablePagination } from "@/components/ui/table-pagination";
import { usePagination } from "@/hooks/usePagination";
import { StatusBadge } from "@/components/ui/status-badge";
import type { AuditLogEntry } from "@/services/admin.api";
import { EmptyState, type IllustrationName } from "@/components/ui/empty-state";

const categoryLabels: Record<string, string> = {
  AUTH: "Auth",
  MEMBER: "Member",
  CONTRIBUTION: "Contribution",
  FUND: "Fund",
  EXPENSE: "Expense",
  ACCOUNT: "Account",
  PAYMENT: "Payment",
  SYSTEM: "Platform",
};

const ACTION_LABELS: Record<string, string> = {
  LOGIN: "Login",
  LOGOUT: "Logout",
  LOGIN_FAILED: "Login failed",
  PAYMENT_INITIALIZED: "Payment started",
  PAYMENT_VERIFIED: "Payment verified",
  PAYMENT_RECORDED: "Contribution recorded",
  PAYMENT_RECORDING_FAILED: "Recording failed",
  PAYMENT_FAILED: "Payment failed",
  CONTRIBUTION_CREATED: "Contribution created",
  CONTRIBUTION_CONFIRMED: "Contribution confirmed",
  CONTRIBUTION_REJECTED: "Contribution rejected",
  CONTRIBUTION_REVERSED: "Contribution reversed",
  CONTRIBUTION_DELETED: "Contribution deleted",
  MEMBER_CREATED: "Member added",
  MEMBER_DELETED: "Member removed",
  OTP_SENT: "Login code sent",
  OTP_VERIFIED: "Login code verified",
  SETTLEMENT_REQUEST_CREATED: "Settlement request created",
  SETTLEMENT_REQUEST_STATUS: "Settlement request updated",
};

type AuditLogTableProps = {
  logs: AuditLogEntry[];
  showAccount?: boolean;
  accountNames?: ReadonlyMap<string, string | null>;
  emptyMessage?: string;
  emptyIllustration?: IllustrationName;
};

function accountName(
  accountId: string | null,
  accountNames?: ReadonlyMap<string, string | null>
): string {
  if (!accountId) return "";
  return accountNames?.get(accountId)?.trim() || "Unnamed account";
}

function actionLabel(action: string): string {
  if (ACTION_LABELS[action]) return ACTION_LABELS[action];
  return action
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function actorLabel(log: AuditLogEntry): string {
  return log.actor_name?.trim() || log.actor_email || "No signed-in user";
}

function actorSubtitle(log: AuditLogEntry): string | null {
  if (log.actor_email && log.actor_name) return log.actor_email;
  if (!log.user_id) {
    return log.actor_name?.trim()
      ? "Public request (not signed in)"
      : "Public or automated request";
  }
  return null;
}

const DETAIL_LABELS: Record<string, string> = {
  fund_name: "Fund",
  fund_id: "Fund ID",
  member_name: "Member",
  member_id: "Member ID",
  contributor_name: "Contributor",
  payment_reference: "Payment reference",
  account_name: "Account",
  account_id: "Account ID",
  phone: "Phone",
};

type DetailEntry = {
  label: string;
  value: string;
  id?: string;
};

function detailString(
  details: Record<string, unknown>,
  ...keys: string[]
): string | null {
  for (const key of keys) {
    const value = details[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function detailEntries(
  log: AuditLogEntry,
  accountNames?: ReadonlyMap<string, string | null>
): DetailEntry[] {
  const details = log.action_details;
  if (!details) return [];

  const memberId = detailString(details, "member_id", "memberId");
  const memberName = detailString(details, "member_name", "memberName", "full_name", "fullName");
  const accountId =
    detailString(details, "account_id", "accountId") || log.account_id;
  const accountName =
    detailString(details, "account_name", "accountName") ||
    (accountId ? accountNames?.get(accountId)?.trim() || null : null);
  const fundId = detailString(details, "fund_id", "fundId");
  const fundName = detailString(details, "fund_name", "fundName");

  const hidden = new Set([
    "method",
    "path",
    "status_code",
    "member_id",
    "memberId",
    "member_name",
    "memberName",
    "full_name",
    "fullName",
    "account_id",
    "accountId",
    "account_name",
    "accountName",
    "fund_id",
    "fundId",
    "fund_name",
    "fundName",
  ]);
  if (memberName && details.contributor_name === memberName) {
    hidden.add("contributor_name");
  }

  const entries: DetailEntry[] = [];
  if (memberId || memberName) {
    entries.push({
      label: "Member",
      value: memberName || "Unknown member",
      id: memberId || undefined,
    });
  }
  if (accountId || accountName) {
    entries.push({
      label: "Account",
      value: accountName || "Unnamed account",
      id: accountId || undefined,
    });
  }
  if (fundId || fundName) {
    entries.push({
      label: "Fund",
      value: fundName || "Unnamed fund",
      id: fundId || undefined,
    });
  }

  for (const [key, value] of Object.entries(details)) {
    if (hidden.has(key) || value == null || value === "") continue;
    const label = DETAIL_LABELS[key] || key.replace(/_/g, " ");
    const text =
      typeof value === "number" && key === "amount" ? `GHS ${value}` : String(value);
    entries.push({ label, value: text });
  }

  return entries;
}

export function AuditLogTable({
  logs,
  showAccount = false,
  accountNames,
  emptyMessage = "No audit events",
  emptyIllustration = "empty-mailbox",
}: AuditLogTableProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const namedLogs = useMemo(
    () =>
      logs.map((log) => ({
        ...log,
        account_label: accountName(log.account_id, accountNames),
      })),
    [logs, accountNames]
  );
  const logSort = useSortedRows(namedLogs, (log, column) => {
    switch (column) {
      case "when":
        return log.created_at;
      case "actor":
        return actorLabel(log);
      case "action":
        return actionLabel(log.action_type);
      case "category":
        return categoryLabels[log.action_category] || log.action_category;
      case "account":
        return log.account_label;
      case "ip":
        return log.ip_address || "";
      case "status":
        return log.status;
      case "target":
        return `${log.entity_type || ""} ${log.entity_id || ""}`;
      default:
        return "";
    }
  });
  const pagination = usePagination(
    logSort.sorted,
    undefined,
    namedLogs.map((log) => log.audit_id).join(",")
  );

  if (namedLogs.length === 0) {
    return (
      <EmptyState
        illustration={emptyIllustration}
        size="table"
        description={emptyMessage}
      />
    );
  }

  const colCount = showAccount ? 8 : 7;

  return (
    <div className="space-y-3">
      <div className="border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b">
            <tr>
              <SortableTh label="When" column="when" sortColumn={logSort.sortColumn} sortDirection={logSort.sortDirection} onSort={logSort.onSort} />
              <SortableTh label="Actor" column="actor" sortColumn={logSort.sortColumn} sortDirection={logSort.sortDirection} onSort={logSort.onSort} />
              <SortableTh label="Action" column="action" sortColumn={logSort.sortColumn} sortDirection={logSort.sortDirection} onSort={logSort.onSort} />
              <SortableTh label="Category" column="category" sortColumn={logSort.sortColumn} sortDirection={logSort.sortDirection} onSort={logSort.onSort} />
              {showAccount && (
                <SortableTh label="Account" column="account" sortColumn={logSort.sortColumn} sortDirection={logSort.sortDirection} onSort={logSort.onSort} />
              )}
              <SortableTh label="IP" column="ip" sortColumn={logSort.sortColumn} sortDirection={logSort.sortDirection} onSort={logSort.onSort} />
              <SortableTh label="Status" column="status" sortColumn={logSort.sortColumn} sortDirection={logSort.sortDirection} onSort={logSort.onSort} />
              <SortableTh label="Target" column="target" sortColumn={logSort.sortColumn} sortDirection={logSort.sortDirection} onSort={logSort.onSort} />
            </tr>
          </thead>
          <tbody>
            {pagination.paginatedItems.map((log) => {
              const open = openId === log.audit_id;
              const details = detailEntries(log, accountNames);
              return (
                <Fragment key={log.audit_id}>
                  <tr
                    className="border-b last:border-0 hover:bg-muted/30 align-top cursor-pointer"
                    onClick={() => setOpenId(open ? null : log.audit_id)}
                  >
                    <td className="p-3 whitespace-nowrap text-muted-foreground">
                      {formatDate(log.created_at)}
                    </td>
                    <td className="p-3">
                      <p className="font-medium">{actorLabel(log)}</p>
                      {actorSubtitle(log) ? (
                        <p className="text-xs text-muted-foreground">{actorSubtitle(log)}</p>
                      ) : null}
                    </td>
                    <td className="p-3 font-medium">{actionLabel(log.action_type)}</td>
                    <td className="p-3">
                      {categoryLabels[log.action_category] || log.action_category}
                    </td>
                    {showAccount && (
                      <td className="p-3 max-w-[16rem]">
                        {log.account_id ? (
                          <>
                            <Link
                              to={`/accounts/${log.account_id}`}
                              className="font-medium hover:underline"
                              onClick={(event) => event.stopPropagation()}
                            >
                              {log.account_label}
                            </Link>
                            <p
                              className="font-mono text-xs text-muted-foreground mt-0.5 truncate"
                              title={log.account_id}
                            >
                              {log.account_id}
                            </p>
                          </>
                        ) : (
                          <span className="text-muted-foreground">Platform</span>
                        )}
                      </td>
                    )}
                    <td className="p-3 font-mono text-xs whitespace-nowrap">
                      {log.ip_address || "—"}
                    </td>
                    <td className="p-3">
                      <StatusBadge
                        status={log.status === "success" ? "confirmed" : "failed"}
                        label={log.status}
                      />
                    </td>
                    <td className="p-3 text-sm text-muted-foreground">
                      {log.entity_type || "—"}
                      {log.entity_id ? (
                        <span className="block font-mono text-xs truncate max-w-[12rem]" title={log.entity_id}>
                          {log.entity_id}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                  {open && (
                    <tr className="border-b last:border-0 bg-muted/20">
                      <td colSpan={colCount} className="p-4">
                        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          <div>
                            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Event</dt>
                            <dd className="font-mono text-xs">{log.action_type}</dd>
                          </div>
                          <div>
                            <dt className="text-xs uppercase tracking-wide text-muted-foreground">IP address</dt>
                            <dd className="text-sm font-mono">{log.ip_address || "—"}</dd>
                          </div>
                          <div>
                            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Browser</dt>
                            <dd className="text-sm break-all">{log.user_agent || "—"}</dd>
                          </div>
                          {typeof log.action_details?.method === "string" && (
                            <div>
                              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Request</dt>
                              <dd className="font-mono text-xs">
                                {String(log.action_details.method)} {String(log.action_details.path || "")}
                              </dd>
                            </div>
                          )}
                          {details.map((detail) => (
                            <div key={`${detail.label}-${detail.id || detail.value}`}>
                              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                                {detail.label}
                              </dt>
                              <dd className="text-sm break-all">
                                {detail.value}
                                {detail.id ? (
                                  <span
                                    className="block font-mono text-xs text-muted-foreground mt-0.5"
                                    title={detail.id}
                                  >
                                    {detail.id}
                                  </span>
                                ) : null}
                              </dd>
                            </div>
                          ))}
                          {log.error_message && (
                            <div className="sm:col-span-2">
                              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Error</dt>
                              <dd className="text-sm text-destructive">{log.error_message}</dd>
                            </div>
                          )}
                        </dl>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <TablePagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        rangeStart={pagination.rangeStart}
        rangeEnd={pagination.rangeEnd}
        onPageChange={pagination.setPage}
      />
    </div>
  );
}
