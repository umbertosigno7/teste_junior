import "./AuthModal.css";
import type { FormEvent } from "react";
import type { FieldErrors } from "../../types";

interface AuthModalProps {
  isOpen: boolean;
  mode: "login" | "register";
  name: string;
  email: string;
  password: string;
  errors: FieldErrors;
  authError: string;
  loading: boolean;
  onClose: () => void;
  onModeChange: (mode: "login" | "register") => void;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function AuthModal({
  isOpen,
  mode,
  name,
  email,
  password,
  errors,
  authError,
  loading,
  onClose,
  onModeChange,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: AuthModalProps) {
  if (!isOpen) return null;

  const requirements = [
    { label: "Pelo menos 8 caracteres", valid: password.length >= 8 },
    { label: "Uma letra maiúscula", valid: /[A-Z]/.test(password) },
    { label: "Uma letra minúscula", valid: /[a-z]/.test(password) },
    { label: "Um número", valid: /\d/.test(password) },
  ];

  const passwordValid = requirements.every((item) => item.valid);

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close" onClick={onClose}>
          ×
        </button>

        <h2>{mode === "login" ? "Entrar" : "Criar conta"}</h2>

        <p>
          {mode === "login"
            ? "Acesse sua conta para continuar."
            : "Cadastre-se para comprar na FUTMARKET."}
        </p>

        <form onSubmit={onSubmit}>
          {mode === "register" && (
            <div className="form-group">
              <label>Nome</label>
              <input
                type="text"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Seu nome"
              />
              {errors.name && (
                <span className="field-error">{errors.name}</span>
              )}
            </div>
          )}

          <div className="form-group">
            <label>E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="seu@email.com"
            />
            {errors.email && (
              <span className="field-error">{errors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label>Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Sua senha"
            />
            {errors.password && (
              <span className="field-error">{errors.password}</span>
            )}
          </div>

          {mode === "register" && (
            <div className="password-requirements">
              <p>A senha deve conter:</p>
              {requirements.map((item) => (
                <span
                  key={item.label}
                  className={item.valid ? "valid" : ""}
                >
                  {item.valid ? "✓" : "○"} {item.label}
                </span>
              ))}
            </div>
          )}

          {authError && (
            <div className="feedback error">{authError}</div>
          )}

          <button
            type="submit"
            disabled={
              loading || (mode === "register" && !passwordValid)
            }
          >
            {loading
              ? "Aguarde..."
              : mode === "login"
                ? "Entrar"
                : "Criar conta"}
          </button>
        </form>

        <div className="auth-switch">
          {mode === "login" ? (
            <>
              Não tem uma conta?{" "}
              <button onClick={() => onModeChange("register")}>
                Cadastre-se
              </button>
            </>
          ) : (
            <>
              Já tem uma conta?{" "}
              <button onClick={() => onModeChange("login")}>
                Entrar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
