import { Router } from "express";
import {
  approveTranscript,
  claimReviewTask,
  editTranscript,
  flagTranscript,
  getReviewProfile,
  historyReview,
  loginReviewer,
  logReviewActivity,
  logoutReviewer,
  pendingReview,
  purgeTranscript,
  rejectTranscript,
  releaseReviewTask,
  restoreTranscript,
  reviewAudio,
  reviewerSession,
} from "../controllers/review.js";
import {
  createReviewerAccount,
  deleteReviewerAccount,
  deactivateReviewerAccount,
  exportVerifiedDataset,
  getReviewerActivity,
  listReviewerAccounts,
  uploadReviewDataset,
} from "../controllers/reviewAdmin.js";
import { reviewActionLimiter, reviewLoginLimiter } from "../middleware/rateLimit.js";
import { requireReviewAdmin, requireReviewer } from "../middleware/reviewerAuth.js";

const router = Router();
router.get("/session", reviewerSession);
router.post("/login", reviewLoginLimiter, loginReviewer);
router.post("/logout", logoutReviewer);
router.use(requireReviewer);
router.get("/queue", pendingReview);
router.get("/history", historyReview);
router.get("/profile", getReviewProfile);
router.get("/audio", reviewAudio);
router.post("/claim", reviewActionLimiter, claimReviewTask);
router.post("/release", releaseReviewTask);
router.post("/activity", reviewActionLimiter, logReviewActivity);
router.post("/approve", reviewActionLimiter, approveTranscript);
router.post("/reject", reviewActionLimiter, rejectTranscript);
router.post("/restore", reviewActionLimiter, restoreTranscript);
router.post("/purge", reviewActionLimiter, purgeTranscript);
router.post("/flag", reviewActionLimiter, flagTranscript);
router.post("/edit", reviewActionLimiter, editTranscript);
router.use("/admin", requireReviewAdmin);
router.post("/admin/upload-dataset", uploadReviewDataset);
router.get("/admin/export-verified", exportVerifiedDataset);
router.get("/admin/accounts", listReviewerAccounts);
router.get("/admin/activity", getReviewerActivity);
router.post("/admin/accounts", reviewActionLimiter, createReviewerAccount);
router.post("/admin/accounts/:id/deactivate", reviewActionLimiter, deactivateReviewerAccount);
router.delete("/admin/accounts/:id", reviewActionLimiter, deleteReviewerAccount);

export default router;
