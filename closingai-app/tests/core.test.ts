import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  decryptSecret,
  encryptSecret,
  verifyMetaWebhookSignature,
} from "../src/lib/crypto";
import { verifyMidtransSignature } from "../src/modules/billing-usage/midtrans";
import { calculateLeadScore } from "../src/modules/crm-leads/scoring";

describe("ClosingAI Core Security & Lead Scoring", () => {
  it("encrypts and decrypts WhatsApp tokens symmetrically", () => {
    const masterKey = "super-secret-master-key-for-closingai-tests";
    const token = "EAAGm0PX4ZCpsBAFakeToken12345";
    const encrypted = encryptSecret(token, masterKey);
    expect(encrypted).not.toContain(token);
    expect(decryptSecret(encrypted, masterKey)).toBe(token);
  });

  it("verifies Meta X-Hub-Signature-256 correctly", () => {
    const appSecret = "meta_app_secret_123";
    const body = JSON.stringify({ object: "whatsapp_business_account" });
    const sig =
      "sha256=" +
      crypto.createHmac("sha256", appSecret).update(body, "utf8").digest("hex");

    expect(verifyMetaWebhookSignature(body, sig, appSecret)).toBe(true);
    expect(verifyMetaWebhookSignature(body, "sha256=deadbeef", appSecret)).toBe(false);
    expect(verifyMetaWebhookSignature(body, null, appSecret)).toBe(false);
  });

  it("scores leads transparently and caps at 100", () => {
    const res = calculateLeadScore(
      20,
      ["Menanyakan produk"],
      ["price_inquiry", "stock_inquiry", "checkout_request"]
    );
    expect(res.score).toBe(100);
    expect(res.temperature).toBe("hot");
    expect(res.reasons).toContain("Meminta checkout / link pembayaran");
  });

  it("verifies Midtrans SHA-512 webhook signature", () => {
    const serverKey = "SB-Mid-server-TESTKEY";
    const orderId = "CAI-ORDER-001";
    const statusCode = "200";
    const grossAmount = "249000.00";
    const validSig = crypto
      .createHash("sha512")
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`, "utf8")
      .digest("hex");

    expect(
      verifyMidtransSignature({
        orderId,
        statusCode,
        grossAmount,
        signatureKey: validSig,
        serverKey,
      })
    ).toBe(true);

    expect(
      verifyMidtransSignature({
        orderId,
        statusCode,
        grossAmount,
        signatureKey: "tampered",
        serverKey,
      })
    ).toBe(false);
  });
});
