import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { SectionPage } from "@/components/pages/SectionPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/ui/status-badge";
import { ContributionTable } from "@/components/catalog/ContributionTable";
import { adminApi } from "@/services/admin.api";
import { useStaffRole } from "@/hooks/useStaffRole";
import { formatCurrency, formatDate } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";

export default function MemberDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { canManagePlatform } = useStaffRole();
  const [contribScope, setContribScope] = useState<"account" | "all">("account");
  const [reason, setReason] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const statusMutation = useMutation({
    mutationFn: async (action: "suspend" | "unsuspend") => {
      if (!id || !reason.trim()) throw new Error("Reason is required");
      if (action === "suspend") {
        await adminApi.suspendMember(id, reason.trim());
      } else {
        await adminApi.unsuspendMember(id, reason.trim());
      }
    },
    onSuccess: () => {
      setReason("");
      setActionError(null);
      queryClient.invalidateQueries({ queryKey: ["admin-member", id] });
      queryClient.invalidateQueries({ queryKey: ["admin-members"] });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : "Action failed");
    },
  });

  const { data: member, isLoading, error } = useQuery({
    queryKey: ["admin-member", id, contribScope],
    queryFn: () => adminApi.getMember(id!, contribScope),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <SectionPage title="Membership detail" description="Loading…">
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </SectionPage>
    );
  }

  if (error || !member) {
    return (
      <SectionPage title="Membership detail" description="Not found">
        <Button asChild variant="outline" size="sm">
          <Link to="/members">← All members</Link>
        </Button>
        <Card className="mt-4">
          <CardContent className="pt-6">
            <EmptyState
              illustration="files-missing"
              description={error instanceof Error ? error.message : "Member not found"}
            />
          </CardContent>
        </Card>
      </SectionPage>
    );
  }

  const accountContributions =
    contribScope === "account"
      ? member.contributions.filter((c) => c.account_id === member.account_id)
      : member.contributions;

  return (
    <SectionPage
      title={`${member.full_name} · ${member.account_name || "Unnamed account"}`}
      description="Membership detail — read-only for staff."
      phase="ready"
    >
      <Button asChild variant="outline" size="sm">
        <Link to="/members">← All members</Link>
      </Button>

      <div className="grid gap-4 md:grid-cols-2 mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Membership</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Row label="Phone" value={member.phone} />
            <Row label="Email" value={member.email || "—"} />
            <Row label="Membership #" value={member.membership_number || "—"} />
            <Row
              label="Verification"
              value={
                <StatusBadge status={member.is_active ? "active" : "inactive"} />
              }
            />
            <Row
              label="Access"
              value={
                <StatusBadge status={member.status === "suspended" ? "suspended" : "active"} />
              }
            />
            <Row label="Joined" value={formatDate(member.created_at)} />
            <Row
              label="Confirmed total (this account)"
              value={formatCurrency(member.contribution_total)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Parent account</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            <Link
              to={`/accounts/${member.account_id}`}
              className="font-medium hover:underline"
            >
              {member.account_name || "Unnamed account"}
            </Link>
            <p className="font-mono text-xs text-muted-foreground mt-2">
              {member.account_id}
            </p>
          </CardContent>
        </Card>
      </div>

      {canManagePlatform && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base">
              {member.status === "suspended" ? "Lift suspension" : "Suspend membership"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-w-md">
            <div className="space-y-2">
              <Label htmlFor="member-reason">Reason (required)</Label>
              <Input
                id="member-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Why is this membership changing?"
                disabled={statusMutation.isPending}
              />
            </div>
            {actionError && <p className="text-sm text-destructive">{actionError}</p>}
            <Button
              variant={member.status === "suspended" ? "default" : "destructive"}
              disabled={statusMutation.isPending}
              onClick={() => {
                if (!reason.trim()) {
                  setActionError("Enter a reason first.");
                  return;
                }
                setActionError(null);
                statusMutation.mutate(
                  member.status === "suspended" ? "unsuspend" : "suspend"
                );
              }}
            >
              {statusMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {member.status === "suspended" ? "Lifting suspension…" : "Suspending…"}
                </>
              ) : member.status === "suspended" ? (
                "Lift suspension"
              ) : (
                "Suspend"
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {member.other_groups.length > 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base">Also a member of</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {member.other_groups.map((g) => (
                <li key={g.member_id}>
                  <Link to={`/members/${g.member_id}`} className="hover:underline font-medium">
                    {g.full_name}
                  </Link>
                  <span className="text-muted-foreground">
                    {" "}
                    · {g.account_name || "Unnamed account"}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card className="mt-4">
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle className="text-base">Contribution history</CardTitle>
          <div className="flex rounded-md border overflow-hidden text-xs">
            <button
              type="button"
              className={`px-3 py-1.5 ${contribScope === "account" ? "bg-muted font-medium" : ""}`}
              onClick={() => setContribScope("account")}
            >
              This account
            </button>
            <button
              type="button"
              className={`px-3 py-1.5 ${contribScope === "all" ? "bg-muted font-medium" : ""}`}
              onClick={() => setContribScope("all")}
            >
              All groups
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <ContributionTable
            rows={accountContributions}
            showAccount={contribScope === "all"}
          />
        </CardContent>
      </Card>
    </SectionPage>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}
