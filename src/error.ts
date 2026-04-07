import type { ValidationError, WataErrorBody } from "./types.js";

/**
 * Error thrown when the WATA API returns a non-2xx HTTP response.
 */
export class WataApiError extends Error {
	/** HTTP status code returned by the API. */
	readonly statusCode: number;

	/** Parsed error body from the API response. */
	readonly body: WataErrorBody;

	/**
	 * @param statusCode HTTP status code.
	 * @param body       Parsed error response body.
	 */
	constructor(statusCode: number, body: WataErrorBody) {
		super(body.error.message);
		this.name = "WataApiError";
		this.statusCode = statusCode;
		this.body = body;
	}

	/** Field-level validation errors, if any (typically present on 400 responses). */
	get validationErrors(): ValidationError[] {
		return this.body.error.data?.validationErrors ?? [];
	}

	/** Machine-readable error code (e.g. `"TRA_1001"`). */
	get code(): string | null {
		return this.body.error.code;
	}

	/** Additional error details provided by the API. */
	get details(): string | null {
		return this.body.error.details;
	}
}
