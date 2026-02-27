import { Router } from "express";
import * as subCtrl from "../controllers/subscription.controller.js";

const router = Router();

// ─── Plans ───────────────────────────────────────────────
router.post("/plans", subCtrl.createPlan);
router.get("/plans", subCtrl.fetchAllPlans);
router.get("/plans/:id", subCtrl.fetchPlan);

// ─── Customers ───────────────────────────────────────────
router.post("/customers", subCtrl.createCustomer);

// ─── Subscriptions ───────────────────────────────────────
router.post("/", subCtrl.createSubscription);
router.get("/", subCtrl.fetchAllSubscriptions);
router.get("/:id", subCtrl.fetchSubscription);

// ─── Lifecycle ───────────────────────────────────────────
router.patch("/:id/upgrade", subCtrl.upgradePlan);
router.patch("/:id/downgrade", subCtrl.downgradePlan);
router.patch("/:id/quantity", subCtrl.updateQuantity);
router.post("/:id/cancel", subCtrl.cancelSubscription);
router.post("/:id/pause", subCtrl.pauseSubscription);
router.post("/:id/resume", subCtrl.resumeSubscription);

export default router;
