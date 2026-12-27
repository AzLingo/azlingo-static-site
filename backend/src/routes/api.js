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
import reviewRoutes from "./review.js";

const router = Router();

// Health
router.get("/health", health);
router.post("/speech/tts", speechDemoLimiter, synthesizeDemo);
router.use("/review", reviewRoutes);

// Contact form
router.post("/contact", formLimiter, createContact);
router.get("/contact", listContacts);

// Demo / talk-to-sales leads
router.post("/demo", formLimiter, createDemoRequest);
router.get("/demo", listDemoRequests);

// Newsletter
router.post("/newsletter", formLimiter, subscribe);

export default router;
