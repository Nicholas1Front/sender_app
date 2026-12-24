import { useEffect, useState } from "react";
import { ArrowRight, Search, Users, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../../api/api-error";
import { AppShell } from "../../components/app-shell";
import { Avatar, Button } from "../../components/ui";
import { useFindUsersByFilters } from "./user.hooks";
import type { UserListItem } from "./user.types";

export function UserSearchPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timeout);
  }, [search]);

  const usersQuery = useFindUsersByFilters({
    search: debouncedSearch || undefined,
    page: 1,
    limit: 20,
  });

  const openProfile = (user: UserListItem) => {
    navigate(`/users/${user.id}`, { state: { user } });
  };

  const users = usersQuery.data?.users ?? [];

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="text-sm font-medium text-sender-accent">Comunidade Sender</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Encontrar pessoas</h1>
          <p className="mt-2 text-sm text-sender-muted">Encontre pessoas pelo nome ou nome de usuário.</p>
        </div>

        <div className="flex min-h-14 items-center gap-3 rounded-2xl border border-sender-border bg-sender-surface px-4 transition-colors focus-within:border-sender-accent focus-within:ring-2 focus-within:ring-sender-accent/15">
          <Search size={20} className="shrink-0 text-sender-muted" aria-hidden="true" />
          <input
            type="search"
            maxLength={80}
            aria-label="Pesquisar pessoas"
            placeholder="Buscar por nome ou @username..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 flex-1 bg-transparent py-4 text-sm text-sender-text outline-none placeholder:text-sender-muted/70"
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} className="rounded-md p-1.5 text-sender-muted hover:text-sender-text" aria-label="Limpar pesquisa">
              <X size={17} />
            </button>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm font-medium text-sender-text">
            {usersQuery.data ? `${usersQuery.data.pagination.total} pessoas encontradas` : "Resultados"}
          </p>
          <span className="text-xs text-sender-muted">Lista de usuários</span>
        </div>

        <section className="mt-3 overflow-hidden rounded-2xl border border-sender-border bg-sender-surface" aria-label="Resultados da pesquisa">
          {usersQuery.isLoading ? (
            <p className="p-8 text-center text-sm text-sender-muted">Buscando pessoas...</p>
          ) : usersQuery.error ? (
            <div role="alert" className="p-6 text-sm text-red-300">
              {usersQuery.error instanceof ApiError ? usersQuery.error.message : "Não foi possível buscar usuários."}
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-sender-elevated text-sender-muted">
                <Users size={22} />
              </div>
              <h2 className="font-medium text-sender-text">Nenhuma pessoa encontrada</h2>
              <p className="mt-2 max-w-xs text-sm text-sender-muted">Tente buscar por outro nome ou username.</p>
            </div>
          ) : (
            <ul className="divide-y divide-sender-border">
              {users.map((user) => (
                <li key={user.id} className="flex items-center gap-3 px-4 py-4 transition-colors hover:bg-sender-elevated/45 sm:gap-4 sm:px-5">
                  <Avatar name={user.name} imageUrl={user.avatarUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-sender-text">{user.name}</p>
                    <p className="mt-0.5 truncate text-xs text-sender-accent">@{user.username}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-sender-muted">{user.description || user.statusMessage || "Ainda não adicionou uma descrição."}</p>
                  </div>
                  <Button variant="ghost" icon={ArrowRight} aria-label={`Ver perfil de ${user.name}`} onClick={() => openProfile(user)} className="min-h-10 shrink-0 px-2 sm:px-3">
                    <span className="hidden sm:inline">Ver perfil</span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
