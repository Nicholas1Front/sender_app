import { ArrowLeft, AtSign, MessageCircle, UserRound } from "lucide-react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { AppShell } from "../../components/app-shell";
import { Avatar } from "../../components/ui";
import type { UserListItem } from "./user.types";

export function PublicUserProfilePage() {
  const { userId } = useParams();
  const location = useLocation();
  const user = (location.state as { user?: UserListItem } | null)?.user;

  if (!user || user.id !== userId) {
    return <Navigate to="/users" replace />;
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <Link to="/users" className="inline-flex items-center gap-2 text-sm text-sender-muted transition-colors hover:text-sender-text">
          <ArrowLeft size={17} /> Voltar para pesquisa
        </Link>
        <section className="mt-6 overflow-hidden rounded-3xl border border-sender-border bg-sender-surface">
          <div className="h-28 bg-gradient-to-r from-sender-accent/25 via-sender-elevated to-sender-elevated sm:h-36" />
          <div className="px-6 pb-8 sm:px-8">
            <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end">
              <div className="rounded-full border-4 border-sender-surface">
                <Avatar name={user.name} imageUrl={user.avatarUrl} size="xl" />
              </div>
              <div className="min-w-0 pb-1">
                <h1 className="truncate text-2xl font-semibold">{user.name}</h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-sender-accent"><AtSign size={14} />{user.username}</p>
              </div>
            </div>
            <div className="mt-8 border-t border-sender-border pt-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold"><UserRound size={16} className="text-sender-accent" /> Sobre</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-sender-muted">
                {user.description || "Esta pessoa ainda não adicionou uma descrição."}
              </p>
              {user.statusMessage && (
                <div className="mt-6 rounded-2xl border border-sender-border bg-sender-elevated/60 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-sender-muted">Mensagem de status</p>
                  <p className="mt-2 text-sm text-sender-text">{user.statusMessage}</p>
                </div>
              )}
            </div>
            <div className="mt-8 flex items-center gap-2 rounded-xl bg-sender-elevated/60 px-4 py-3 text-xs text-sender-muted">
              <MessageCircle size={16} className="text-sender-accent" />
              A conversa direta estará disponível em uma próxima etapa.
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
