import Expense from "../models/Expense.js";
import { findOwnedRecord } from "../middleware/authMiddleware.js";

const toClient = d => ({ id: d._id.toString(), amount: d.amount, category: d.category, date: d.date, note: d.note });

const pickExpenseFields = ({ amount, category, date, note }) => {
  const fields = {};
  if (amount !== undefined) fields.amount = amount;
  if (category !== undefined) fields.category = category;
  if (date !== undefined) fields.date = date;
  if (note !== undefined) fields.note = note;
  return fields;
};

export const listExpenses = async (req, res) => {
  const { category, startDate, endDate, minAmount, maxAmount } = req.query;
  const q = { userId: req.user.id };
  if (category) q.category = category;
  if (startDate || endDate) { q.date = {}; if (startDate) q.date.$gte = startDate; if (endDate) q.date.$lte = endDate; }
  if (minAmount || maxAmount) { q.amount = {}; if (minAmount) q.amount.$gte = +minAmount; if (maxAmount) q.amount.$lte = +maxAmount; }
  const items = await Expense.find(q).sort({ date: -1, createdAt: -1 });
  res.json(items.map(toClient));
};

export const createExpense = async (req, res) => {
  const item = await Expense.create({
    ...pickExpenseFields(req.body),
    userId: req.user.id,
  });
  res.status(201).json(toClient(item));
};

export const updateExpense = async (req, res) => {
  const existing = await findOwnedRecord(Expense, req.params.id, req.user.id, res);
  if (!existing) return;

  const item = await Expense.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    pickExpenseFields(req.body),
    { new: true, runValidators: true }
  );
  if (!item) return res.status(404).json({ message: "Not found" });
  res.json(toClient(item));
};

export const deleteExpense = async (req, res) => {
  const existing = await findOwnedRecord(Expense, req.params.id, req.user.id, res);
  if (!existing) return;

  await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  res.json({ ok: true });
};
