import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminApi } from "@/services/admin.api";
import {
  CLIENT_PAGES,
  CLIENT_ROLES,
  defaultPagesForRole,
  roleLabel,
  type ClientPageId,
  type ClientRole,
} from "@/lib/client-access";
import type { AccountStaffMember } from "@/services/admin.api";

export function AddClientPerson({ accountId }: { accountId: string }) {
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ClientRole>("collector");
  const [pages, setPages] = useState<ClientPageId[]>(defaultPagesForRole("collector"));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      adminApi.addClientPerson(accountId, {
        fullName: fullName.trim(),
        email: email.trim(),
        role,
        pages,
      }),
    onSuccess: () => {
      setFullName("");
      setEmail("");
      setRole("collector");
      setPages(defaultPagesForRole("collector"));
      setError(null);
      setNotice("Person added. They have been emailed a sign-in link.");
      queryClient.invalidateQueries({ queryKey: ["admin-account-team", accountId] });
    },
    onError: (err) => {
      setNotice(null);
      setError(err instanceof Error ? err.message : "Could not add this person");
    },
  });

  const togglePage = (pageId: ClientPageId) => {
    setPages((current) =>
      current.includes(pageId) ? current.filter((id) => id !== pageId) : [...current, pageId]
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Add a person</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="person-name">Name</Label>
            <Input
              id="person-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={mutation.isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="person-email">Email</Label>
            <Input
              id="person-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={mutation.isPending}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="person-role">Role</Label>
          <select
            id="person-role"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={role}
            disabled={mutation.isPending}
            onChange={(e) => {
              const next = e.target.value as ClientRole;
              setRole(next);
              setPages(defaultPagesForRole(next));
            }}
          >
            {CLIENT_ROLES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="space-y-2 rounded-md border p-3">
          <legend className="px-1 text-sm font-medium">Can see</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {CLIENT_PAGES.map((page) => (
              <label key={page.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={pages.includes(page.id)}
                  disabled={mutation.isPending}
                  onChange={() => togglePage(page.id)}
                />
                {page.label}
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {notice && <p className="text-sm text-muted-foreground">{notice}</p>}
        <Button
          disabled={mutation.isPending}
          onClick={() => {
            if (!fullName.trim() || !email.trim()) {
              setNotice(null);
              setError("Name and email are required.");
              return;
            }
            if (pages.length === 0) {
              setNotice(null);
              setError("Choose at least one page they can see.");
              return;
            }
            setError(null);
            setNotice(null);
            mutation.mutate();
          }}
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Adding…
            </>
          ) : (
            "Add person"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

export function ClientPersonList({ people }: { people: AccountStaffMember[] }) {
  if (people.length === 0) {
    return <p className="text-sm text-muted-foreground">No one is linked to this account yet.</p>;
  }

  return (
    <ul className="space-y-3 text-sm">
      {people.map((person) => (
        <li key={person.user_id} className="border-b pb-3 last:border-0 last:pb-0">
          <p className="font-medium">{person.full_name || person.email}</p>
          <p className="text-muted-foreground">{person.email}</p>
          <p className="mt-1">{roleLabel(person.account_role)}</p>
          <p className="text-muted-foreground">
            Can see:{" "}
            {CLIENT_PAGES.filter((page) => person.pages?.includes(page.id))
              .map((page) => page.label)
              .join(", ") || "—"}
          </p>
        </li>
      ))}
    </ul>
  );
}
