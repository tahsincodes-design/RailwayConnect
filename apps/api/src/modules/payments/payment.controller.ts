/**
 * payment.controller.ts — Payments module — CONTROLLER (PLACEHOLDER)
 *
 * Layer:    controller
 * Module:   payments
 * Status:   Placeholder. Comments only. No executable code, no exports.
 * Owner:    development/backend-engineer
 *
 * Responsibility
 *   Translate validated HTTP input into exactly one service call and render the
 *   documented envelope. No business rules, no Prisma, no amount calculation.
 *
 * HTTP surface
 *   POST /bookings/{id}/payment   -> 201 { data: { paymentId, amountMinor, currency, checkoutUrl } }
 *   GET  /bookings/{id}/payments  -> 200 { data: [ { id, amountMinor, currency, status, createdAt } ] }
 *   POST /webhooks/payment        -> 200 recorded outcome; 400/401 bad signature; 422 mismatch
 *
 * Notes
 *   - The initiate request carries no body; a client-supplied amount is rejected
 *     at the boundary, not silently ignored.
 *   - The webhook response echoes the recorded outcome so a replay is safe.
 *   - Errors are raised as typed domain errors and mapped centrally to
 *     UNAUTHENTICATED, NOT_FOUND, INVALID_STATE, IDEMPOTENCY_MISMATCH,
 *     PAYMENT_AMOUNT_MISMATCH, RATE_LIMITED, DEPENDENCY_UNAVAILABLE.
 *   - Every response carries the request id.
 *
 * Depends on
 *   payment.validation, payment.service, response envelope helper (planned)
 *
 * Must not
 *   - log the raw webhook payload, signature header, or secret
 *   - return provider event payloads, provider references, or secrets
 *   - decide payment status or perform the state transition
 *
 * Rules: BR-009, BR-014, SEC-018, SEC-019
 * Open: OQ-025, ADR-0010 (proposed)
 * Contract: docs/10-api/README.md §7
 * Registry: docs/10-api/endpoint-registry.md
 */
import type { Request, Response } from "express";
import paymentService from "./payment.service.ts";

const getAllPayments = async (req: Request, res: Response) => {
    const payments = await paymentService.loadAllPayments();
    res.status(200).json({
        success: true,
        data: payments
    });
};

export default {
    getAllPayments
};