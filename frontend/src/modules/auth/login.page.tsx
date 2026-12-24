import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../../api/api-error";
import { Button, BrandMark, TextField } from "../../components/ui";
import { useLogin } from "./auth.hooks";

export function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = (location.state as { message?: string } | null)?.message;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    login.mutate(
      { identifier: identifier.trim(), password },
      { onSuccess: () => navigate("/profile", { replace: true }) },
    );
  };

  const errorMessage =
    login.error instanceof ApiError
      ? login.error.message
      : login.error
        ? "Não foi possível entrar. Tente novamente."
        : null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-sender-background px-4 py-10 text-sender-text">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-sender-border bg-sender-surface shadow-2xl shadow-black/20 md:grid-cols-[1fr_1.05fr]">
        <section className="flex flex-col justify-between bg-sender-elevated/70 p-7 sm:p-10 md:p-12">
          <BrandMark />
          <div className="my-12 max-w-sm">
            <div className="mb-5 inline-flex size-12 items-center justify-center rounded-2xl bg-sender-accent/15 text-sender-accent">
              <LockKeyhole size={23} />
            </div>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Suas conversas começam por aqui.
            </h1>
            <p className="mt-4 text-sm leading-7 text-sender-muted sm:text-base">
              Um espaço simples para manter contato com quem importa, sem complicação.
            </p>
          </div>
          <p className="text-xs text-sender-muted">Sender · comunicação do seu jeito</p>
        </section>

        <section className="flex items-center px-6 py-10 sm:px-10 md:px-12">
          <div className="mx-auto w-full max-w-md">
            <p className="text-sm font-medium text-sender-accent">Bem-vindo de volta</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Entrar na sua conta</h2>
            <p className="mt-2 text-sm text-sender-muted">Informe seus dados para continuar.</p>

            {successMessage && (
              <div role="status" className="mt-6 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                {successMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <TextField
                label="E-mail ou nome de usuário"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder="Digite seu e-mail ou username"
                icon={Mail}
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                required
              />
              <TextField
                label="Senha"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Digite sua senha"
                icon={LockKeyhole}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="rounded-md p-1.5 text-sender-muted transition-colors hover:text-sender-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sender-accent"
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />

              {errorMessage && (
                <p role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {errorMessage}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={login.isPending}>
                {login.isPending ? "Entrando..." : "Entrar"}
              </Button>
            </form>

            <p className="mt-7 text-center text-sm text-sender-muted">
              Ainda não tem uma conta?{" "}
              <Link to="/register" className="font-semibold text-sender-accent transition-colors hover:text-sender-text">
                Criar conta
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
