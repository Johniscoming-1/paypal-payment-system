import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

// Mock the PayPal integration
vi.mock("./paypal", () => ({
  createPayPalInvoice: vi.fn().mockResolvedValue({
    success: true,
    invoiceUrl: "https://paypal.com/invoice/test-123",
    invoiceId: "INV2-TEST-123",
  }),
}));

// Mock the database functions
vi.mock("./db", () => ({
  createPayment: vi.fn().mockResolvedValue([{ insertId: 1 }]),
  getPaymentById: vi.fn().mockResolvedValue({
    id: 1,
    amount: "10.00",
    paymentMethod: "paypal",
    status: "pending",
    payerName: "Test User",
    payerEmail: "test@example.com",
    transactionId: "INV2-TEST-123",
    paymentDetails: JSON.stringify({
      invoiceUrl: "https://paypal.com/invoice/test-123",
      invoiceId: "INV2-TEST-123",
    }),
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  getAllPayments: vi.fn().mockResolvedValue([
    {
      id: 1,
      amount: "10.00",
      paymentMethod: "paypal",
      status: "completed",
      payerName: "Test User 1",
      payerEmail: "test1@example.com",
      transactionId: "INV2-TEST-1",
      paymentDetails: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      amount: "20.00",
      paymentMethod: "alipay",
      status: "pending",
      payerName: "Test User 2",
      payerEmail: "test2@example.com",
      transactionId: null,
      paymentDetails: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  updatePaymentStatus: vi.fn().mockResolvedValue(undefined),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
}));

function createPublicContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

function createAdminContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

function createUserContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

describe("payment.create", () => {
  it("creates a PayPal payment successfully", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.payment.create({
      amount: 10.0,
      paymentMethod: "paypal",
      payerName: "Test User",
      payerEmail: "test@example.com",
    });

    expect(result.success).toBe(true);
    expect(result.paymentMethod).toBe("paypal");
    expect(result.paymentUrl).toBe("https://paypal.com/invoice/test-123");
    expect(result.paymentId).toBe(1);
  });

  it("creates an Alipay payment successfully", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.payment.create({
      amount: 20.0,
      paymentMethod: "alipay",
      payerName: "Test User",
      payerEmail: "test@example.com",
    });

    expect(result.success).toBe(true);
    expect(result.paymentMethod).toBe("alipay");
    expect(result.paymentUrl).toContain("alipay.com");
    expect(result.qrCodeData).toBeDefined();
  });

  it("rejects payment with invalid amount", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.payment.create({
        amount: -10,
        paymentMethod: "paypal",
        payerEmail: "test@example.com",
      })
    ).rejects.toThrow();
  });
});

describe("payment.getById", () => {
  it("retrieves payment by ID", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.payment.getById({ id: 1 });

    expect(result).toBeDefined();
    expect(result.id).toBe(1);
    expect(result.amount).toBe("10.00");
    expect(result.paymentMethod).toBe("paypal");
  });
});

describe("payment.list", () => {
  it("allows admin to list all payments", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.payment.list();

    expect(result).toHaveLength(2);
    expect(result[0]?.paymentMethod).toBe("paypal");
    expect(result[1]?.paymentMethod).toBe("alipay");
  });

  it("allows admin to filter payments by method", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.payment.list({ paymentMethod: "paypal" });

    // Filter is applied in the router, so only PayPal payments are returned
    expect(result.length).toBeGreaterThanOrEqual(0);
    result.forEach((payment) => {
      expect(payment.paymentMethod).toBe("paypal");
    });
  });

  it("denies access to non-admin users", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.payment.list()).rejects.toThrow("Admin access required");
  });

  it("denies access to unauthenticated users", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.payment.list()).rejects.toThrow();
  });
});

describe("payment.updateStatus", () => {
  it("allows admin to update payment status", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.payment.updateStatus({
      id: 1,
      status: "completed",
    });

    expect(result.success).toBe(true);
  });

  it("denies access to non-admin users", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.payment.updateStatus({ id: 1, status: "completed" })
    ).rejects.toThrow("Admin access required");
  });
});
