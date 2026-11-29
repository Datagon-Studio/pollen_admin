import { FormEvent, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Percent, Trash2 } from "lucide-react";
import { SectionPage } from "@/components/pages/SectionPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs } from "@/components/ui/tabs";
import { TableExportMenu } from "@/components/export/TableExportMenu";
import { adminApi, type AccountFeeOverride, type PlatformFeesSnapshot } from "@/services/admin.api";
import type { ExportColumn } from "@/lib/export";

type FeeKind = "transaction" | "settlement";

const FEE_OVERRIDE_EXPORT_COLUMNS: ExportColumn<AccountFeeOverride>[] = [
  { header: "Account", value: (row) => row.account_name || "Unnamed account" },
  { header: "Account ID", value: (row) => row.account_id },
  { header: "Fee %", value: (row) => row.percent },
];

const COPY: Record<
  FeeKind,
  {
    label: string;
    queryKey: readonly string[];
    load: () => Promise<PlatformFeesSnapshot>;
    saveGlobal: (percent: number) => Promise<{ rate: number; percent: number }>;
    saveAccount: (accountId: string, percent: number) => Promise<unknown>;
    clearAccount: (accountId: string) => Promise<unknown>;
    globalHint: string;
    tableHint: string;
    exportFilename: string;
    exportTitle: string;
  }
> = {
  transaction: {
    label: "Transaction fees",
    queryKey: ["admin-fees"],
    load: () => adminApi.getFees(),
    saveGlobal: (percent) => adminApi.setGlobalFee(percent),
    saveAccount: (accountId, percent) => adminApi.setAccountFee(accountId, { percent }),
    clearAccount: (accountId) => adminApi.setAccountFee(accountId, { clear: true }),
    globalHint: "Charged on online contributions for every account without its own rate.",
    tableHint: "Accounts on this list use their own transaction fee. Everyone else uses the global rate.",
    exportFilename: "fee-overrides",
    exportTitle: "Fee overrides",
  },
  settlement: {
    label: "Settlement fees",
    queryKey: ["admin-settlement-fees"],
    load: () => adminApi.getSettlementFees(),
    saveGlobal: (percent) => adminApi.setGlobalSettlementFee(percent),
    saveAccount: (accountId, percent) => adminApi.setAccountSettlementFee(accountId, { percent }),
    clearAccount: (accountId) => adminApi.setAccountSettlementFee(accountId, { clear: true }),
    globalHint: "Deducted from settlement requests for every account without its own rate.",
    tableHint: "Accounts on this list use their own settlement fee. Everyone else uses the global rate.",
    exportFilename: "settlement-fee-overrides",
    exportTitle: "Settlement fee overrides",
  },
};

const fieldClass =
  "h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function parsePercent(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

