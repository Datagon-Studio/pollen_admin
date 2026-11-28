import { FormEvent, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Percent, Trash2 } from "lucide-react";
import { SectionPage } from "@/components/pages/SectionPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/services/admin.api";

const FEES_QUERY_KEY = ["admin-settlement-fees"] as const;

function parsePercent(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

export default function SettlementFeesSettings() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: FEES_QUERY_KEY,
    queryFn: () => adminApi.getSettlementFees(),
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
    [data?.overrides]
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
    [accounts, overrideAccountIds]
  );

  const saveGlobal = useMutation({
    mutationFn: (percent: number) => adminApi.setGlobalSettlementFee(percent),
    onSuccess: async (result) => {
      setNotice(`Global settlement fee saved at ${result.percent}%.`);
      setFormError("");
      await queryClient.invalidateQueries({ queryKey: FEES_QUERY_KEY });
    },
    onError: (err) => {
      setNotice("");
      setFormError(err instanceof Error ? err.message : "Failed to save global settlement fee");
    },
  });

  const saveOverride = useMutation({
    mutationFn: (input: { accountId: string; percent: number }) =>
      adminApi.setAccountSettlementFee(input.accountId, { percent: input.percent }),
    onSuccess: async () => {
      setNotice("Account settlement fee saved.");
      setFormError("");
      setAccountId("");
      setAccountPercent("");
      await queryClient.invalidateQueries({ queryKey: FEES_QUERY_KEY });
    },
    onError: (err) => {
      setNotice("");
      setFormError(err instanceof Error ? err.message : "Failed to save account settlement fee");
    },
  });

  const clearOverride = useMutation({
    mutationFn: (id: string) => adminApi.setAccountSettlementFee(id, { clear: true }),
    onSuccess: async () => {
      setNotice("Account now uses the global settlement fee.");
      setFormError("");
      await queryClient.invalidateQueries({ queryKey: FEES_QUERY_KEY });
    },
    onError: (err) => {
      setNotice("");
      setFormError(err instanceof Error ? err.message : "Failed to clear account settlement fee");
    },
  });

  const onSaveGlobal = (event: FormEvent) => {
    event.preventDefault();
    const percent = parsePercent(globalPercent);
    if (percent === null || percent < 0 || percent > 100) {
      setFormError("Enter a global settlement fee between 0 and 100.");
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
      setFormError("Enter an account settlement fee between 0 and 100.");
      return;
    }
    saveOverride.mutate({ accountId, percent });
  };

  return (
    <SectionPage
      title="Settlement fees"
      description="Set the platform settlement fee, and optional fees for individual accounts. Accounts without an override use the global fee."
      badge={null}
    >
      {(formError || notice) && (
        <p className={formError ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
          {formError || notice}
        </p>
      )}
      {isLoading && <p className="text-sm text-muted-foreground">Loading settlement fees…</p>}
      {error && (
        <p className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Failed to load settlement fees"}
        </p>
      )}
      {data && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Percent className="h-4 w-4" />
                Global settlement fee
              </CardTitle>
              <CardDescription>
                Used for every account that does not have its own fee. Currently {data.globalPercent}%.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSaveGlobal} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="global-settlement-fee">Percent</Label>
                  <Input
                    id="global-settlement-fee"
                    inputMode="decimal"
                    value={globalPercent}
                    onChange={(event) => setGlobalPercent(event.target.value)}
                  />
                </div>
                <Button type="submit" disabled={saveGlobal.isPending}>
                  {saveGlobal.isPending ? "Saving..." : "Save global fee"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Account settlement fee</CardTitle>
              <CardDescription>Overrides the global fee for one account.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSaveOverride} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="settlement-fee-account">Account</Label>
                  <select
                    id="settlement-fee-account"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    value={accountId}
                    onChange={(event) => setAccountId(event.target.value)}
                  >
                    <option value="">Select account</option>
                    {availableAccounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-settlement-fee">Percent</Label>
                  <Input
                    id="account-settlement-fee"
                    inputMode="decimal"
                    value={accountPercent}
                    onChange={(event) => setAccountPercent(event.target.value)}
                  />
                </div>
                <Button type="submit" disabled={saveOverride.isPending}>
                  {saveOverride.isPending ? "Saving..." : "Save account fee"}
                </Button>
              </form>
              <div className="mt-6 space-y-2">
                {(data.overrides ?? []).length === 0 && (
                  <p className="text-sm text-muted-foreground">No account overrides yet.</p>
                )}
                {data.overrides.map((row) => (
                  <div key={row.account_id} className="flex items-center justify-between gap-3 text-sm">
                    <span>{row.account_name || "Unnamed account"}</span>
                    <span className="flex items-center gap-2">
                      {row.percent}%
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={clearOverride.isPending}
                        onClick={() => clearOverride.mutate(row.account_id)}
                        aria-label="Remove account settlement fee"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </SectionPage>
  );
}
