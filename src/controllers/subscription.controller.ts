import type { Request, Response } from "express";
import * as rzpService from "../services/razorpay.service.js";

// ─── Plans ───────────────────────────────────────────────

export const createPlan = async (req: Request, res: Response) => {
  try {
    const { period, interval, item, notes } = req.body;
    const plan = await rzpService.createPlan({ period, interval, item, notes });
    res.status(201).json({ success: true, data: plan });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const fetchPlan = async (req: Request, res: Response) => {
  try {
    const plan = await rzpService.fetchPlan(req.params.id!);
    res.json({ success: true, data: plan });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const fetchAllPlans = async (_req: Request, res: Response) => {
  try {
    const plans = await rzpService.fetchAllPlans();
    res.json({ success: true, data: plans });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

// ─── Customers ───────────────────────────────────────────

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const { name, email, contact, fail_existing, notes } = req.body;
    const customer = await rzpService.createCustomer({ name, email, contact, fail_existing, notes });
    res.status(201).json({ success: true, data: customer });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

// ─── Subscriptions ───────────────────────────────────────

export const createSubscription = async (req: Request, res: Response) => {
  try {
    const { plan_id, total_count, quantity, customer_notify, notes, customer_id } = req.body;
    const sub = await rzpService.createSubscription({
      plan_id,
      total_count,
      quantity,
      customer_notify,
      notes,
      customer_id,
    });
    res.status(201).json({ success: true, data: sub });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const fetchSubscription = async (req: Request, res: Response) => {
  try {
    const sub = await rzpService.fetchSubscription(req.params.id!);
    res.json({ success: true, data: sub });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const fetchAllSubscriptions = async (_req: Request, res: Response) => {
  try {
    const subs = await rzpService.fetchAllSubscriptions();
    res.json({ success: true, data: subs });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

/**
 * Upgrade plan — swaps plan_id to a higher-tier plan, applied immediately.
 * Body: { plan_id: "plan_xxx" }
 */
export const upgradePlan = async (req: Request, res: Response) => {
  try {
    const { plan_id } = req.body;
    const sub = await rzpService.updateSubscription(req.params.id!, {
      plan_id,
      schedule_change_at: "cycle_end",
    });
    res.json({ success: true, message: "Plan upgraded", data: sub });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

/**
 * Downgrade plan — swaps plan_id to a lower-tier plan, applied at cycle end.
 * Body: { plan_id: "plan_xxx" }
 */
export const downgradePlan = async (req: Request, res: Response) => {
  try {
    const { plan_id } = req.body;
    const sub = await rzpService.updateSubscription(req.params.id!, {
      plan_id,
      schedule_change_at: "cycle_end",
    });
    res.json({ success: true, message: "Plan downgraded (takes effect at cycle end)", data: sub });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

/**
 * Update quantity — changes seat count on the subscription.
 * Body: { quantity: 5 }
 */
export const updateQuantity = async (req: Request, res: Response) => {
  try {
    const { quantity } = req.body;
    const sub = await rzpService.updateSubscription(req.params.id!, {
      quantity,
      schedule_change_at: "now",
    });
    res.json({ success: true, message: `Quantity updated to ${quantity}`, data: sub });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const cancelSubscription = async (req: Request, res: Response) => {
  try {
    const cancelAtCycleEnd = req.body.cancel_at_cycle_end ?? false;
    const sub = await rzpService.cancelSubscription(req.params.id!, cancelAtCycleEnd);
    res.json({ success: true, message: "Subscription cancelled", data: sub });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const pauseSubscription = async (req: Request, res: Response) => {
  try {
    const sub = await rzpService.pauseSubscription(req.params.id!);
    res.json({ success: true, message: "Subscription paused", data: sub });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const resumeSubscription = async (req: Request, res: Response) => {
  try {
    const sub = await rzpService.resumeSubscription(req.params.id!);
    res.json({ success: true, message: "Subscription resumed", data: sub });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};
