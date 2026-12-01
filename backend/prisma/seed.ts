
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    name: "Nike Mercurial Vapor 16",
    description: "Chuteira de alta performance para velocidade e precisão.",
    price: 699.90,
    stock: 15,
    category: "Chuteiras",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Nike+Mercurial",
  },
  {
    name: "Adidas Predator Elite",
    description: "Chuteira desenvolvida para controle e precisão nos passes.",
    price: 849.90,
    stock: 12,
    category: "Chuteiras",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Adidas+Predator",
  },
  {
    name: "Nike Phantom GX",
    description: "Chuteira com foco em controle de bola e agilidade.",
    price: 759.90,
    stock: 10,
    category: "Chuteiras",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Nike+Phantom",
  },
  {
    name: "Adidas Copa Pure",
    description: "Conforto e toque preciso para jogadores técnicos.",
    price: 599.90,
    stock: 8,
    category: "Chuteiras",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Adidas+Copa",
  },
  {
    name: "Puma Future Ultimate",
    description: "Chuteira leve para mudanças rápidas de direção.",
    price: 729.90,
    stock: 9,
    category: "Chuteiras",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Puma+Future",
  },
  {
    name: "Camisa Brasil 2026",
    description: "Camisa inspirada na seleção brasileira.",
    price: 299.90,
    stock: 20,
    category: "Camisas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Brasil+2026",
  },
  {
    name: "Camisa Real Madrid",
    description: "Camisa inspirada no uniforme do Real Madrid.",
    price: 349.90,
    stock: 15,
    category: "Camisas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Real+Madrid",
  },
  {
    name: "Camisa Barcelona",
    description: "Camisa inspirada no uniforme do Barcelona.",
    price: 349.90,
    stock: 15,
    category: "Camisas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Barcelona",
  },
  {
    name: "Camisa Manchester City",
    description: "Camisa inspirada no uniforme do Manchester City.",
    price: 329.90,
    stock: 12,
    category: "Camisas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Man+City",
  },
  {
    name: "Camisa Argentina",
    description: "Camisa inspirada na seleção argentina.",
    price: 299.90,
    stock: 18,
    category: "Camisas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Argentina",
  },
  {
    name: "Short Nike Dri-FIT",
    description: "Short esportivo leve com tecnologia de absorção de suor.",
    price: 129.90,
    stock: 25,
    category: "Shorts",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Nike+Dri+FIT",
  },
  {
    name: "Short Adidas Tiro",
    description: "Short de futebol confortável para treinos e partidas.",
    price: 119.90,
    stock: 20,
    category: "Shorts",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Adidas+Tiro",
  },
  {
    name: "Short Puma Team",
    description: "Short esportivo com tecido leve e confortável.",
    price: 99.90,
    stock: 18,
    category: "Shorts",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Puma+Team",
  },
  {
    name: "Short Nike Academy",
    description: "Short para atividades esportivas e treinamento.",
    price: 109.90,
    stock: 22,
    category: "Shorts",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Nike+Academy",
  },
  {
    name: "Short Adidas Entrada",
    description: "Short básico para prática de futebol.",
    price: 89.90,
    stock: 16,
    category: "Shorts",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Adidas+Entrada",
  },
  {
    name: "Bola Adidas UCL",
    description: "Bola inspirada no design da UEFA Champions League.",
    price: 249.90,
    stock: 12,
    category: "Bolas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Adidas+UCL",
  },
  {
    name: "Bola Nike Academy",
    description: "Bola de futebol para treinos e partidas.",
    price: 179.90,
    stock: 15,
    category: "Bolas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Nike+Academy",
  },
  {
    name: "Bola Puma Orbita",
    description: "Bola com design moderno para jogos e treinamentos.",
    price: 199.90,
    stock: 10,
    category: "Bolas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Puma+Orbita",
  },
  {
    name: "Bola Adidas Trionda",
    description: "Bola inspirada no futebol internacional.",
    price: 229.90,
    stock: 8,
    category: "Bolas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Adidas+Trionda",
  },
  {
    name: "Bola Nike Pitch",
    description: "Bola resistente para atividades esportivas.",
    price: 139.90,
    stock: 20,
    category: "Bolas",
    imageUrl: "https://placehold.co/600x600/eeeeee/222222?text=Nike+Pitch",
  },
];

async function main() {
  for (const product of products) {
    const existingProduct = await prisma.product.findFirst({
      where: {
        name: product.name,
      },
    });

    if (existingProduct) {
      await prisma.product.update({
        where: {
          id: existingProduct.id,
        },
        data: product,
      });
    } else {
      await prisma.product.create({
        data: product,
      });
    }
  }

  console.log(`${products.length} produtos cadastrados/atualizados.`);
}

main()
  .catch((error) => {
    console.error("Erro ao cadastrar produtos:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
