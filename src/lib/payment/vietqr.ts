/**
 * VietQR Payment Integration
 *
 * Docs: https://www.vietqr.io/portal-service/documents
 *
 * SANDBOX MODE (default when no API key set):
 *   Uses VietQR's free static image URL — generates a real, scannable QR
 *   without any authentication. Set VIETQR_BANK_ID, VIETQR_ACCOUNT_NO,
 *   VIETQR_ACCOUNT_NAME in .env.local and it works immediately.
 *
 * PRODUCTION MODE:
 *   Set VIETQR_CLIENT_ID + VIETQR_API_KEY to switch to the dynamic API
 *   which supports additional features (QR validation, analytics).
 */

const VIETQR_API = "https://api.vietqr.io/v2";
const VIETQR_IMG = "https://img.vietqr.io/image";

export interface VietQRParams {
  amount: number;       // Amount in VND
  addInfo: string;      // Payment description (e.g. order number)
  accountName?: string; // Override default account name
}

export interface VietQRResult {
  qrDataURL: string;    // URL or base64 of QR image — use directly in <img src>
  qrCode: string;       // Raw QR string
  bankCode: string;
  bankName: string;
  isSandbox: boolean;
}

function isSandbox(): boolean {
  return !process.env.VIETQR_CLIENT_ID;
}

/**
 * Generate a dynamic VietQR code for a given order amount.
 *
 * In sandbox mode: returns a static VietQR image URL (free, no auth needed).
 * In production mode: calls the VietQR API to get a dynamic QR with analytics.
 */
export async function generateVietQR(params: VietQRParams): Promise<VietQRResult> {
  if (isSandbox()) {
    return generateVietQRSandbox(params);
  }
  return generateVietQRProduction(params);
}

/**
 * Sandbox: use VietQR's free static image generator.
 * URL format: https://img.vietqr.io/image/{bankId}-{accountNo}-{template}.png
 * No API key required. Generates a real, scannable bank transfer QR.
 */
function generateVietQRSandbox(params: VietQRParams): VietQRResult {
  const bankId = process.env.VIETQR_BANK_ID || "MB";
  const accountNo = process.env.VIETQR_ACCOUNT_NO || "0000000000";
  const accountName =
    params.accountName ?? process.env.VIETQR_ACCOUNT_NAME ?? "THE JADE NARRATIVE";

  const qrUrl =
    `${VIETQR_IMG}/${bankId}-${accountNo}-compact.png` +
    `?amount=${params.amount}` +
    `&addInfo=${encodeURIComponent(params.addInfo)}` +
    `&accountName=${encodeURIComponent(accountName)}`;

  return {
    qrDataURL: qrUrl,
    qrCode: `${bankId}|${accountNo}|${params.amount}|${params.addInfo}`,
    bankCode: bankId,
    bankName: `[SANDBOX] ${bankId}`,
    isSandbox: true,
  };
}

/**
 * Production: call the VietQR API v2 for a dynamic QR with full features.
 */
async function generateVietQRProduction(params: VietQRParams): Promise<VietQRResult> {
  const bankId = process.env.VIETQR_BANK_ID!;
  const accountNo = process.env.VIETQR_ACCOUNT_NO!;
  const accountName = params.accountName ?? process.env.VIETQR_ACCOUNT_NAME!;
  const clientId = process.env.VIETQR_CLIENT_ID!;
  const apiKey = process.env.VIETQR_API_KEY!;

  const response = await fetch(`${VIETQR_API}/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-client-id": clientId,
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      accountNo,
      accountName,
      acqId: bankId,
      amount: params.amount,
      addInfo: params.addInfo,
      format: "compact",
      template: "compact",
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`VietQR API error: ${err}`);
  }

  const data = await response.json();

  if (data.code !== "00") {
    throw new Error(`VietQR error: ${data.desc}`);
  }

  return {
    qrDataURL: data.data?.qrDataURL ?? "",
    qrCode: data.data?.qrCode ?? "",
    bankCode: data.data?.bankCode ?? bankId,
    bankName: data.data?.bankName ?? "",
    isSandbox: false,
  };
}

/**
 * Verify a VietQR webhook signature (HMAC-SHA256).
 */
export function verifyVietQRWebhook(body: string, signature: string): boolean {
  if (!process.env.VIETQR_WEBHOOK_SECRET) return true; // Skip in sandbox
  const crypto = require("crypto");
  const expected = crypto
    .createHmac("sha256", process.env.VIETQR_WEBHOOK_SECRET)
    .update(body)
    .digest("hex");
  return expected === signature;
}
