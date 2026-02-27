import Product from "../models/Product.js";
import Bundle from "../models/Bundle.js";
import * as rzpService from "./razorpay.service.js";

/**
 * Calculate total price from product items.
 */
export async function calculateTotalPrice(
  items: { productId: string; quantity: number }[]
) {
  let total = 0;
  const populatedItems: { product: any; quantity: number }[] = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) throw new Error(`Product not found: ${item.productId}`);
    if (!product.active) throw new Error(`Product is inactive: ${product.name}`);
    total += product.pricePerUnit * item.quantity;
    populatedItems.push({ product, quantity: item.quantity });
  }

  return { total, populatedItems };
}

/**
 * Create a Razorpay plan for the given total amount.
 * Each bundle gets its own plan since the amount is unique.
 */
async function createRazorpayPlanForBundle(
  totalPrice: number,
  bundleName: string,
  currency: string = "INR"
) {
  const plan: any = await rzpService.createPlan({
    period: "monthly",
    interval: 1,
    item: {
      name: `Bundle: ${bundleName}`,
      amount: totalPrice,
      currency,
      description: `Auto-generated plan for bundle`,
    },
  });
  return plan;
}

/**
 * Create a new bundle: seed products, calculate total, create Razorpay
 * plan + customer + subscription.
 */
export async function createBundle(data: {
  customerName: string;
  customerEmail: string;
  customerContact: string;
  items: { productId: string; quantity: number }[];
}) {
  const { total, populatedItems } = await calculateTotalPrice(data.items);

  // 1. Create Razorpay plan with total price
  const plan = await createRazorpayPlanForBundle(total, data.customerName);

  // 2. Create Razorpay customer
  const customer: any = await rzpService.createCustomer({
    name: data.customerName,
    email: data.customerEmail,
    contact: data.customerContact,
    fail_existing: "0",
  });

  // 3. Create Razorpay subscription
  const subscription: any = await rzpService.createSubscription({
    plan_id: plan.id,
    total_count: 120, // ~10 years monthly
    quantity: 1,
    customer_notify: true,
    customer_id: customer.id,
  });

  // 4. Save bundle to DB
  const bundle = await Bundle.create({
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    customerContact: data.customerContact,
    items: populatedItems.map((i) => ({
      product: i.product._id,
      quantity: i.quantity,
    })),
    totalPrice: total,
    razorpayPlanId: plan.id,
    razorpaySubscriptionId: subscription.id,
    razorpayCustomerId: customer.id,
    status: "created",
  });

  return {
    bundle,
    razorpay: {
      plan,
      customer,
      subscription,
    },
  };
}

/**
 * Update bundle items — recalculates total, creates a new Razorpay plan
 * with the new price, and updates the subscription to use it.
 */
export async function updateBundleItems(
  bundleId: string,
  newItems: { productId: string; quantity: number }[]
) {
  const bundle = await Bundle.findById(bundleId);
  if (!bundle) throw new Error("Bundle not found");

  const { total, populatedItems } = await calculateTotalPrice(newItems);

  // Create new Razorpay plan with updated total
  const newPlan = await createRazorpayPlanForBundle(total, bundle.customerName);

  // Update Razorpay subscription to new plan
  const updatedSub = await rzpService.updateSubscription(
    bundle.razorpaySubscriptionId!,
    {
      plan_id: newPlan.id,
      schedule_change_at: "now",
    }
  );

  // Update bundle in DB
  bundle.items = populatedItems.map((i) => ({
    product: i.product._id,
    quantity: i.quantity,
  }));
  bundle.totalPrice = total;
  bundle.razorpayPlanId = newPlan.id;
  await bundle.save();

  return { bundle, razorpay: { plan: newPlan, subscription: updatedSub } };
}

/**
 * Add a single product to an existing bundle.
 */
export async function addProductToBundle(
  bundleId: string,
  productId: string,
  quantity: number
) {
  const bundle = await Bundle.findById(bundleId).populate("items.product");
  if (!bundle) throw new Error("Bundle not found");

  // Build new items list
  const newItems = bundle.items.map((i: any) => ({
    productId: i.product._id.toString(),
    quantity: i.quantity,
  }));

  const existing = newItems.find((i: any) => i.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    newItems.push({ productId, quantity });
  }

  return updateBundleItems(bundleId, newItems);
}

/**
 * Remove a product from an existing bundle.
 */
export async function removeProductFromBundle(
  bundleId: string,
  productId: string
) {
  const bundle = await Bundle.findById(bundleId).populate("items.product");
  if (!bundle) throw new Error("Bundle not found");

  const newItems = bundle.items
    .filter((i: any) => i.product._id.toString() !== productId)
    .map((i: any) => ({
      productId: i.product._id.toString(),
      quantity: i.quantity,
    }));

  if (newItems.length === 0) throw new Error("Cannot remove all products — cancel the bundle instead");

  return updateBundleItems(bundleId, newItems);
}

/**
 * Get bundle with populated products.
 */
export async function getBundle(bundleId: string) {
  return Bundle.findById(bundleId).populate("items.product");
}

export async function getAllBundles() {
  return Bundle.find().populate("items.product").sort({ createdAt: -1 });
}
