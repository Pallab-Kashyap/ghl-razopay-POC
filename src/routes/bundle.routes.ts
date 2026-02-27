import { Router } from "express";
import * as bundleCtrl from "../controllers/bundle.controller.js";

const router = Router();

// ─── Products ────────────────────────────────────────────
router.post("/products/seed", bundleCtrl.seedProducts);
router.get("/products", bundleCtrl.getProducts);

// ─── Bundles ─────────────────────────────────────────────
router.post("/", bundleCtrl.createBundle);
router.get("/", bundleCtrl.getAllBundles);
router.get("/:id", bundleCtrl.getBundle);
router.put("/:id/items", bundleCtrl.updateBundleItems);
router.post("/:id/add-product", bundleCtrl.addProduct);
router.post("/:id/remove-product", bundleCtrl.removeProduct);

export default router;
