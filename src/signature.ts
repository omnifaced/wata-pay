/**
 * Verifies the RSA-SHA512 signature of an incoming WATA webhook request.
 *
 * Uses the Web Crypto API (`crypto.subtle`) — compatible with Node.js 18+, Bun, and Deno.
 *
 * @param publicKey PEM-encoded RSA public key returned by the WATA API public key endpoint.
 * @param signature Base64-encoded signature from the `X-Signature` webhook header.
 * @param rawBody   Raw webhook request body string (must not be parsed or transformed).
 * @returns `true` if the signature is valid, `false` otherwise.
 */
export async function verifyWebhookSignature(
	publicKey: string,
	signature: string,
	rawBody: string,
): Promise<boolean> {
	try {
		const pemBody = publicKey
			.replace(/-----BEGIN PUBLIC KEY-----/, "")
			.replace(/-----END PUBLIC KEY-----/, "")
			.replace(/\s/g, "");

		const binaryDer = Uint8Array.from(atob(pemBody), (c) => c.charCodeAt(0));

		const key = await crypto.subtle.importKey(
			"spki",
			binaryDer,
			{ name: "RSASSA-PKCS1-v1_5", hash: "SHA-512" },
			false,
			["verify"],
		);

		const signatureBytes = Uint8Array.from(atob(signature), (c) =>
			c.charCodeAt(0),
		);
		const dataBytes = new TextEncoder().encode(rawBody);

		return await crypto.subtle.verify(
			"RSASSA-PKCS1-v1_5",
			key,
			signatureBytes,
			dataBytes,
		);
	} catch {
		return false;
	}
}
