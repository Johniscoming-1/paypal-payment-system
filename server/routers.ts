import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createPayment,
  getAllPayments,
  getPaymentById,
  updatePaymentStatus,
} from "./db";
import { createPayPalInvoice } from "./paypal";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  payment: router({
    // Create a new payment (public - anyone can pay)
    create: publicProcedure
      .input(
        z.object({
          amount: z.number().positive(),
          paymentMethod: z.enum(["paypal", "alipay"]),
          payerName: z.string().optional(),
          payerEmail: z.string().email().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Create payment record in database
        const result = await createPayment({
          amount: input.amount.toFixed(2),
          paymentMethod: input.paymentMethod,
          status: "pending",
          payerName: input.payerName || null,
          payerEmail: input.payerEmail || null,
        });

        const paymentId = Number(result[0].insertId);

        // For PayPal, create an invoice
        if (input.paymentMethod === "paypal") {
          const invoiceResult = await createPayPalInvoice({
            businessEmail: process.env.PAYPAL_BUSINESS_EMAIL || "sb-fhgxm34586854@business.example.com",
            businessName: process.env.PAYPAL_BUSINESS_NAME || "Payment System",
            amountValue: input.amount,
            amountCurrencyCode: "USD",
            productName: "Payment",
            noteFromSeller: `Payment ID: ${paymentId}`,
          });

          if (invoiceResult.success && invoiceResult.invoiceUrl) {
            await updatePaymentStatus(
              paymentId,
              "pending",
              invoiceResult.invoiceId,
              JSON.stringify({
                invoiceUrl: invoiceResult.invoiceUrl,
                invoiceId: invoiceResult.invoiceId,
              })
            );

            return {
              success: true,
              paymentId,
              paymentUrl: invoiceResult.invoiceUrl,
              paymentMethod: "paypal",
            };
          } else {
            await updatePaymentStatus(paymentId, "failed");
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Failed to create PayPal invoice",
            });
          }
        }

        // For Alipay, return QR code data (simplified - in production use real Alipay API)
        if (input.paymentMethod === "alipay") {
          // In a real implementation, you would call Alipay API here
          // For now, we'll return a placeholder
          const alipayUrl = `https://qr.alipay.com/payment?amount=${input.amount}&id=${paymentId}`;
          
          await updatePaymentStatus(
            paymentId,
            "pending",
            undefined,
            JSON.stringify({
              alipayUrl,
              qrCodeData: alipayUrl,
            })
          );

          return {
            success: true,
            paymentId,
            paymentUrl: alipayUrl,
            qrCodeData: alipayUrl,
            paymentMethod: "alipay",
          };
        }

        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid payment method",
        });
      }),

    // Get payment by ID (public - for checking status)
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const payment = await getPaymentById(input.id);
        if (!payment) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Payment not found",
          });
        }
        return payment;
      }),

    // List all payments (admin only)
    list: adminProcedure
      .input(
        z
          .object({
            paymentMethod: z.enum(["paypal", "alipay"]).optional(),
          })
          .optional()
      )
      .query(async ({ input }) => {
        const allPayments = await getAllPayments();

        if (input?.paymentMethod) {
          return allPayments.filter(
            (p) => p.paymentMethod === input.paymentMethod
          );
        }

        return allPayments;
      }),

    // Update payment status (admin only - for manual updates)
    updateStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "completed", "failed", "cancelled"]),
        })
      )
      .mutation(async ({ input }) => {
        await updatePaymentStatus(input.id, input.status);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
