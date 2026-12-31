import { useState } from "react";
import { useLocation } from "react-router-dom";
import { getIconComponent } from "@/lib/getIconComponent";
import { NavItem } from "./NavItem";
import { IconChevronDown, IconChevronRight } from "@tabler/icons-react";

function normalize(items) {
  return items.map((it) => ({
    label: it.title ?? it.name ?? "",
    url: it.url ?? it.to ?? "#",
    icon: it.icon,
  }));
}

export function NavSection({ title, items, collapsed = false, isCollapsible = false, forceOpen = false }) {
  const [isExpanded, setIsExpanded] = useState(!isCollapsible);
  const { pathname } = useLocation();
  const data = normalize(items || []);
  if (!data.length) return null;
  // Stay open while searching, or when the current page lives in this section
  const containsActive = data.some((d) => d.url !== "#" && (pathname === d.url || pathname.startsWith(d.url + "/")));
  const open = isExpanded || forceOpen || containsActive;

  return (
    <div className={collapsed ? "mb-3" : "mb-4"}>
      {!collapsed && (
        <button
          type="button"
          disabled={!isCollapsible}
          aria-expanded={isCollapsible ? open : undefined}
          className={`flex w-full items-center justify-between rounded-md bg-transparent px-3 mb-1.5 text-left disabled:cursor-default ${isCollapsible ? "cursor-pointer text-muted-foreground hover:text-foreground" : "text-muted-foreground"}`}
          onClick={() => isCollapsible && setIsExpanded(!open)}
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors">
            {title}
          </span>
          {isCollapsible && (
            <span aria-hidden="true">
              {open ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
            </span>
          )}
        </button>
      )}
      
      {(!collapsed && open) || collapsed ? (
        <ul className="space-y-0.5">
          {data.map((item) => (
            <NavItem
              key={item.url}
              to={item.url}
              icon={getIconComponent(item.icon || "Folder")}
              label={item.label}
            />
          ))}
        </ul>
      ) : null}
    </div>
  );
}
