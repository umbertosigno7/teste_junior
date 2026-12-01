import { Router } from "express";
import { prisma } from "../database.js";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import {
  createPayment,
  getPaymentById,
  simulatePaymentAction,
} from "../services/payment.service.js";

const router = Router();

async function restoreOrderStock(
  tx: Prisma.TransactionClient,
  items: { productId: string; quantity: number }[],
) {
  for (const item of items) {
    await tx.product.update({
      where: {
        id: item.productId,
      },
      data: {
        stock: {
          increment: item.quantity,
        },
      },
    });
  }
}

const orderSchema = z
  .object({
    items: z
      .array(
        z.object({
          productId: z.string().uuid(),
          quantity: z.number().int().positive(),
        }),
      )
      .min(1),
  })
  .refine(
    (data) =>
      new Set(data.items.map((item) => item.productId)).size ===
      data.items.length,
    { message: "Não repita produtos no pedido." },
  );

router.post("/", authenticateToken, async (req, res) => {
  try {
    const validation = orderSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Dados inválidos.",
        errors: validation.error.flatten(),
      });
    }

    const userId = res.locals.userId;
    const { items } = validation.data;

    const order = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: {
          id: {
            in: items.map((item) => item.productId),
          },
        },
      });

      if (products.length !== items.length) {
        const error = new Error("Um ou mais produtos não foram encontrados.");
        (error as Error & { statusCode: number }).statusCode = 404;
        throw error;
      }

      let total = new Prisma.Decimal(0);

      const orderItems = items.map((item) => {
        const product = products.find((p) => p.id === item.productId)!;

        if (product.stock < item.quantity) {
          const error = new Error(`Estoque insuficiente para ${product.name}.`);
          (error as Error & { statusCode: number }).statusCode = 400;
          throw error;
        }

        total = total.add(product.price.mul(item.quantity));

        return {
          productId: product.id,
          quantity: item.quantity,
          unitPrice: product.price,
        };
      });

      // Baixa o estoque de cada produto de forma atômica.
      for (const item of items) {
        const result = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: {
              gte: item.quantity,
            },
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        if (result.count !== 1) {
          const error = new Error(
            "Estoque insuficiente. Atualize seu carrinho e tente novamente.",
          );
          (error as Error & { statusCode: number }).statusCode = 400;
          throw error;
        }
      }

      // Cria o pedido dentro da mesma transação.
      return tx.order.create({
        data: {
          userId,
          total,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });

    return res.status(201).json(order);
  } catch (error) {
    console.error(error);

    const statusCode =
      error instanceof Error &&
      "statusCode" in error &&
      typeof error.statusCode === "number"
        ? error.statusCode
        : 500;

    return res.status(statusCode).json({
      message:
        error instanceof Error && statusCode !== 500
          ? error.message
          : "Erro ao criar pedido.",
    });
  }
});

router.get("/", authenticateToken, async (_req, res) => {
  try {
    const userId = res.locals.userId;

    const orders = await prisma.order.findMany({
      where: {
        userId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json(orders);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Erro ao buscar pedidos.",
    });
  }
});

router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const userId = res.locals.userId;
    const id = String(req.params.id);

    const order = await prisma.order.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        transaction: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Pedido não encontrado.",
      });
    }

    return res.status(200).json(order);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Erro ao buscar pedido.",
    });
  }
});

