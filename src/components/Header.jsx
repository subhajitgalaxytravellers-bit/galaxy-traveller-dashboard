import { Button } from "@/components/ui/button";
import {
  IconLayoutSidebarLeftCollapse,
  IconPlus,
  IconLayoutSidebarLeftExpand,
} from "@tabler/icons-react";
import { useSidebar } from "../hooks/use-sidebar";
import PermButton from "./guard/PermButton";

export function Header({
  modelKey,
  title,
  right,
  extra = null,
  onCreate,
  createLabel = "Create",
}) {
  const { toggle, open } = useSidebar();

  return (
    <header className="flex h-16 min-h-16 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-card/80 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={toggle}
          className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={open}
          title={open ? "Collapse" : "Expand"}
        >
          {open ? (
            <IconLayoutSidebarLeftCollapse className="h-5 w-5" />
          ) : (
            <IconLayoutSidebarLeftExpand className="h-5 w-5" />
          )}
        </button>
        <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {extra}
        {right ??
          (onCreate && (
            <PermButton
              model={modelKey}
              action="create"
              onClick={onCreate}
              className="flex items-center gap-2"
            >
              <IconPlus className="h-4 w-4" />
              {createLabel}
            </PermButton>
          ))}
      </div>
    </header>
  );
}
