/**
 * Runtime-agnostic TypeScript client for the
 * {@link https://wata.pro | WATA} payment gateway API.
 *
 * Works with **Node.js 18+**, **Bun**, and **Deno**.
 * Zero dependencies — uses the global `fetch` and `Web Crypto` APIs.
 *
 * @example
 * ```ts
 * import { WataPayApi } from "wata-pay";
 *
 * const api = new WataPayApi("your-bearer-token");
 *
 * const link = await api.createLink({
 *   amount: 1500,
 *   currency: "RUB",
 *   orderId: "order-42",
 * });
 *
 * console.log(link.url);
 * ```
 *
 * @module
 */

export * from "./types.js";

import type {
  CreateLinkParams,
  CreateRefundParams,
  MaybePromise,
  PaginatedResponse,
  PaymentLink,
  PaymentLinkListItem,
  PublicKeyResponse,
  RefundResponse,
  SearchLinksParams,
  SearchTransactionsParams,
  Transaction,
  WataErrorBody,
  WebhookEvent,
  WebhookPayload,
} from "./types.js";

import { verifyWebhookSignature } from "./signature.js";
export { verifyWebhookSignature } from "./signature.js";

import { WataApiError } from "./error.js";
export { WataApiError } from "./error.js";

/** WATA API environment. */
export type WataNetwork = "production" | "sandbox";

const BASE_URLS: Record<WataNetwork, string> = {
  production: "https://api.wata.pro",
  sandbox: "https://api-sandbox.wata.pro",
};

type WebhookHandlerFn = (payload: WebhookPayload) => MaybePromise<void>;

function resolveWebhookEvent(payload: WebhookPayload): WebhookEvent {
  if (payload.kind === "Refund") {
    return "refund";
  }

  if (payload.transactionStatus === "Created") {
    return "pre_payment";
  }

  return "post_payment";
}

/**
 * WATA Payment Gateway API client.
 *
 * Uses the global `fetch` API — compatible with Node.js 18+, Bun, and Deno.
 *
 * @example
 * ```ts
 * const api = new WataPayApi("your-token");
 * const link = await api.createLink({ amount: 1000, currency: "RUB" });
 * ```
 */
export class WataPayApi {
  private readonly baseUrl: string;
  private readonly token: string;

  private readonly handlers: Map<WebhookEvent, WebhookHandlerFn[]> = new Map();

  private cachedPublicKey: string | null = null;

  /**
   * @param token   Bearer token issued in the WATA merchant dashboard.
   * @param network API environment. Defaults to `"production"`.
   */
  constructor(token: string, network: WataNetwork = "production") {
    this.token = token;
    this.baseUrl = BASE_URLS[network];
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    body?: unknown,
    query?: Record<string, unknown>,
  ): Promise<T> {
    let url = `${this.baseUrl}${path}`;

    if (query) {
      const params = new URLSearchParams();

      for (const [key, value] of Object.entries(query)) {
        if (value === undefined || value === null) {
          continue;
        }

        if (Array.isArray(value)) {
          for (const item of value) {
            params.append(key, String(item));
          }
        } else {
          params.append(key, String(value));
        }
      }

      const qs = params.toString();

      if (qs) {
        url += `?${qs}`;
      }
    }

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    if (!response.ok) {
      const errorBody = (await response.json()) as WataErrorBody;
      throw new WataApiError(response.status, errorBody);
    }

    return response.json() as Promise<T>;
  }

  private async resolvePublicKey(): Promise<string> {
    if (!this.cachedPublicKey) {
      const response = await this.getPublicKey();
      this.cachedPublicKey = response.value;
    }

    return this.cachedPublicKey;
  }

  /**
   * Creates a new payment link.
   *
   * @param params Payment link parameters.
   * @returns The created payment link.
   */
  createLink(params: CreateLinkParams): Promise<PaymentLink> {
    return this.request<PaymentLink>("POST", "/api/h2h/links/", params);
  }

  /**
   * Retrieves a payment link by its identifier.
   *
   * @param id Payment link identifier.
   * @returns The payment link.
   */
  getLink(id: string): Promise<PaymentLink> {
    return this.request<PaymentLink>("GET", `/api/h2h/links/${id}`);
  }

  /**
   * Searches payment links with optional filters.
   *
   * @param params Optional filter and pagination parameters.
   * @returns Paginated list of payment link items.
   */
  getLinks(
    params?: SearchLinksParams,
  ): Promise<PaginatedResponse<PaymentLinkListItem>> {
    return this.request<PaginatedResponse<PaymentLinkListItem>>(
      "GET",
      "/api/h2h/links/",
      undefined,
      params as Record<string, unknown>,
    );
  }

  /**
   * Retrieves a transaction by its identifier.
   *
   * @param id Transaction identifier.
   * @returns The transaction.
   */
  getTransaction(id: string): Promise<Transaction> {
    return this.request<Transaction>("GET", `/api/h2h/transactions/${id}`);
  }

  /**
   * Searches transactions with optional filters.
   *
   * @param params Optional filter and pagination parameters.
   * @returns Paginated list of transactions.
   */
  getTransactions(
    params?: SearchTransactionsParams,
  ): Promise<PaginatedResponse<Transaction>> {
    return this.request<PaginatedResponse<Transaction>>(
      "GET",
      "/api/h2h/transactions/",
      undefined,
      params as Record<string, unknown>,
    );
  }

  /**
   * Creates a refund for a previously paid transaction.
   *
   * @param params Refund parameters including the original transaction identifier and amount.
   * @returns Refund transaction details.
   */
  createRefund(params: CreateRefundParams): Promise<RefundResponse> {
    return this.request<RefundResponse>(
      "POST",
      "/api/h2h/transactions/refunds",
      params,
    );
  }

  /**
   * Retrieves the RSA public key used to verify webhook signatures.
   *
   * @returns The public key response containing the PEM-encoded key.
   */
  getPublicKey(): Promise<PublicKeyResponse> {
    return this.request<PublicKeyResponse>("GET", "/api/h2h/public-key");
  }

  /**
   * Registers a handler for a specific webhook event type.
   *
   * Multiple handlers can be registered for the same event.
   *
   * @param event   The webhook event type to listen for.
   * @param handler Function called when the event is received.
   * @returns `this` for chaining.
   */
  on(event: WebhookEvent, handler: WebhookHandlerFn): this {
    const existing = this.handlers.get(event) ?? [];
    this.handlers.set(event, [...existing, handler]);
    return this;
  }

  /**
   * Validates an incoming webhook request and dispatches it to registered handlers.
   *
   * The public key is fetched automatically on the first call and cached for subsequent calls.
   *
   * @param rawBody   Raw request body string (must not be parsed or transformed).
   * @param signature Base64-encoded RSA-SHA512 signature from the `X-Signature` header.
   * @returns `true` if the signature is valid and handlers were called, `false` if the signature is invalid.
   */
  async handleWebhook(rawBody: string, signature: string): Promise<boolean> {
    const publicKey = await this.resolvePublicKey();
    const isValid = await verifyWebhookSignature(publicKey, signature, rawBody);

    if (!isValid) {
      return false;
    }

    const payload = JSON.parse(rawBody) as WebhookPayload;
    const event = resolveWebhookEvent(payload);
    const eventHandlers = this.handlers.get(event) ?? [];

    for (const handler of eventHandlers) {
      await handler(payload);
    }

    return true;
  }
}