router.post("/:id/payment", authenticateToken, async (req, res) => {
  let reservedTransactionId: string | null = null;

  try {
    const userId = res.locals.userId;
    const id = String(req.params.id);

    const order = await prisma.order.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        transaction: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Pedido não encontrado.",
      });
    }

    if (order.transaction) {
      return res.status(409).json({
        message: "Este pedido já possui uma transação.",
      });
    }

    // Reserva a transação antes de chamar o gateway.
    const reservation = await prisma.transaction.create({
      data: {
        orderId: order.id,
        amount: order.total,
        paymentMethod: "PIX",
        status: "CREATING",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });

    reservedTransactionId = reservation.id;

    let payment;

    try {
      payment = await createPayment({
        amount: Number(order.total),
        orderId: order.id,
        method: "pix",
      });
    } catch (error) {
      // Se o gateway falhar, libera a reserva.
      await prisma.transaction.delete({
        where: {
          id: reservation.id,
        },
      });

      reservedTransactionId = null;
      throw error;
    }

    // Atualiza a reserva com os dados do gateway.
    const transaction = await prisma.transaction.update({
      where: {
        id: reservation.id,
      },
      data: {
        externalId: payment.id,
        status: payment.status.toUpperCase(),
      },
    });

    return res.status(201).json({
      message: "Pagamento iniciado.",
      transaction,
      gateway: payment,
    });
  } catch (error) {
    console.error("Erro no pagamento:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "Este pedido já possui uma transação.",
      });
    }

    return res.status(500).json({
      message: "Erro ao iniciar pagamento.",
    });
  }
});

router.get("/:id/payment", authenticateToken, async (req, res) => {
  try {
    const userId = res.locals.userId;
    const id = String(req.params.id);

    const order = await prisma.order.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        transaction: true,
        items: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Pedido não encontrado.",
      });
    }

    if (!order.transaction) {
      return res.status(404).json({
        message: "Transação não encontrada.",
      });
    }

    const finalStatuses = ["PAID", "FAILED", "CANCELLED", "EXPIRED"];

    if (finalStatuses.includes(order.transaction.status)) {
      return res.status(200).json({
        message: "Pagamento já finalizado.",
        transaction: order.transaction,
        order,
      });
    }

    // Verifica se o pagamento pendente expirou.
    const now = new Date();

    if (
      order.transaction.status === "PENDING" &&
      order.transaction.expiresAt &&
      order.transaction.expiresAt <= now
    ) {
      const expired = await prisma.$transaction(async (tx) => {
        const transactionUpdate = await tx.transaction.updateMany({
          where: {
            id: order.transaction!.id,
            status: "PENDING",
            expiresAt: {
              lte: now,
            },
          },
          data: {
            status: "EXPIRED",
          },
        });

        if (transactionUpdate.count !== 1) {
          return null;
        }

        const updatedOrder = await tx.order.update({
          where: {
            id: order.id,
          },
          data: {
            status: "EXPIRED",
          },
        });

        await restoreOrderStock(tx, order.items);

        const updatedTransaction = await tx.transaction.findUnique({
          where: {
            id: order.transaction!.id,
          },
        });

        return {
          transaction: updatedTransaction,
          order: updatedOrder,
        };
      });

      if (expired) {
        return res.status(200).json({
          message: "Pagamento expirado. Estoque devolvido.",
          transaction: expired.transaction,
          order: expired.order,
        });
      }

      // Outra requisição pode ter finalizado o pagamento.
      const currentOrder = await prisma.order.findFirst({
        where: {
          id,
          userId,
        },
        include: {
          transaction: true,
        },
      });

      if (
        currentOrder?.transaction &&
        finalStatuses.includes(currentOrder.transaction.status)
      ) {
        return res.status(200).json({
          message: "Pagamento já finalizado.",
          transaction: currentOrder.transaction,
          order: currentOrder,
        });
      }
    }

    if (!order.transaction.externalId) {
      return res.status(400).json({
        message: "Transação não possui ID externo.",
      });
    }

    const payment = await getPaymentById(order.transaction.externalId);

    const statusByGateway: Record<string, string> = {
      pending: "PENDING",
      approved: "PAID",
      paid: "PAID",
      declined: "FAILED",
      failed: "FAILED",
      cancelled: "CANCELLED",
      canceled: "CANCELLED",
      expired: "EXPIRED",
    };

    const newStatus = statusByGateway[String(payment.status).toLowerCase()];

    if (!newStatus) {
      return res.status(502).json({
        message: "Status de pagamento desconhecido pelo sistema.",
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const transactionUpdate = await tx.transaction.updateMany({
        where: {
          id: order.transaction!.id,
          status: "PENDING",
        },
        data: {
          status: newStatus,
        },
      });

      if (transactionUpdate.count !== 1) {
        const currentOrder = await tx.order.findUnique({
          where: {
            id: order.id,
          },
          include: {
            transaction: true,
          },
        });

        return {
          transaction: currentOrder?.transaction,
          order: currentOrder,
          alreadyFinalized: true,
        };
      }

      const updatedOrder = await tx.order.update({
        where: {
          id: order.id,
        },
        data: {
          status: newStatus,
        },
      });

      if (["FAILED", "CANCELLED", "EXPIRED"].includes(newStatus)) {
        await restoreOrderStock(tx, order.items);
      }

      const updatedTransaction = await tx.transaction.findUnique({
        where: {
          id: order.transaction!.id,
        },
      });

      return {
        transaction: updatedTransaction,
        order: updatedOrder,
        alreadyFinalized: false,
      };
    });

    return res.status(200).json({
      message: updated.alreadyFinalized
        ? "Pagamento já finalizado."
        : "Pagamento consultado com sucesso.",
      transaction: updated.transaction,
      order: updated.order,
      gateway: payment,
    });
  } catch (error) {
    console.error("Erro ao consultar pagamento:", error);

    return res.status(500).json({
      message: "Erro ao consultar pagamento.",
    });
  }
});

