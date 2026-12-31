import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import NavUserMenu from "./NavUserMenu";


export function NavUser({ user }) {
  if (!user) return null; // <-- move AFTER hooks

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "?";

  return (
    <div className="flex items-center justify-between gap-3 border-t border-sidebar-border px-4 py-3">
      {/* Avatar + user info */}
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="h-9 w-9 rounded-full ring-1 ring-border">
          <AvatarImage
            className="h-9 w-9 rounded-full object-cover"
            src={user.profileImg}
            alt={user.name}
          />
          <AvatarFallback className="rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-medium text-foreground truncate">
            {user.name}
          </span>
          <span className="text-xs text-muted-foreground truncate">
            {user.email}
          </span>
        </div>
      </div>

      {/* Dropdown trigger */}
      <NavUserMenu user={user} />
    </div>
  );
}
