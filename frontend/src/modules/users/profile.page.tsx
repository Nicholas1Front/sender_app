import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AtSign, Check, Mail, Pencil, Trash2, UserRound, X } from "lucide-react";
import { ApiError } from "../../api/api-error";
import { AppShell } from "../../components/app-shell";
import { Avatar, Button, Modal, TextField } from "../../components/ui";
import {
  useDeleteMyAccount,
  useMyProfile,
  useUpdateMyProfile,
} from "./user.hooks";
import type { UpdateUserInput } from "./user.types";

export function ProfilePage() {
  const profile = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const deleteAccount = useDeleteMyAccount();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [confirmationText, setConfirmationText] = useState("");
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

  const closeDeleteModal = () => {
    if (deleteAccount.isPending) return;
    setIsDeleteModalOpen(false);
    setConfirmationText("");
    deleteAccount.reset();
  };

  const handleDeleteAccount = () => {
    deleteAccount.mutate(undefined, {
      onSuccess: () => navigate("/login", { replace: true }),
    });
  };

  if (profile.isLoading) {
    return <AppShell><div className="py-24 text-center text-sm text-sender-muted">Carregando seu perfil...</div></AppShell>;
  }

  if (profile.error || !profile.data) {
    const message = profile.error instanceof ApiError ? profile.error.message : "Não foi possível carregar seu perfil.";
    return <AppShell><div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-5 text-sm text-red-300" role="alert">{message}</div></AppShell>;
  }

  const user = profile.data;
  const deleteErrorMessage =
    deleteAccount.error instanceof ApiError &&
    deleteAccount.error.code === "USER_HAS_RELATED_RECORDS"
      ? "Não foi possível excluir sua conta porque existem registros vinculados a ela."
      : deleteAccount.error instanceof ApiError
        ? deleteAccount.error.message
        : "Não foi possível excluir sua conta. Tente novamente.";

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

        <section className="mt-8 rounded-2xl border border-red-500/20 bg-sender-surface p-6 sm:p-7">
          <h2 className="text-base font-semibold text-sender-text">Zona de perigo</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-sender-muted">
            Excluir sua conta é uma ação permanente. Você perderá o acesso ao Sender e não poderá desfazer essa operação. Contas com conversas ou mensagens vinculadas podem ter a exclusão bloqueada para preservar os dados relacionados.
          </p>
          <Button
            type="button"
            variant="secondary"
            icon={Trash2}
            onClick={() => setIsDeleteModalOpen(true)}
            className="mt-5 border-red-500/40 text-red-300 hover:border-red-500/70 hover:bg-red-500/10 hover:text-red-200"
          >
            Excluir minha conta
          </Button>
        </section>
      </div>

      <Modal
        open={isDeleteModalOpen}
        onClose={closeDeleteModal}
        title="Excluir sua conta?"
        description="Essa ação não pode ser desfeita. Para confirmar que você realmente deseja excluir sua conta, digite EXCLUIR no campo abaixo."
      >
        <div className="space-y-5">
          <TextField
            label="Confirmação"
            name="delete-account-confirmation"
            value={confirmationText}
            onChange={(event) => setConfirmationText(event.target.value)}
            placeholder="Digite EXCLUIR"
            autoComplete="off"
            autoFocus
          />

          {deleteAccount.error && (
            <p role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {deleteErrorMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={closeDeleteModal} disabled={deleteAccount.isPending}>
              Cancelar
            </Button>
            <Button
              type="button"
              icon={Trash2}
              onClick={handleDeleteAccount}
              disabled={deleteAccount.isPending || confirmationText !== "EXCLUIR"}
              className="bg-red-600 text-white shadow-sm hover:bg-red-500"
            >
              {deleteAccount.isPending ? "Excluindo conta..." : "Confirmar exclusão"}
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
