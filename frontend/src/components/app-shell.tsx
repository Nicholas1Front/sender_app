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

  const navigationItems = [
    { to: "/users", label: "Encontrar pessoas", icon: Search },
  ];

  const navigationLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
      isActive
        ? "bg-sender-accent/15 text-sender-text"
        : "text-sender-muted hover:bg-sender-elevated hover:text-sender-text"
    }`;

  return (
    <div className="min-h-screen bg-sender-background text-sender-text">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sender-border bg-sender-surface md:flex">
        <div className="flex h-20 items-center border-b border-sender-border px-6">
          <NavLink to="/users" aria-label="Sender - encontrar pessoas" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sender-accent">
            <BrandMark />
          </NavLink>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-7" aria-label="Áreas principais">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-sender-muted">
            Áreas
          </p>
          {navigationItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navigationLinkClass}>
              <Icon size={19} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-sender-border p-4">
          <p className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sender-muted">
            Sua conta
          </p>
          <NavLink
            to="/profile"
            aria-label="Abrir meu perfil"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-sender-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sender-accent ${
                isActive ? "bg-sender-elevated" : ""
              }`
            }
          >
            <Avatar name={user?.name ?? "Usuário"} imageUrl={user?.avatarUrl} size="md" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-sender-text">
                {user?.name ?? "Meu perfil"}
              </span>
              <span className="mt-0.5 block text-xs text-sender-muted">Ver e editar perfil</span>
            </span>
            <UserRound size={17} className="shrink-0 text-sender-muted" aria-hidden="true" />
          </NavLink>

          <Button
            variant="ghost"
            icon={LogOut}
            onClick={handleLogout}
            disabled={logout.isPending}
            className="mt-3 w-full justify-start px-3"
          >
            {logout.isPending ? "Saindo..." : "Sair da conta"}
          </Button>
        </div>
      </aside>

      <div className="min-h-screen md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-sender-border bg-sender-background/95 px-4 backdrop-blur md:hidden">
          <NavLink to="/users" aria-label="Sender - encontrar pessoas" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sender-accent">
            <BrandMark compact />
          </NavLink>
          <NavLink to="/profile" aria-label="Abrir meu perfil" className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sender-accent">
            <Avatar name={user?.name ?? "Usuário"} imageUrl={user?.avatarUrl} size="sm" />
          </NavLink>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-7 sm:px-6 sm:pt-9 md:px-8 md:pb-12">
          {children}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-2 border-t border-sender-border bg-sender-surface/95 p-2 backdrop-blur md:hidden" aria-label="Navegação mobile">
        <NavLink to="/users" className={navigationLinkClass}>
          <Search size={19} aria-hidden="true" />
          Encontrar pessoas
        </NavLink>
        <NavLink to="/profile" className={navigationLinkClass}>
          <UserRound size={19} aria-hidden="true" />
          Meu perfil
        </NavLink>
      </nav>
    </div>
  );
}
