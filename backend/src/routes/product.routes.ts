import { Router } from "express";
import { prisma } from "../database.js";
import { z } from "zod";
import { authenticateToken } from "../middlewares/auth.middleware.js";
const router = Router();

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(5),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  category: z.string().min(2),
  imageUrl: z.string().url().optional(),
});

router.post("/", authenticateToken, async (req, res) => {
  try {
    const validation = productSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Dados inválidos.",
        errors: validation.error.flatten(),
      });
    }

    const { name, description, price, stock, category, imageUrl } =
      validation.data;

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price,
        stock,
        category,
        imageUrl,
      },
    });

    return res.status(201).json(product);
  } catch (error) {
    return res.status(500).json({
      message: "Erro ao cadastrar produto.",
    });
  }
});

router.get("/", async (_req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({
      message: "Erro ao buscar produtos.",
    });
  }
});

router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const id = String(req.params.id);

    const product = await prisma.product.findUnique({
      where: {
        id: id,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Produto não encontrado.",
      });
    }

    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({
      message: "Erro ao buscar produto.",
    });
  }
});

router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const id = String(req.params.id);

    const validation = productSchema.partial().safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Dados inválidos.",
        errors: validation.error.flatten(),
      });
    }

    const product = await prisma.product.update({
      where: { id },
      data: validation.data,
    });

    return res.status(200).json(product);
  } catch (error) {
    return res.status(404).json({
      message: "Produto não encontrado.",
    });
  }
});

router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const id = String(req.params.id);

    await prisma.product.delete({
      where: { id },
    });

    return res.status(200).json({
      message: "Produto excluído com sucesso.",
    });
  } catch (error) {
    return res.status(404).json({
      message: "Produto não encontrado.",
    });
  }
});

export default router;
