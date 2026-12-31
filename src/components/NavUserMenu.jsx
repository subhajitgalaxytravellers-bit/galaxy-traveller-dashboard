import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import {
  IconDotsVertical,
  IconMoon,
  IconSun,
  IconDeviceDesktop,
  IconLogout,
  IconHierarchy3,
  IconPencil,
} from "@tabler/icons-react";
import { useTheme } from "../hooks/use-theme";
import { ConfirmationDialog } from "./dialogs/ConfirmationDialog";
import { useState } from "react";
import ExportDialog from "./dialogs/ExportDialog";
import UserDialog from "./users/CreateUserDialog";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

function NavUserMenu({ user }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const { data: roles = [] } = useQuery({
    queryKey: ["roles", "for-user-dialog"],
    queryFn: async () => {
      const { data } = await api().get("/api/roles");
      return data || [];
    },
    staleTime: 10 * 60 * 1000,
  });

  const handleLogout = () => {
    // remove tokens from local storage
    localStorage.removeItem("user_token");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("admin_token");

    // full reload to /auth (respects VITE_APP_BASE_PATH; there is no /login route)
    window.location.href = `${import.meta.env.BASE_URL}auth`;
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="rounded-md p-1.5 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
            aria-label="User options"
          >
            <IconDotsVertical className="h-5 w-5 text-foreground/80" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-52 border border-border"
        >
          {/* Theme submenu */}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="flex items-center gap-2">
              <IconSun className="h-4 w-4" />
              <span>Theme</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="border-border">
              <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
                <DropdownMenuRadioItem
                  value="light"
                  className="flex items-center gap-2"
                >
                  <IconSun className="h-4 w-4" /> Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="dark"
                  className="flex items-center gap-2"
                >
                  <IconMoon className="h-4 w-4" /> Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="system"
                  className="flex items-center gap-2"
                >
                  <IconDeviceDesktop className="h-4 w-4" /> System
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuItem
            onClick={() => setEditOpen(true)}
            className="flex items-center gap-2 text-foreground/80"
          >
            <IconPencil className="h-4 w-4" />
            Edit Profile
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 text-destructive"
          >
            <IconLogout className="h-4 w-4" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title="Logout Confirmation"
        description="Are you sure you want to logout? You will need to login again to access your account."
        confirmText="Logout"
        cancelText="Cancel"
        onConfirm={handleLogout}
      />
      <UserDialog
        userCard
        open={editOpen}
        onOpenChange={setEditOpen}
        onEdited={() => setEditOpen(false)}
        user={user}
        roles={roles}
      />
    </>
  );
}

export default NavUserMenu;
