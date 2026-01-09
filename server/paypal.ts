import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

interface CreateInvoiceParams {
  businessEmail: string;
  businessName: string;
  amountValue: number;
  amountCurrencyCode: string;
  productName: string;
  tax?: string;
  discount?: string;
  dueDate?: string;
  noteFromSeller?: string;
}

interface CreateInvoiceResult {
  success: boolean;
  invoiceUrl?: string;
  invoiceId?: string;
  error?: string;
  rawOutput?: string;
}

/**
 * Create a PayPal invoice using MCP CLI
 */
export async function createPayPalInvoice(
  params: CreateInvoiceParams
): Promise<CreateInvoiceResult> {
  try {
    const inputArgs = {
      business_email: params.businessEmail,
      business_name: params.businessName,
      amount_value: params.amountValue,
      amount_currency_code: params.amountCurrencyCode,
      product_name: params.productName,
      ...(params.tax && { tax: params.tax }),
      ...(params.discount && { discount: params.discount }),
      ...(params.dueDate && { due_date: params.dueDate }),
      ...(params.noteFromSeller && { note_from_seller: params.noteFromSeller }),
    };

    const inputJson = JSON.stringify(inputArgs);
    const command = `manus-mcp-cli tool call create_invoice --server paypal-for-business --input '${inputJson}'`;

    const { stdout, stderr } = await execAsync(command);

    if (stderr && !stderr.includes("Tool call completed")) {
      console.error("PayPal invoice creation stderr:", stderr);
    }

    // Parse the output to extract invoice URL
    const output = stdout.toString();
    
    // Look for invoice URL in the output
    const urlMatch = output.match(/https:\/\/[^\s"]+/);
    const invoiceUrl = urlMatch ? urlMatch[0] : undefined;

    // Look for invoice ID in the output
    const idMatch = output.match(/INV2-[A-Z0-9-]+/);
    const invoiceId = idMatch ? idMatch[0] : undefined;

    return {
      success: !!invoiceUrl,
      invoiceUrl,
      invoiceId,
      rawOutput: output,
    };
  } catch (error) {
    console.error("Error creating PayPal invoice:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

interface ListTransactionsParams {
  transactionId?: string;
  transactionStatus?: "D" | "P" | "S" | "V";
  startDate?: string;
  endDate?: string;
  pageSize?: number;
  page?: number;
}

/**
 * List PayPal transactions using MCP CLI
 */
export async function listPayPalTransactions(
  params?: ListTransactionsParams
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const inputArgs = {
      ...(params?.transactionId && { transaction_id: params.transactionId }),
      ...(params?.transactionStatus && {
        transaction_status: params.transactionStatus,
      }),
      ...(params?.startDate && { start_date: params.startDate }),
      ...(params?.endDate && { end_date: params.endDate }),
      ...(params?.pageSize && { page_size: params.pageSize }),
      ...(params?.page && { page: params.page }),
    };

    const inputJson = JSON.stringify(inputArgs);
    const command = `manus-mcp-cli tool call list_transactions --server paypal-for-business --input '${inputJson}'`;

    const { stdout, stderr } = await execAsync(command);

    if (stderr && !stderr.includes("Tool call completed")) {
      console.error("PayPal transactions list stderr:", stderr);
    }

    const output = stdout.toString();

    return {
      success: true,
      data: output,
    };
  } catch (error) {
    console.error("Error listing PayPal transactions:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
