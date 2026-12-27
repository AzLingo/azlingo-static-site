import { Router } from "express";
import {
  createContact,
  listContacts,
  createDemoRequest,
  listDemoRequests,
  subscribe,
  health,
} from "../controllers/api.js";
import { formLimiter } from "../middleware/rateLimit.js";

const router = Router();

// Health
router.get("/health", health);

// Contact form
router.post("/contact", formLimiter, createContact);
router.get("/contact", listContacts);

// Demo / talk-to-sales leads
router.post("/demo", formLimiter, createDemoRequest);
router.get("/demo", listDemoRequests);

// Newsletter
router.post("/newsletter", formLimiter, subscribe);

export default router;