router.post(
  "/:id/payment/simulate/:action",
  authenticateToken,
  async (req, res) => {
    try {
      if (process.env.ENABLE_PAYMENT_SIMULATION !== "true") {
        return res.status(404).json({
          message: "Rota não encontrada.",
        });
      }

      const userId = res.locals.userId;
      const id = String(req.params.id);
      const action = String(req.params.action);

      const validActions = ["approve", "decline", "cancel", "expire"] as const;

      if (!validActions.includes(action as (typeof validActions)[number])) {
        return res.status(400).json({
          message: "Ação de simulação inválida.",
        });
      }

      const typedAction = action as (typeof validActions)[number];

      const order = await prisma.order.findFirst({
        where: {
          id,
          userId,
        },
        include: {
          transaction: true,
          items: true,
        },
      });

      if (!order || !order.transaction) {
        return res.status(404).json({
          message: "Pedido ou transação não encontrados.",
        });
      }

      if (!order.transaction.externalId) {
        return res.status(400).json({
          message: "Transação não possui ID externo.",
        });
      }

      if (order.transaction.status !== "PENDING") {
        return res.status(409).json({
          message: "Este pagamento já foi finalizado e não pode ser alterado.",
        });
      }

      const result = await simulatePaymentAction(
        order.transaction.externalId,
        typedAction,
      );

      const statusByAction = {
        approve: "PAID",
        decline: "FAILED",
        cancel: "CANCELLED",
        expire: "EXPIRED",
      };

      const newStatus = statusByAction[typedAction];

      const updated = await prisma.$transaction(async (tx) => {
        const transactionUpdate = await tx.transaction.updateMany({
          where: {
            id: order.transaction!.id,
            status: "PENDING",
          },
          data: {
            status: newStatus,
          },
        });

        if (transactionUpdate.count !== 1) {
          return null;
        }

        const updatedOrder = await tx.order.update({
          where: {
            id: order.id,
          },
          data: {
            status: newStatus,
          },
        });

        if (newStatus !== "PAID") {
          await restoreOrderStock(tx, order.items);
        }

        const updatedTransaction = await tx.transaction.findUnique({
          where: {
            id: order.transaction!.id,
          },
        });

        return {
          transaction: updatedTransaction,
          order: updatedOrder,
        };
      });

      if (!updated) {
        return res.status(409).json({
          message: "Este pagamento já foi finalizado e não pode ser alterado.",
        });
      }

      return res.status(200).json({
        message: "Simulação executada com sucesso.",
        transaction: updated.transaction,
        order: updated.order,
        gateway: result,
      });
    } catch (error) {
      console.error("Erro na simulação:", error);

      return res.status(500).json({
        message: "Erro ao executar simulação.",
      });
    }
  },
);

export default router;
