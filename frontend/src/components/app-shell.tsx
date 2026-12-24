import type { ReactNode } from "react";
import { LogOut, Search, UserRound } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useLogout } from "../modules/auth/auth.hooks";
import { useAuth } from "../modules/auth/auth.context";
import { Avatar, BrandMark, Button } from "./ui";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { user } = useAuth();
  const logout = useLogout();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSettled: () => navigate("/login", { replace: true }),
    });
  };

  const navItems = [
    { to: "/users", label: "Encontrar pessoas", icon: Search },
    { to: "/profile", label: "Meu perfil", icon: UserRound },
  ];

  return (
    <div className="min-h-screen bg-sender-background text-sender-text">
      <header className="sticky top-0 z-20 border-b border-sender-border/80 bg-sender-background/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-4 sm:px-6">
          <NavLink to="/profile" aria-label="Sender - início" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sender-accent">
            <BrandMark />
          </NavLink>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${isActive ? "bg-sender-accent/15 text-sender-text" : "text-sender-muted hover:bg-sender-elevated hover:text-sender-text"}`
                }
              >
                <Icon size={17} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 sm:flex">
              <Avatar name={user?.name ?? "Usuário"} imageUrl={user?.avatarUrl} size="sm" />
              <span className="max-w-32 truncate text-sm font-medium text-sender-text">{user?.name ?? "Minha conta"}</span>
            </div>
            <Button
              variant="ghost"
              icon={LogOut}
              aria-label="Sair da conta"
              onClick={handleLogout}
              disabled={logout.isPending}
              className="min-h-10 px-3"
            >
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-8 sm:px-6 sm:pt-10 md:pb-12">
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-2 border-t border-sender-border bg-sender-surface/95 p-2 backdrop-blur md:hidden" aria-label="Navegação mobile">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium transition-colors ${isActive ? "text-sender-accent" : "text-sender-muted"}`
            }
          >
            <Icon size={19} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
