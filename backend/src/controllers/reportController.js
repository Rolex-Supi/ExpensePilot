import PDFDocument from "pdfkit";
import Expense from "../models/Expense.js";
import Income from "../models/Income.js";
import User from "../models/User.js";

export const downloadReportPdf = async (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate, category } = req.query;

    const expenseQuery = { userId };
    const incomeQuery = { userId };

    if (category) expenseQuery.category = category;
    if (startDate || endDate) {
      expenseQuery.date = {};
      incomeQuery.date = {};
      if (startDate) {
        expenseQuery.date.$gte = startDate;
        incomeQuery.date.$gte = startDate;
      }
      if (endDate) {
        expenseQuery.date.$lte = endDate;
        incomeQuery.date.$lte = endDate;
      }
    }

    const [user, expenses, incomes] = await Promise.all([
      User.findById(userId).select("username email"),
      Expense.find(expenseQuery).sort({ date: -1, createdAt: -1 }),
      Income.find(incomeQuery).sort({ date: -1, createdAt: -1 }),
    ]);

    const totalIncome = incomes.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalExpense = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const netBalance = totalIncome - totalExpense;

    const doc = new PDFDocument({ margin: 40, size: "A4" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="ExpensePilot-Report-${user?.username || "user"}.pdf"`
    );

    doc.pipe(res);

    // Header
    doc.fontSize(20).fillColor("#102C57").text("ExpensePilot - Financial Report", { align: "center" });
    doc.moveDown(0.5);
    doc
      .fontSize(10)
      .fillColor("#555")
      .text(`User: ${user?.username || "N/A"} (${user?.email || "N/A"})`, { align: "center" });
    if (startDate || endDate) {
      doc.text(`Period: ${startDate || "Start"} to ${endDate || "Latest"}`, { align: "center" });
    }
    doc.moveDown(1);

    // Summary Box
    doc.fontSize(13).fillColor("#102C57").text("Summary", { underline: true });
    doc.moveDown(0.3);
    doc.fontSize(11).fillColor("#000");
    doc.text(`Total Income:   Rs. ${totalIncome.toFixed(2)}`);
    doc.text(`Total Expenses: Rs. ${totalExpense.toFixed(2)}`);
    doc.text(`Net Balance:    Rs. ${netBalance.toFixed(2)}`);
    doc.moveDown(1);

    // Expenses Table
    doc.fontSize(13).fillColor("#102C57").text(`Expenses (${expenses.length})`, { underline: true });
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor("#000");

    if (expenses.length === 0) {
      doc.text("No expenses recorded for this period.");
    } else {
      expenses.forEach((exp, idx) => {
        doc.text(
          `${idx + 1}. ${exp.date} | ${exp.category} | Rs. ${Number(exp.amount).toFixed(2)}${exp.note ? ` - ${exp.note}` : ""}`
        );
      });
    }
    doc.moveDown(1);

    // Incomes Table
    doc.fontSize(13).fillColor("#102C57").text(`Incomes (${incomes.length})`, { underline: true });
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor("#000");

    if (incomes.length === 0) {
      doc.text("No incomes recorded for this period.");
    } else {
      incomes.forEach((inc, idx) => {
        doc.text(
          `${idx + 1}. ${inc.date} | Rs. ${Number(inc.amount).toFixed(2)}${inc.note ? ` - ${inc.note}` : ""}`
        );
      });
    }

    doc.end();
  } catch (err) {
    console.error("PDF generation error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to generate PDF report" });
    }
  }
};