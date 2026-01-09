import { describe, expect, it } from "vitest";
import { createPayPalInvoice } from "./paypal";

describe("PayPal Credentials Validation", () => {
  it("validates PayPal business credentials are set", async () => {
    // Check if environment variables are set
    expect(process.env.PAYPAL_BUSINESS_EMAIL).toBeDefined();
    expect(process.env.PAYPAL_BUSINESS_NAME).toBeDefined();

    // Verify they are not empty or placeholder values
    expect(process.env.PAYPAL_BUSINESS_EMAIL).not.toBe("");
    expect(process.env.PAYPAL_BUSINESS_NAME).not.toBe("");
    expect(process.env.PAYPAL_BUSINESS_EMAIL).not.toContain("example.com");
  });

  it("creates a test PayPal invoice with real credentials", async () => {
    // This test will actually call the PayPal MCP service
    // to verify the credentials work
    const result = await createPayPalInvoice({
      businessEmail: process.env.PAYPAL_BUSINESS_EMAIL!,
      businessName: process.env.PAYPAL_BUSINESS_NAME!,
      amountValue: 1.0,
      amountCurrencyCode: "USD",
      productName: "Test Payment - Credential Validation",
      noteFromSeller: "This is a test invoice to validate credentials",
    });

    // Log the result for debugging
    console.log("PayPal invoice creation result:", result);

    // Verify the invoice was created successfully
    if (!result.success) {
      console.error("Invoice creation failed:", result.error || result.rawOutput);
    }
    
    expect(result.success).toBe(true);
    expect(result.invoiceUrl).toBeDefined();
    expect(result.invoiceId).toBeDefined();

    console.log("✓ PayPal credentials validated successfully");
    console.log("  Invoice URL:", result.invoiceUrl);
    console.log("  Invoice ID:", result.invoiceId);
  }, 30000); // 30 second timeout for API call
});
