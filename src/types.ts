/** Supported payment currency codes. */
export type Currency = "RUB" | "EUR" | "USD";

/** Payment link usage type. `OneTime` — single-use link. `ManyTime` — reusable link. */
export type LinkType = "OneTime" | "ManyTime";

/** Payment link lifecycle status. */
export type LinkStatus = "Opened" | "Closed";

/** Transaction processing status. */
export type TransactionStatus = "Created" | "Pending" | "Paid" | "Declined";

/** Payment method used for a transaction. */
export type TransactionType = "CardCrypto" | "SBP" | "TPay" | "SberPay";

/** Indicates whether a transaction is an original payment or a refund. */
export type TransactionKind = "Payment" | "Refund";

/** Fields available for sorting payment links. Append `desc` suffix for descending order. */
export type LinkSortingField = "orderId" | "creationTime" | "amount";

/** Sort expression for payment link queries. */
export type LinkSorting = LinkSortingField | `${LinkSortingField}desc`;

/** Fields available for sorting transactions. Append `desc` suffix for descending order. */
export type TransactionSortingField = "amount" | "creationTime";

/** Sort expression for transaction queries. */
export type TransactionSorting =
	| TransactionSortingField
	| `${TransactionSortingField}desc`;

/** Identifies the payer in a transaction. */
export interface PayerData {
	/** Unique payer identifier. */
	payerId: string;
}

/** Paginated list response. */
export interface PaginatedResponse<T> {
	/** Items on the current page. */
	items: T[];
	/** Total number of items across all pages. */
	totalCount: number;
}

/** Parameters for creating a payment link. */
export interface CreateLinkParams {
	/** Payment amount. */
	amount: number;
	/** Payment currency. */
	currency: Currency;
	/** Link usage type. Defaults to `OneTime`. */
	type?: LinkType;
	/** Human-readable payment description shown to the payer. */
	description?: string;
	/** Your internal order identifier. */
	orderId?: string;
	/** URL to redirect the payer to on successful payment. */
	successRedirectUrl?: string;
	/** URL to redirect the payer to on failed payment. */
	failRedirectUrl?: string;
	/** ISO 8601 datetime after which the link expires. */
	expirationDateTime?: string;
	/** Whether the payer can enter an arbitrary amount. */
	isArbitraryAmountAllowed?: boolean;
	/** Preset amount options offered to the payer (used with `isArbitraryAmountAllowed`). */
	arbitraryAmountPrompts?: number[];
}

/** Query parameters for searching payment links. */
export interface SearchLinksParams {
	/** Minimum payment amount filter. */
	amountFrom?: number;
	/** Maximum payment amount filter. */
	amountTo?: number;
	/** ISO 8601 start of creation time range. */
	creationTimeFrom?: string;
	/** ISO 8601 end of creation time range. */
	creationTimeTo?: string;
	/** Filter by your internal order identifier. */
	orderId?: string;
	/** Filter by currency. */
	currencies?: Currency;
	/** Filter by link status. */
	statuses?: LinkStatus;
	/** Sort expression. */
	sorting?: LinkSorting;
	/** Number of items to skip (for pagination). */
	skipCount?: number;
	/** Maximum number of items to return. */
	maxResultCount?: number;
}

/** Full payment link object returned by create/get operations. */
export interface PaymentLink {
	/** Unique payment link identifier. */
	id: string;
	/** Link usage type. */
	type: LinkType;
	/** Payment amount. */
	amount: number;
	/** Payment currency. */
	currency: Currency;
	/** Current link status. */
	status: LinkStatus;
	/** Payment page URL to share with the payer. */
	url: string;
	/** Terminal display name. */
	terminalName: string;
	/** Terminal public identifier. */
	terminalPublicId: string;
	/** ISO 8601 creation timestamp. */
	creationTime: string;
	/** Your internal order identifier. */
	orderId: string | null;
	/** Payment description. */
	description: string | null;
	/** Redirect URL on success. */
	successRedirectUrl: string | null;
	/** Redirect URL on failure. */
	failRedirectUrl: string | null;
	/** ISO 8601 expiration timestamp. */
	expirationDateTime: string;
	/** Whether the payer can enter an arbitrary amount. */
	isArbitraryAmountAllowed: boolean;
	/** Preset amount options. */
	arbitraryAmountPrompts: number[];
}

/** Abbreviated payment link item returned in list responses. */
export interface PaymentLinkListItem {
	/** Unique payment link identifier. */
	id: string;
	/** Link usage type. */
	type: LinkType;
	/** Payment amount. */
	amount: number;
	/** Payment currency. */
	currency: Currency;
	/** Current link status. */
	status: LinkStatus;
	/** Payment page URL. */
	url: string;
	/** Terminal display name. */
	terminalName: string;
	/** Terminal public identifier. */
	terminalPublicId: string;
	/** ISO 8601 creation timestamp. */
	creationTime: string;
	/** Your internal order identifier. */
	orderId: string | null;
}

