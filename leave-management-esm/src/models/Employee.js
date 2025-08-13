import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    department: { type: String, default: "General" },
    joiningDate: { type: Date, required: true },
    leaveBalance: { type: Number, default: () => parseInt(process.env.DEFAULT_LEAVE_BALANCE || "20", 10) }
  },
  { timestamps: true }
);



const Employee = mongoose.model("Employee", employeeSchema);
export default Employee;
