import express from "express";
import { applyLeave, approveLeave, rejectLeave, getLeaveBalance, listLeaves } from "../controllers/leaveController.js";

const router = express.Router();

router.post("/apply", applyLeave);
router.post("/:id/approve", approveLeave);
router.post("/:id/reject", rejectLeave);
router.get("/balance/:employeeId", getLeaveBalance);
router.get("/", listLeaves);

export default router;