function FeeTable({ kind }: { kind: FeeKind }) {
  const copy = COPY[kind];
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: copy.queryKey,
    queryFn: copy.load,
  });
  const { data: accounts = [] } = useQuery({
    queryKey: ["admin-accounts"],
    queryFn: () => adminApi.listAccounts(),
    staleTime: 5 * 60 * 1000,
  });

  const [globalPercent, setGlobalPercent] = useState("2");
  const [accountId, setAccountId] = useState("");
  const [accountPercent, setAccountPercent] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (data) setGlobalPercent(String(data.globalPercent));
  }, [data]);

  const overrideAccountIds = useMemo(
    () => new Set((data?.overrides ?? []).map((row) => row.account_id)),
    [data?.overrides],
  );

  const availableAccounts = useMemo(
    () =>
      accounts
        .filter((account) => !overrideAccountIds.has(account.account_id))
        .map((account) => ({
          id: account.account_id,
          name: account.account_name || "Unnamed account",
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [accounts, overrideAccountIds],
  );

  const refresh = () => queryClient.invalidateQueries({ queryKey: copy.queryKey });

  const saveGlobal = useMutation({
    mutationFn: copy.saveGlobal,
    onSuccess: async (result) => {
      setNotice(`Global fee saved at ${result.percent}%.`);
      setFormError("");
      await refresh();
    },
    onError: (err) => {
      setNotice("");
      setFormError(err instanceof Error ? err.message : "Failed to save global fee");
    },
  });

  const saveOverride = useMutation({
    mutationFn: (input: { accountId: string; percent: number }) =>
      copy.saveAccount(input.accountId, input.percent),
    onSuccess: async () => {
      setNotice("Account fee override saved.");
      setFormError("");
      setAccountId("");
      setAccountPercent("");
      await refresh();
    },
    onError: (err) => {
      setNotice("");
      setFormError(err instanceof Error ? err.message : "Failed to save account fee");
    },
  });

  const clearOverride = useMutation({
    mutationFn: copy.clearAccount,
    onSuccess: async () => {
      setNotice("Account now uses the global fee.");
      setFormError("");
      await refresh();
    },
    onError: (err) => {
      setNotice("");
      setFormError(err instanceof Error ? err.message : "Failed to clear account fee");
    },
  });

  const onSaveGlobal = (event: FormEvent) => {
    event.preventDefault();
    const percent = parsePercent(globalPercent);
    if (percent === null || percent < 0 || percent > 100) {
      setFormError("Enter a global fee between 0 and 100.");
      return;
    }
    saveGlobal.mutate(percent);
  };

  const onSaveOverride = (event: FormEvent) => {
    event.preventDefault();
    if (!accountId) {
      setFormError("Choose an account for the override.");
      return;
    }
    const percent = parsePercent(accountPercent);
    if (percent === null || percent < 0 || percent > 100) {
      setFormError("Enter an account fee between 0 and 100.");
      return;
    }
    saveOverride.mutate({ accountId, percent });
  };

  return (
    <div className="space-y-6">
      {(formError || notice) && (
        <p
          className={
            formError
              ? "text-sm text-destructive bg-destructive/10 rounded-md p-3"
              : "text-sm bg-secondary rounded-md p-3"
          }
        >
          {formError || notice}
        </p>
      )}

      {isLoading && <p className="text-sm text-muted-foreground">Loading fee settings…</p>}
      {error && (
        <Card>
          <CardContent className="pt-6 text-sm text-destructive">
            {error instanceof Error ? error.message : "Failed to load fee settings"}
          </CardContent>
        </Card>
      )}

      {data && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Percent className="h-4 w-4" />
                Global fee
              </CardTitle>
              <CardDescription>
                {copy.globalHint} Currently {data.globalPercent}%.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSaveGlobal} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`${kind}-global-fee`}>Fee percent</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id={`${kind}-global-fee`}
                      type="number"
                      min={0}
                      max={100}
                      step="0.01"
                      value={globalPercent}
                      onChange={(event) => setGlobalPercent(event.target.value)}
                      className="max-w-[10rem]"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                </div>
                <Button type="submit" disabled={saveGlobal.isPending}>
                  {saveGlobal.isPending ? "Saving…" : "Save global fee"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Account override</CardTitle>
              <CardDescription>
                Use a different rate for one organization. {copy.tableHint}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSaveOverride} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`${kind}-fee-account`}>Account</Label>
                  <select
                    id={`${kind}-fee-account`}
                    className={`${fieldClass} w-full`}
                    value={accountId}
                    onChange={(event) => setAccountId(event.target.value)}
                  >
                    <option value="">Select an account</option>
                    {availableAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`${kind}-account-fee`}>Fee percent</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id={`${kind}-account-fee`}
                      type="number"
                      min={0}
                      max={100}
                      step="0.01"
                      value={accountPercent}
                      onChange={(event) => setAccountPercent(event.target.value)}
                      className="max-w-[10rem]"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                </div>
                <Button type="submit" disabled={saveOverride.isPending || availableAccounts.length === 0}>
                  {saveOverride.isPending ? "Saving…" : "Add override"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div className="space-y-1.5">
                <CardTitle className="text-base">Account overrides</CardTitle>
                <CardDescription>
                  These accounts charge a custom fee instead of the global {data.globalPercent}%.
                </CardDescription>
              </div>
              <TableExportMenu
                filename={copy.exportFilename}
                title={copy.exportTitle}
                subtitle={`Global fee ${data.globalPercent}%`}
                sheetName="Overrides"
                columns={FEE_OVERRIDE_EXPORT_COLUMNS}
                rows={data.overrides}
              />
            </CardHeader>
            <CardContent>
              {data.overrides.length === 0 ? (
                <EmptyState
                  illustration="file-searching"
                  size="table"
                  description="No account overrides yet. Every account uses the global fee."
                />
              ) : (
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-muted/30">
                      <tr className="text-left">
                        <th className="p-3 font-medium">Account</th>
                        <th className="p-3 font-medium">Fee</th>
                        <th className="p-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {data.overrides.map((row) => (
                        <tr key={row.account_id}>
                          <td className="p-3">
                            <p className="font-medium">{row.account_name || "Unnamed account"}</p>
                            <p className="text-xs text-muted-foreground font-mono">{row.account_id}</p>
                          </td>
                          <td className="p-3 tabular-nums">{row.percent}%</td>
                          <td className="p-3 text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={clearOverride.isPending}
                              onClick={() => clearOverride.mutate(row.account_id)}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Use global
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default function FeesSettings() {
  const [params, setParams] = useSearchParams();
  const tab: FeeKind = params.get("tab") === "settlement" ? "settlement" : "transaction";

  return (
    <SectionPage
      title="Fees"
      description="Set transaction fees for online contributions and settlement fees for payouts. Switch between them to edit each table."
      badge={null}
    >
      <Tabs
        tabs={[
          { id: "transaction", label: "Transaction fees" },
          { id: "settlement", label: "Settlement fees" },
        ]}
        active={tab}
        onChange={(id) => setParams({ tab: id })}
      />
      <FeeTable key={tab} kind={tab} />
    </SectionPage>
  );
}