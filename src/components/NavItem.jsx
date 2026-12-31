import { NavLink } from "react-router-dom";

export function NavItem({ to, icon: Icon, label, collapsed = false }) {
  return (
    <li className="list-none">
      <NavLink
        to={to}
        className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        {({ isActive }) => (
          <div
            className={[
              "relative flex items-center gap-3 rounded-lg px-3 py-2",
              "text-sm transition-colors duration-150",
              isActive
                ? "bg-primary/10 font-semibold text-primary"
                : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
            ].join(" ")}
          >
            {isActive && !collapsed && (
              <span className="absolute -left-2 inset-y-1.5 w-[3px] rounded-r-full bg-primary" />
            )}
            {Icon && <Icon className="h-[18px] w-[18px] shrink-0" stroke={1.75} />}
            {!collapsed && <span className="flex-1 truncate">{label}</span>}
          </div>
        )}
      </NavLink>
    </li>
  );
}
