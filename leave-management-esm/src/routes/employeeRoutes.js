import express from "express";
import { addEmployee, getEmployee, listEmployees } from "../controllers/employeeController.js";

const router = express.Router();

router.post("/", addEmployee);
router.get("/", listEmployees);
router.get("/:id", getEmployee);

export default router;