/** Query parameters for searching transactions. */
export interface SearchTransactionsParams {
	/** Filter by your internal order identifier. */
	orderId?: string;
	/** ISO 8601 start of creation time range. */
	creationTimeFrom?: string;
	/** ISO 8601 end of creation time range. */
	creationTimeTo?: string;
	/** Minimum amount filter. */
	amountFrom?: number;
	/** Maximum amount filter. */
	amountTo?: number;
	/** Filter by currency. */
	currencies?: Currency;
	/** Filter by payment link identifiers. */
	PaymentLinkIds?: string[];
	/** Filter by transaction status. */
	statuses?: TransactionStatus;
	/** Sort expression. */
	sorting?: TransactionSorting;
	/** Number of items to skip (for pagination). */
	skipCount?: number;
	/** Maximum number of items to return. */
	maxResultCount?: number;
}

/** Full transaction object. */
export interface Transaction {
	/** Unique transaction identifier. */
	id: string;
	/** Identifier of the original payment transaction (populated for refunds). */
	originalTransactionId: string | null;
	/** Terminal display name. */
	terminalName: string;
	/** Terminal public identifier. */
	terminalPublicId: string;
	/** Payment method used. */
	type: TransactionType;
	/** Whether this is a payment or refund. */
	kind: TransactionKind;
	/** Transaction amount. */
	amount: number;
	/** Transaction currency. */
	currency: Currency;
	/** Current transaction status. */
	status: TransactionStatus;
	/** Error code returned by the payment provider, if any. */
	errorCode: string | null;
	/** Human-readable error description, if any. */
	errorDescription: string | null;
	/** Your internal order identifier. */
	orderId: string | null;
	/** Order description. */
	orderDescription: string | null;
	/** ISO 8601 creation timestamp. */
	creationTime: string;
	/** ISO 8601 payment completion timestamp. */
	paymentTime: string | null;
	/** Total commission amount. */
	totalCommission: number;
	/** SBP payment link, present for SBP transactions. */
	sbpLink: string | null;
	/** Identifier of the associated payment link. */
	paymentLinkId: string;
	/** Payer identification data, if available. */
	payerData: PayerData | null;
}

/** Parameters for initiating a refund. */
export interface CreateRefundParams {
	/** Identifier of the original payment transaction to refund. */
	originalTransactionId: string;
	/** Amount to refund. Must not exceed the original transaction amount. */
	amount: number;
}

/** Response returned after creating a refund. */
export interface RefundResponse {
	/** Identifier of the original payment transaction. */
	originalTransactionId: string;
	/** Identifier of the newly created refund transaction. */
	transactionId: string;
	/** Current status of the refund transaction. */
	transactionStatus: TransactionStatus;
	/** Always `"Refund"`. */
	kind: "Refund";
	/** Error code if the refund failed. */
	errorCode: string | null;
	/** Human-readable error description if the refund failed. */
	errorDescription: string | null;
}

/** Response containing the RSA public key used for webhook signature verification. */
export interface PublicKeyResponse {
	/** PEM-encoded RSA public key. */
	value: string;
}

/** A single validation error for a specific field. */
export interface ValidationError {
	/** Human-readable validation error message. */
	message: string;
	/** Names of the fields that failed validation. */
	members: string[];
}

/** Error response body returned by the WATA API. */
export interface WataErrorBody {
	error: {
		/** Machine-readable error code (e.g. `"TRA_1001"`). */
		code: string | null;
		/** Human-readable error message. */
		message: string;
		/** Additional error details. */
		details: string | null;
		/** Validation error details, present on 400 responses. */
		data: {
			validationErrors: ValidationError[];
		} | null;
	};
}

/** Webhook event type. */
export type WebhookEvent = "pre_payment" | "post_payment" | "refund";

/** Payload delivered to your webhook endpoint by WATA. */
export interface WebhookPayload {
	/** Payment method type. */
	transactionType: TransactionType;
	/** Whether this event relates to a payment or refund. */
	kind: TransactionKind;
	/** Webhook notification identifier. */
	id: string;
	/** Transaction identifier. */
	transactionId: string;
	/** Identifier of the original payment transaction (for refund events). */
	originalTransactionId: string | null;
	/** Terminal public identifier. */
	terminalPublicId: string;
	/** Current transaction status at the time of notification. */
	transactionStatus: TransactionStatus;
	/** Error code, if the transaction failed. */
	errorCode: string | null;
	/** Human-readable error description, if the transaction failed. */
	errorDescription: string | null;
	/** Terminal display name. */
	terminalName: string;
	/** Transaction amount. */
	amount: number;
	/** Transaction currency. */
	currency: Currency;
	/** Your internal order identifier. */
	orderId: string | null;
	/** Order description. */
	orderDescription: string | null;
	/** Commission amount. */
	commission: number;
	/** ISO 8601 payment completion timestamp. */
	paymentTime: string | null;
	/** Payer email address, if available. */
	email: string | null;
	/** Identifier of the associated payment link. */
	paymentLinkId: string;
	/** Payer identification data, if available. */
	payerData: PayerData | null;
}

/** A value that may be synchronous or wrapped in a Promise. */
export type MaybePromise<T> = T | Promise<T>;
