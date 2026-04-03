import crypto from "crypto";

/**
 * MoMo Wallet Payment Integration
 *
 * Docs: https://developers.momo.vn/#/docs/en/aiov2/?id=payment-method
 *
 * SANDBOX MODE (default when MOMO_PARTNER_CODE is not set):
 *   Redirects to /sandbox/momo — a local test page that simulates
 *   the MoMo payment UI with Approve / Cancel buttons.
 *   No credentials needed. Order is marked 'paid' via internal API on approval.
 *
 * PRODUCTION MODE:
 *   Set all MOMO_* variables in .env.local to activate real payments.
 *   Test env: MOMO_API_ENDPOINT=https://test-payment.momo.vn
 *   Prod env: MOMO_API_ENDPOINT=https://payment.momo.vn
 */

const MOMO_API =
  process.env.MOMO_API_ENDPOINT ?? "https://test-payment.momo.vn";
const REQUEST_TYPE = "payWithMethod";

export interface MoMoPaymentParams {
  orderId: string;      // Unique order UUID
  amount: number;       // Amount in VND
  orderInfo: string;    // Description shown to customer in MoMo app
  redirectUrl: string;  // Where MoMo redirects after payment
  ipnUrl: string;       // Webhook URL for IPN notification
  extraData?: string;   // Additional data (base64 encoded)
}

export interface MoMoPaymentResult {
  payUrl: string;
  shortLink: string;
  deeplink?: string;
  orderId: string;
  requestId: string;
  resultCode: number;
  message: string;
  isSandbox: boolean;
}

function isSandbox(): boolean {
  return !process.env.MOMO_PARTNER_CODE;
}

/**
 * Initiate a MoMo payment.
 * In sandbox mode: returns a local /sandbox/momo URL.
 * In production: signs and calls the real MoMo API.
 */
export async function createMoMoPayment(
  params: MoMoPaymentParams
): Promise<MoMoPaymentResult> {
  if (isSandbox()) {
    return createMoMoSandboxPayment(params);
  }
  return createMoMoProductionPayment(params);
}

/**
 * Sandbox: build a URL to the local MoMo simulator page.
 * The simulator lets you approve or cancel without any real MoMo credentials.
 */
function createMoMoSandboxPayment(
  params: MoMoPaymentParams
): MoMoPaymentResult {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const sandboxUrl =
    `${appUrl}/sandbox/momo` +
    `?orderId=${encodeURIComponent(params.orderId)}` +
    `&amount=${params.amount}` +
    `&orderInfo=${encodeURIComponent(params.orderInfo)}` +
    `&redirectUrl=${encodeURIComponent(params.redirectUrl)}`;

  return {
    payUrl: sandboxUrl,
    shortLink: sandboxUrl,
    deeplink: sandboxUrl,
    orderId: params.orderId,
    requestId: `SANDBOX-${Date.now()}`,
    resultCode: 0,
    message: "Sandbox mode — no real payment processed",
    isSandbox: true,
  };
}

/**
 * Production: sign and call the real MoMo API.
 */
async function createMoMoProductionPayment(
  params: MoMoPaymentParams
): Promise<MoMoPaymentResult> {
  const partnerCode = process.env.MOMO_PARTNER_CODE!;
  const accessKey = process.env.MOMO_ACCESS_KEY!;
  const secretKey = process.env.MOMO_SECRET_KEY!;

  const requestId = `${params.orderId}-${Date.now()}`;
  const amount = params.amount.toString();
  const extraData = params.extraData ?? "";

  const rawSignature = [
    `accessKey=${accessKey}`,
    `amount=${amount}`,
    `extraData=${extraData}`,
    `ipnUrl=${params.ipnUrl}`,
    `orderId=${params.orderId}`,
    `orderInfo=${params.orderInfo}`,
    `partnerCode=${partnerCode}`,
    `redirectUrl=${params.redirectUrl}`,
    `requestId=${requestId}`,
    `requestType=${REQUEST_TYPE}`,
  ].join("&");

  const signature = crypto
    .createHmac("sha256", secretKey)
    .update(rawSignature)
    .digest("hex");

  const requestBody = {
    partnerCode,
    accessKey,
    requestId,
    amount,
    orderId: params.orderId,
    orderInfo: params.orderInfo,
    redirectUrl: params.redirectUrl,
    ipnUrl: params.ipnUrl,
    requestType: REQUEST_TYPE,
    extraData,
    lang: "vi",
    signature,
  };

  const response = await fetch(`${MOMO_API}/v2/gateway/api/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`MoMo API error: ${err}`);
  }

  const data = await response.json();

  if (data.resultCode !== 0) {
    throw new Error(`MoMo error ${data.resultCode}: ${data.message}`);
  }

  return {
    payUrl: data.payUrl,
    shortLink: data.shortLink,
    deeplink: data.deeplink,
    orderId: data.orderId,
    requestId: data.requestId,
    resultCode: data.resultCode,
    message: data.message,
    isSandbox: false,
  };
}

/**
 * Verify a MoMo IPN webhook signature (HMAC-SHA256).
 * Returns true in sandbox mode (no secret key configured).
 */
export function verifyMoMoIPN(body: Record<string, string>): boolean {
  if (isSandbox()) return true;

  const secretKey = process.env.MOMO_SECRET_KEY!;
  const accessKey = process.env.MOMO_ACCESS_KEY!;

  const {
    partnerCode,
    orderId,
    requestId,
    amount,
    orderInfo,
    orderType,
    transId,
    resultCode,
    message,
    payType,
    responseTime,
    extraData,
    signature: receivedSignature,
  } = body;

  const rawSignature = [
    `accessKey=${accessKey}`,
    `amount=${amount}`,
    `extraData=${extraData}`,
    `message=${message}`,
    `orderId=${orderId}`,
    `orderInfo=${orderInfo}`,
    `orderType=${orderType}`,
    `partnerCode=${partnerCode}`,
    `payType=${payType}`,
    `requestId=${requestId}`,
    `responseTime=${responseTime}`,
    `resultCode=${resultCode}`,
    `transId=${transId}`,
  ].join("&");

  const expected = crypto
    .createHmac("sha256", secretKey)
    .update(rawSignature)
    .digest("hex");

  return expected === receivedSignature;
}
