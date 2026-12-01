export function formatPrice(value: number | string): string {
  return Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatDate(value?: string): string {
  if (!value) return "Data indisponível";

  return new Date(value).toLocaleString("pt-BR");
}

export function getFirstName(name?: string): string {
  return name?.trim().split(" ")[0] || "Usuário";
}