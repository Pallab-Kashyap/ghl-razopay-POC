import type { Request, Response } from "express";
import Product from "../models/Product.js";
import * as bundleService from "../services/bundle.service.js";

// ─── Products (seed data) ────────────────────────────────

export const seedProducts = async (_req: Request, res: Response) => {
  try {
    const products = [
      { name: "WhatsApp", slug: "wa", pricePerUnit: 10000, currency: "INR", description: "WhatsApp messaging" },
      { name: "SMS", slug: "sms", pricePerUnit: 5000, currency: "INR", description: "SMS messaging" },
      { name: "iMessage", slug: "imessage", pricePerUnit: 15000, currency: "INR", description: "iMessage messaging" },
    ];

    for (const p of products) {
      await Product.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true });
    }

    const all = await Product.find();
    res.json({ success: true, message: "Products seeded", data: all });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getProducts = async (_req: Request, res: Response) => {
  try {
    const products = await Product.find({ active: true });
    res.json({ success: true, data: products });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ─── Bundles ─────────────────────────────────────────────

export const createBundle = async (req: Request, res: Response) => {
  try {
    const { customerName, customerEmail, customerContact, items } = req.body;
    const result = await bundleService.createBundle({
      customerName,
      customerEmail,
      customerContact,
      items,
    });
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const getBundle = async (req: Request, res: Response) => {
  try {
    const bundle = await bundleService.getBundle(req.params.id!);
    if (!bundle) return res.status(404).json({ success: false, error: "Bundle not found" });
    res.json({ success: true, data: bundle });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getAllBundles = async (_req: Request, res: Response) => {
  try {
    const bundles = await bundleService.getAllBundles();
    res.json({ success: true, data: bundles });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const updateBundleItems = async (req: Request, res: Response) => {
  try {
    const { items } = req.body;
    const result = await bundleService.updateBundleItems(req.params.id!, items);
    res.json({ success: true, message: "Bundle updated", data: result });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const addProduct = async (req: Request, res: Response) => {
  try {
    const { productId, quantity } = req.body;
    const result = await bundleService.addProductToBundle(req.params.id!, productId, quantity || 1);
    res.json({ success: true, message: "Product added to bundle", data: result });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};

export const removeProduct = async (req: Request, res: Response) => {
  try {
    const { productId } = req.body;
    const result = await bundleService.removeProductFromBundle(req.params.id!, productId);
    res.json({ success: true, message: "Product removed from bundle", data: result });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, error: err.error || err.message });
  }
};
