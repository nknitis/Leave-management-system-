import Employee from "../models/Employee.js";
import LeaveRequest from "../models/LeaveRequest.js";
import { inclusiveDayDiff, isValidRange, rangesOverlap } from "../utils/date.js";

/**
 * Apply for leave
 * Body: { employeeId, startDate, endDate, reason }
 */
export const applyLeave = async (req, res, next) => {
  try {
    const { employeeId, startDate, endDate, reason } = req.body;
    if (!employeeId || !startDate || !endDate) {
      res.status(400);
      throw new Error("employeeId, startDate, and endDate are required");
    }

    if (!isValidRange(startDate, endDate)) {
      res.status(400);
      throw new Error("Invalid date range: endDate must be >= startDate");
    }

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      res.status(404);
      throw new Error("Employee not found");
    }

    // Joining date check
    if (new Date(startDate) < new Date(employee.joiningDate)) {
      res.status(400);
      throw new Error("Cannot apply for leave before joining date");
    }

    // Optional: prevent applying for past dates unless ALLOW_PAST_DATES=true
    const allowPast = (process.env.ALLOW_PAST_DATES || "false").toLowerCase() === "true";
    const today = new Date(); today.setHours(0,0,0,0);
    const sDay = new Date(startDate); sDay.setHours(0,0,0,0);
    if (!allowPast && sDay < today) {
      res.status(400);
      throw new Error("Applying for past dates is not allowed");
    }

    // Overlap check: prevent overlap with existing PENDING or APPROVED requests
    const existing = await LeaveRequest.find({
      employeeId,
      status: { $in: ["pending", "approved"] },
      $or: [
        { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } }
      ]
    });

    if (existing.length > 0) {
      res.status(409);
      throw new Error("Overlapping leave request exists");
    }

    const days = inclusiveDayDiff(startDate, endDate);
    if (days <= 0) {
      res.status(400);
      throw new Error("Leave duration must be at least 1 day");
    }

    if (days > employee.leaveBalance) {
      res.status(400);
      throw new Error("Requested days exceed available leave balance");
    }

    const leave = await LeaveRequest.create({
      employeeId,
      startDate,
      endDate,
      reason: reason || "",
      status: "pending",
    });

    res.status(201).json({ success: true, data: leave, requestedDays: days });
  } catch (err) {
    next(err);
  }
};

/**
 * Approve a leave by id
 * Params: id (leaveId)
 */
export const approveLeave = async (req, res, next) => {
  try {
    const { id } = req.params;
    const leave = await LeaveRequest.findById(id);
    if (!leave) {
      res.status(404);
      throw new Error("Leave request not found");
    }
    if (leave.status !== "pending") {
      res.status(400);
      throw new Error("Only pending leave requests can be approved");
    }
    const employee = await Employee.findById(leave.employeeId);
    if (!employee) {
      res.status(404);
      throw new Error("Employee not found");
    }

    // Ensure no overlaps with other approved leaves (in case timing has changed)
    const overlapApproved = await LeaveRequest.findOne({
      _id: { $ne: leave._id },
      employeeId: leave.employeeId,
      status: "approved",
      $or: [
        { startDate: { $lte: leave.endDate }, endDate: { $gte: leave.startDate } }
      ]
    });
    if (overlapApproved) {
      res.status(409);
      throw new Error("Cannot approve because it overlaps with another approved leave");
    }

    const days = inclusiveDayDiff(leave.startDate, leave.endDate);
    if (days > employee.leaveBalance) {
      res.status(400);
      throw new Error("Insufficient leave balance at approval time");
    }

    leave.status = "approved";
    await leave.save();

    // Deduct balance
    employee.leaveBalance -= days;
    await employee.save();

    res.json({ success: true, data: leave, remainingBalance: employee.leaveBalance });
  } catch (err) {
    next(err);
  }
};

/**
 * Reject a leave by id
 */
export const rejectLeave = async (req, res, next) => {
  try {
    const { id } = req.params;
    const leave = await LeaveRequest.findById(id);
    if (!leave) {
      res.status(404);
      throw new Error("Leave request not found");
    }
    if (leave.status !== "pending") {
      res.status(400);
      throw new Error("Only pending leave requests can be rejected");
    }
    leave.status = "rejected";
    await leave.save();
    res.json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

/**
 * Get leave balance for an employee
 */
export const getLeaveBalance = async (req, res, next) => {
  try {
    const { employeeId } = req.params;
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      res.status(404);
      throw new Error("Employee not found");
    }
    res.json({ success: true, data: { leaveBalance: employee.leaveBalance } });
  } catch (err) {
    next(err);
  }
};

/**
 * (Optional) List leaves for an employee
 */
export const listLeaves = async (req, res, next) => {
  try {
    const { employeeId } = req.query;
    const query = employeeId ? { employeeId } : {};
    const leaves = await LeaveRequest.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: leaves });
  } catch (err) {
    next(err);
  }
};
