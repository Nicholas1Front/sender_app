import { useState, type FormEvent } from "react";
import { ArrowLeft, LockKeyhole, Mail, UserRound, AtSign } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../../api/api-error";
import { Button, BrandMark, TextField } from "../../components/ui";
import { useRegisterUser } from "../users/user.hooks";

export function RegisterPage() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const register = useRegisterUser();
  const navigate = useNavigate();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password !== confirmation) return;

    register.mutate(
      { name: name.trim(), username: username.trim().toLowerCase(), email: email.trim().toLowerCase(), password },
      {
        onSuccess: () =>
          navigate("/login", {
            replace: true,
            state: { message: "Conta criada com sucesso. Agora você já pode entrar." },
          }),
      },
    );
  };

  const errorMessage =
    register.error instanceof ApiError
      ? register.error.message
      : register.error
        ? "Não foi possível criar sua conta. Tente novamente."
        : null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-sender-background px-4 py-10 text-sender-text">
      <section className="w-full max-w-xl rounded-3xl border border-sender-border bg-sender-surface p-6 shadow-2xl shadow-black/20 sm:p-10">
        <Link to="/login" className="inline-flex items-center gap-2 text-sm text-sender-muted transition-colors hover:text-sender-text">
          <ArrowLeft size={17} /> Voltar para entrar
        </Link>
        <div className="mt-8"><BrandMark /></div>
        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Crie sua conta</h1>
        <p className="mt-2 text-sm text-sender-muted">Preencha os dados para começar a usar o Sender.</p>

        <form onSubmit={handleSubmit} className="mt-7 grid gap-5 sm:grid-cols-2">
          <TextField label="Nome" name="name" autoComplete="name" placeholder="Como podemos chamar você?" icon={UserRound} value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required />
          <TextField label="Nome de usuário" name="username" autoComplete="username" placeholder="seu_username" icon={AtSign} value={username} onChange={(event) => setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} minLength={3} maxLength={24} required />
          <div className="sm:col-span-2">
            <TextField label="E-mail" name="email" type="email" autoComplete="email" placeholder="voce@exemplo.com" icon={Mail} value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required />
          </div>
          <TextField label="Senha" name="password" type="password" autoComplete="new-password" placeholder="Pelo menos 8 caracteres" icon={LockKeyhole} value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={72} required />
          <TextField label="Confirmar senha" name="confirmation" type="password" autoComplete="new-password" placeholder="Digite novamente" icon={LockKeyhole} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength={8} maxLength={72} required />
          {password && confirmation && password !== confirmation && (
            <p className="sm:col-span-2 -mt-2 text-sm text-red-300" role="alert">As senhas não coincidem.</p>
          )}
          {errorMessage && (
            <p className="sm:col-span-2 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300" role="alert">{errorMessage}</p>
          )}
          <div className="sm:col-span-2">
            <Button type="submit" className="w-full" disabled={register.isPending || password !== confirmation || !password}>
              {register.isPending ? "Criando conta..." : "Criar conta"}
            </Button>
          </div>
        </form>
      </section>
    </main>
  );
}
