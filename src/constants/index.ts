export const API_URL = "http://localhost:3000/api";

export const CATEGORIES = ["Todos", "Chuteiras", "Camisas", "Shorts", "Bolas"];

export const PRODUCT_OPTIONS: Record<string, { sizes: string[]; colors: string[] }> = {
  Chuteiras: {
    sizes: ["38", "39", "40", "41", "42", "43"],
    colors: ["Preto", "Branco", "Azul", "Vermelho"],
  },
  Camisas: {
    sizes: ["P", "M", "G", "GG"],
    colors: ["Preto", "Branco", "Azul", "Vermelho", "Verde"],
  },
  Shorts: {
    sizes: ["P", "M", "G", "GG"],
    colors: ["Preto", "Branco", "Azul", "Vermelho"],
  },
  Bolas: {
    sizes: ["Tamanho 4", "Tamanho 5"],
    colors: ["Branco", "Azul", "Amarelo", "Laranja"],
  },
};
