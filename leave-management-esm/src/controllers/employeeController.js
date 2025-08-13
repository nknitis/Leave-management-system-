import Employee from "../models/Employee.js";

export const addEmployee = async (req, res, next) => {
  try {
    const { name, email, department, joiningDate, leaveBalance } = req.body;
    if (!name || !email || !joiningDate) {
      res.status(400);
      throw new Error("name, email, and joiningDate are required");
    }
    const exists = await Employee.findOne({ email });
    if (exists) {
      res.status(409);
      throw new Error("Employee with this email already exists");
    }
    const emp = await Employee.create({
      name,
      email,
      department,
      joiningDate,
      ...(leaveBalance !== undefined ? { leaveBalance } : {}),
    });
    res.status(201).json({ success: true, data: emp });
  } catch (err) {
    next(err);
  }
};

export const getEmployee = async (req, res, next) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) {
      res.status(404);
      throw new Error("Employee not found");
    }
    res.json({ success: true, data: emp });
  } catch (err) {
    next(err);
  }
};

export const listEmployees = async (_req, res, next) => {
  try {
    const emps = await Employee.find().sort({ createdAt: -1 });
    res.json({ success: true, data: emps });
  } catch (err) {
    next(err);
  }
};
