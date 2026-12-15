import Income from "../models/Income.js";
import { findOwnedRecord } from "../middleware/authMiddleware.js";

const toClient = d => ({ id: d._id.toString(), amount: d.amount, date: d.date, note: d.note });

const pickIncomeFields = ({ amount, date, note }) => {
  const fields = {};
  if (amount !== undefined) fields.amount = amount;
  if (date !== undefined) fields.date = date;
  if (note !== undefined) fields.note = note;
  return fields;
};

export const listIncomes = async (req, res) => {
  const items = await Income.find({ userId: req.user.id }).sort({ date: -1, createdAt: -1 });
  res.json(items.map(toClient));
};

export const createIncome = async (req, res) => {
  const item = await Income.create({
    ...pickIncomeFields(req.body),
    userId: req.user.id,
  });
  res.status(201).json(toClient(item));
};

export const updateIncome = async (req, res) => {
  const existing = await findOwnedRecord(Income, req.params.id, req.user.id, res);
  if (!existing) return;

  const item = await Income.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    pickIncomeFields(req.body),
    { new: true, runValidators: true }
  );
  if (!item) return res.status(404).json({ message: "Not found" });
  res.json(toClient(item));
};

export const deleteIncome = async (req, res) => {
  const existing = await findOwnedRecord(Income, req.params.id, req.user.id, res);
  if (!existing) return;

  await Income.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  res.json({ ok: true });
};
