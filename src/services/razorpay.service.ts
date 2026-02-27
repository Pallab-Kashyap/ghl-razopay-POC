import Razorpay from "razorpay";

let _instance: Razorpay;
function razorpay() {
  if (!_instance) {
    _instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
  }
  return _instance;
}

// ─── Plans ───────────────────────────────────────────────

export const createPlan = async (data: {
  period: "daily" | "weekly" | "monthly" | "quarterly" | "yearly";
  interval: number;
  item: { name: string; amount: number; currency: string; description?: string };
  notes?: Record<string, string>;
}) => {
  return razorpay().plans.create(data);
};

export const fetchPlan = async (planId: string) => {
  return razorpay().plans.fetch(planId);
};

export const fetchAllPlans = async () => {
  return razorpay().plans.all();
};

// ─── Customers ───────────────────────────────────────────

export const createCustomer = async (data: {
  name: string;
  email: string;
  contact: string;
  fail_existing?: "0" | "1";
  notes?: Record<string, string>;
}) => {
  return razorpay().customers.create(data);
};

// ─── Subscriptions ───────────────────────────────────────

export const createSubscription = async (data: {
  plan_id: string;
  total_count: number;
  quantity?: number;
  customer_notify?: boolean | number;
  notes?: Record<string, string>;
  customer_id?: string;
}) => {
  return razorpay().subscriptions.create(data);
};

export const fetchSubscription = async (subId: string) => {
  return razorpay().subscriptions.fetch(subId);
};

export const fetchAllSubscriptions = async () => {
  return razorpay().subscriptions.all();
};

/**
 * Upgrade / Downgrade — just changes the plan_id on the subscription.
 * schedule_change_at: "now" | "cycle_end"
 */
export const updateSubscription = async (
  subId: string,
  data: {
    plan_id?: string;
    quantity?: number;
    remaining_count?: number;
    schedule_change_at?: "now" | "cycle_end";
    customer_notify?: boolean | number;
  }
) => {
  return razorpay().subscriptions.update(subId, data);
};

export const cancelSubscription = async (
  subId: string,
  cancelAtCycleEnd: boolean = false
) => {
  return razorpay().subscriptions.cancel(subId, cancelAtCycleEnd);
};

export const pauseSubscription = async (subId: string) => {
  return (razorpay().subscriptions as any).pause(subId, { pause_at: "now" });
};

export const resumeSubscription = async (subId: string) => {
  return (razorpay().subscriptions as any).resume(subId, { resume_at: "now" });
};
