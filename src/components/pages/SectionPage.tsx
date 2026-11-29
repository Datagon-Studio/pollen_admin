type SectionPageProps = {
  title: string;
  description: string;
  /** @deprecated Phase badges removed; kept so existing call sites compile. */
  phase?: "mvp" | "api" | "ready";
  /** Optional status chip. Pass null or omit to hide. */
  badge?: React.ReactNode | null;
  actions?: React.ReactNode;
  children?: React.ReactNode;
};

export function SectionPage({
  title,
  description,
  badge = null,
  actions,
  children,
}: SectionPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">{description}</p>
        </div>
        {(badge || actions) && (
          <div className="flex flex-wrap items-center gap-2">
            {badge}
            {actions}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
