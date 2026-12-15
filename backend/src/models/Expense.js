import mongoose from "mongoose";
const ExpenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  amount: { type: Number, required: true, min: 0 },
  category: { type: String, enum: ["Food","Travel","Bills","Others"], required: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  note: { type: String, default: "" }
}, { timestamps: true });
export default mongoose.model("Expense", ExpenseSchema);
