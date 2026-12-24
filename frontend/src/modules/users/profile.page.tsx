import { useEffect, useState, type FormEvent } from "react";
import { AtSign, Check, Mail, Pencil, UserRound, X } from "lucide-react";
import { ApiError } from "../../api/api-error";
import { AppShell } from "../../components/app-shell";
import { Avatar, Button, TextField } from "../../components/ui";
import { useMyProfile, useUpdateMyProfile } from "./user.hooks";
import type { UpdateUserInput } from "./user.types";

export function ProfilePage() {
  const profile = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<UpdateUserInput>({});

  useEffect(() => {
    if (profile.data) {
      setForm({
        name: profile.data.name,
        username: profile.data.username,
        email: profile.data.email,
        description: profile.data.description,
        statusMessage: profile.data.statusMessage,
      });
    }
  }, [profile.data]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateProfile.mutate(form, { onSuccess: () => setIsEditing(false) });
  };

  const cancelEditing = () => {
    if (!profile.data) return;
    setForm({
      name: profile.data.name,
      username: profile.data.username,
      email: profile.data.email,
      description: profile.data.description,
      statusMessage: profile.data.statusMessage,
    });
    setIsEditing(false);
    updateProfile.reset();
  };

  const setField = (field: keyof UpdateUserInput, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  if (profile.isLoading) {
    return <AppShell><div className="py-24 text-center text-sm text-sender-muted">Carregando seu perfil...</div></AppShell>;
  }

  if (profile.error || !profile.data) {
    const message = profile.error instanceof ApiError ? profile.error.message : "Não foi possível carregar seu perfil.";
    return <AppShell><div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-5 text-sm text-red-300" role="alert">{message}</div></AppShell>;
  }

  const user = profile.data;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="text-sm font-medium text-sender-accent">Sua conta</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Meu perfil</h1>
          <p className="mt-2 text-sm text-sender-muted">Atualize seus dados e as informações exibidas no seu perfil.</p>
        </div>

        <section className="overflow-hidden rounded-3xl border border-sender-border bg-sender-surface">
          <div className="flex flex-col gap-5 border-b border-sender-border bg-sender-elevated/60 p-6 sm:flex-row sm:items-center sm:p-8">
            <Avatar name={user.name} imageUrl={user.avatarUrl} size="xl" />
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-semibold">{user.name}</h2>
              <p className="mt-1 text-sm text-sender-muted">@{user.username}</p>
              <p className="mt-3 text-sm text-sender-text">{user.statusMessage || "Sem mensagem de status"}</p>
            </div>
            {!isEditing && (
              <Button variant="secondary" icon={Pencil} onClick={() => setIsEditing(true)}>
                Editar perfil
              </Button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Nome" name="name" icon={UserRound} value={form.name ?? ""} onChange={(event) => setField("name", event.target.value)} disabled={!isEditing} minLength={2} maxLength={80} required />
              <TextField label="Nome de usuário" name="username" icon={AtSign} value={form.username ?? ""} onChange={(event) => setField("username", event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} disabled={!isEditing} minLength={3} maxLength={24} required />
              <div className="sm:col-span-2">
                <TextField label="E-mail" name="email" type="email" icon={Mail} value={form.email ?? ""} onChange={(event) => setField("email", event.target.value)} disabled={!isEditing} maxLength={254} required />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="mb-2 block text-sm font-medium text-sender-text">Sobre você</label>
              <textarea id="description" name="description" rows={3} maxLength={300} disabled={!isEditing} value={form.description ?? ""} onChange={(event) => setField("description", event.target.value)} placeholder="Conte um pouco sobre você..." className="w-full resize-y rounded-xl border border-sender-border bg-sender-elevated px-4 py-3 text-sm text-sender-text outline-none transition-colors placeholder:text-sender-muted/70 focus:border-sender-accent focus:ring-2 focus:ring-sender-accent/15 disabled:cursor-not-allowed disabled:opacity-65" />
              {isEditing && <p className="mt-1 text-right text-xs text-sender-muted">{(form.description ?? "").length}/300</p>}
            </div>

            <div>
              <label htmlFor="statusMessage" className="mb-2 block text-sm font-medium text-sender-text">Mensagem de status</label>
              <input id="statusMessage" name="statusMessage" maxLength={80} disabled={!isEditing} value={form.statusMessage ?? ""} onChange={(event) => setField("statusMessage", event.target.value)} placeholder="O que você gostaria de compartilhar?" className="min-h-12 w-full rounded-xl border border-sender-border bg-sender-elevated px-4 py-3 text-sm text-sender-text outline-none transition-colors placeholder:text-sender-muted/70 focus:border-sender-accent focus:ring-2 focus:ring-sender-accent/15 disabled:cursor-not-allowed disabled:opacity-65" />
              {isEditing && <p className="mt-1 text-right text-xs text-sender-muted">{(form.statusMessage ?? "").length}/80</p>}
            </div>

            {updateProfile.error && (
              <p role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {updateProfile.error instanceof ApiError ? updateProfile.error.message : "Não foi possível salvar as alterações."}
              </p>
            )}

            {isEditing && (
              <div className="flex flex-col-reverse gap-3 border-t border-sender-border pt-5 sm:flex-row sm:justify-end">
                <Button type="button" variant="secondary" icon={X} onClick={cancelEditing}>Cancelar</Button>
                <Button type="submit" icon={Check} disabled={updateProfile.isPending}>
                  {updateProfile.isPending ? "Salvando..." : "Salvar alterações"}
                </Button>
              </div>
            )}
          </form>
        </section>
      </div>
    </AppShell>
  );
}
