// components/editor/EditorHeader.jsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import StatusPill from "@/components/StatusField";
import { IconRocket, IconChevronLeft, IconSettings } from "@tabler/icons-react";

export default function EditorHeader({
  title, // string | ReactNode
  status = "draft", // 'draft' | 'published'
  onBack, // () => void
  backAriaLabel = "Go back",
  onEdit, // () => void (for default config button)
  editButton = null, // ReactNode (custom button if provided)
  className = "",
}) {
  return (
    <header
      className={[
        "flex h-16 items-center justify-between",
        "border-b border-border bg-card px-4 md:px-6",
        "",
        className,
      ].join(" ")}
    >
      {/* Left Section */}
      <div className="flex items-center gap-3">
        {onBack && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label={backAriaLabel}
            className="mr-1"
          >
            <IconChevronLeft className="h-5 w-5 text-foreground/80" />
          </Button>
        )}
        <StatusBadge status={status} />
        {typeof title === "string" ? (
          <h1 className="text-lg font-semibold tracking-tight text-foreground capitalize">
            {title}
          </h1>
        ) : (
          title
        )}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2">
        {editButton ? (
          editButton
        ) : onEdit ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onEdit}
            aria-label="Edit settings"
          >
            <IconSettings className="h-5 w-5 text-foreground/80" />
          </Button>
        ) : null}
      </div>
    </header>
  );
}
function StatusBadge({ status = "draft" }) {
  return <StatusPill status={status} />;
}
