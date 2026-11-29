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
  SYSTEM: "System",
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
  return log.actor_name?.trim() || log.actor_email || "System";
}

const DETAIL_LABELS: Record<string, string> = {
  fund_name: "Fund",
  fund_id: "Fund ID",
  member_name: "Member",
  member_id: "Member ID",
  contributor_name: "Contributor",
  payment_reference: "Payment reference",
  account_name: "Account",
};

function detailEntries(log: AuditLogEntry): Array<[string, string]> {
  const details = log.action_details;
  if (!details) return [];
  const hidden = new Set(["method", "path", "status_code"]);
  // Prefer human-readable names when present.
  if (details.fund_name) hidden.add("fund_id");
  if (details.member_name) hidden.add("member_id");
  if (details.member_name && details.contributor_name === details.member_name) {
    hidden.add("contributor_name");
  }

  return Object.entries(details)
    .filter(([key, value]) => !hidden.has(key) && value != null && value !== "")
    .map(([key, value]) => {
      const label = DETAIL_LABELS[key] || key.replace(/_/g, " ");
      const text = typeof value === "number" && key === "amount" ? `GHS ${value}` : String(value);
      return [label, text] as [string, string];
    });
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
              const details = detailEntries(log);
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
                      {log.actor_email && log.actor_name ? (
                        <p className="text-xs text-muted-foreground">{log.actor_email}</p>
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
                          {details.map(([label, value]) => (
                            <div key={label}>
                              <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
                              <dd className="text-sm break-all">{value}</dd>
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
