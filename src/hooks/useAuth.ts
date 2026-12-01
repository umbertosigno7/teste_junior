
import { useEffect, useState, type FormEvent } from "react";
import { login, register, getCurrentUser } from "../services/auth.service";
import type { FieldErrors } from "../types";

export function useAuth(
  showNotification: (title: string, message: string) => void
) {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [authLoading, setAuthLoading] = useState(false);

  const [token, setToken] = useState(
    () => localStorage.getItem("token") || ""
  );

  const [userName, setUserName] = useState(
    () => localStorage.getItem("userName") || ""
  );

  const isAuthenticated = Boolean(token);

  useEffect(() => {
    if (!token) return;

    async function validateSession() {
      try {
        const user = await getCurrentUser(token);

        if (user.name) {
          setUserName(user.name);
          localStorage.setItem("userName", user.name);
        }
      } catch (err) {
        const status = (err as { status?: number }).status;

        if (status === 401 || status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userName");
          setToken("");
          setUserName("");
        }
      }
    }

    validateSession();
  }, [token]);

  function clearAuthErrors() {
    setAuthError("");
    setFieldErrors({});
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearAuthErrors();

    const newErrors: FieldErrors = {};

    if (authMode === "register" && name.trim().length < 2) {
      newErrors.name = "Informe um nome válido.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Informe um e-mail válido.";
    }

    if (password.length < 8) {
      newErrors.password = "A senha precisa ter pelo menos 8 caracteres.";
    } else if (
      authMode === "register" &&
      (!/[A-Z]/.test(password) ||
        !/[a-z]/.test(password) ||
        !/\d/.test(password))
    ) {
      newErrors.password =
        "A senha precisa ter maiúscula, minúscula e número.";
    }

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }

    try {
      setAuthLoading(true);

      const data =
        authMode === "login"
          ? await login(email, password)
          : await register(name, email, password);

      const newToken = data.token;
      const newUserName = data.user?.name || data.name || name.trim();

      localStorage.setItem("token", newToken);
      localStorage.setItem("userName", newUserName);

      setToken(newToken);
      setUserName(newUserName);
      setAuthOpen(false);

      setName("");
      setEmail("");
      setPassword("");
      clearAuthErrors();

      showNotification(
        "Tudo certo!",
        authMode === "login"
          ? "Login realizado com sucesso."
          : "Sua conta foi criada com sucesso."
      );
    } catch (err) {
      const error = err as {
        message?: string;
        data?: {
          errors?: Record<string, unknown> | Array<{
            path?: string[];
            message?: string;
          }>;
          field?: string;
        };
      };

      const data = error.data;

      if (data?.errors && !Array.isArray(data.errors)) {
        const errors = data.errors as Record<string, unknown>;

        setFieldErrors({
          name: String(errors.name || "") || undefined,
          email: String(errors.email || "") || undefined,
          password: String(errors.password || "") || undefined,
        });
      } else if (Array.isArray(data?.errors)) {
        const parsedErrors: FieldErrors = {};

        data.errors.forEach((item) => {
          const field = item.path?.[0];

          if (
            field === "name" ||
            field === "email" ||
            field === "password"
          ) {
            parsedErrors[field] = item.message || "Campo inválido.";
          }
        });

        setFieldErrors(parsedErrors);
      } else if (data?.field === "email") {
        setFieldErrors({ email: error.message || "E-mail inválido." });
      } else {
        setAuthError(
          error.message || "Não foi possível realizar a operação."
        );
      }
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");

    setToken("");
    setUserName("");

    showNotification("Sessão encerrada", "Você saiu da sua conta.");
  }

  return {
    authOpen,
    setAuthOpen,
    authMode,
    setAuthMode,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    authError,
    fieldErrors,
    authLoading,
    token,
    userName,
    isAuthenticated,
    clearAuthErrors,
    handleAuth,
    handleLogout,
  };
}
