import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function CountCard({ label, icon: Icon, value, href, loading }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        {Icon ? (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-[18px] w-[18px]" />
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="text-3xl font-semibold leading-none tracking-tight tabular-nums text-foreground">
          {loading ? <Skeleton className="h-8 w-16 rounded" /> : value}
        </div>
        {href ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
            View <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        ) : null}
      </div>
    </>
  );

  const cls =
    "group block min-w-0 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs transition-all duration-200";

  return href ? (
    <Link
      to={href}
      className={`${cls} hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50`}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
