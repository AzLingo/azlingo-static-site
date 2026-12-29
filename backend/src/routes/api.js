import { Router } from "express";
import {
  createContact,
  listContacts,
  createDemoRequest,
  listDemoRequests,
  subscribe,
  health,
  synthesizeDemo,
} from "../controllers/api.js";
import { formLimiter, speechDemoLimiter } from "../middleware/rateLimit.js";
import { requireReviewAdmin, requireReviewer } from "../middleware/reviewerAuth.js";
import reviewRoutes from "./review.js";

const router = Router();

// Health
router.get("/health", health);
router.post("/speech/tts", speechDemoLimiter, synthesizeDemo);
router.use("/review", reviewRoutes);

// Contact form (admin-only read)
router.post("/contact", formLimiter, createContact);
router.get("/contact", requireReviewer, requireReviewAdmin, listContacts);

// Demo / talk-to-sales leads (admin-only read)
router.post("/demo", formLimiter, createDemoRequest);
router.get("/demo", requireReviewer, requireReviewAdmin, listDemoRequests);

// Newsletter
router.post("/newsletter", formLimiter, subscribe);

export default router;
