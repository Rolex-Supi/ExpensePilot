import React, { createContext, useCallback, useEffect, useState } from "react";
import {
  apiGetExpenses,
  apiCreateExpense,
  apiUpdateExpense,
  apiDeleteExpense,
  apiGetIncomes,
  apiCreateIncome,
  apiUpdateIncome,
  apiDeleteIncome,
} from "../services/api";

const INITIAL_FILTERS = {
  category: "",
  startDate: "",
  endDate: "",
  minAmount: "",
  maxAmount: "",
};

// 1) Create Context
export const ExpenseContext = createContext();

// 2) Provider
export const ExpenseProvider = ({ children }) => {
  // Income & Expense state
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);

  // Editing states
  const [editingIncome, setEditingIncome] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);

  // Filters for expense list / API
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const clearData = useCallback(() => {
    localStorage.removeItem("incomes");
    localStorage.removeItem("expenses");
    setIncomes([]);
    setExpenses([]);
    setEditingIncome(null);
    setEditingExpense(null);
    setFilters(INITIAL_FILTERS);
  }, []);

  const refreshData = useCallback(async () => {
    const token = localStorage.getItem("token");
    localStorage.removeItem("incomes");
    localStorage.removeItem("expenses");

    if (!token) {
      clearData();
      return;
    }

    try {
      const [e, i] = await Promise.all([apiGetExpenses(), apiGetIncomes()]);
      setExpenses(e.data || []);
      setIncomes(i.data || []);
    } catch {
      clearData();
    }
  }, [clearData]);

  // Load authenticated user's data on mount and clear on unauthorized responses
  useEffect(() => {
    refreshData();

    const handleUnauthorized = () => {
      clearData();
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [refreshData, clearData]);

  // --- Helper actions (used by forms/lists) ---
  const actions = {
    // Expenses
    async addExpense(payload) {
      const { data } = await apiCreateExpense(payload);
      setExpenses((prev) => [data, ...prev]);
      return data;
    },
    async updateExpense(id, payload) {
      const { data } = await apiUpdateExpense(id, payload);
      setExpenses((prev) => prev.map((x) => (x.id === id ? data : x)));
      return data;
    },
    async deleteExpense(id) {
      await apiDeleteExpense(id);
      setExpenses((prev) => prev.filter((x) => x.id !== id));
    },
    async refetchExpenses(extraParams = {}) {
      const { data } = await apiGetExpenses({ ...filters, ...extraParams });
      setExpenses(data || []);
    },

    // Incomes
    async addIncome(payload) {
      const { data } = await apiCreateIncome(payload);
      setIncomes((prev) => [data, ...prev]);
      return data;
    },
    async updateIncome(id, payload) {
      const { data } = await apiUpdateIncome(id, payload);
      setIncomes((prev) => prev.map((x) => (x.id === id ? data : x)));
      return data;
    },
    async deleteIncome(id) {
      await apiDeleteIncome(id);
      setIncomes((prev) => prev.filter((x) => x.id !== id));
    },
    async refetchIncomes() {
      const { data } = await apiGetIncomes();
      setIncomes(data || []);
    },
  };

  return (
    <ExpenseContext.Provider
      value={{
        // state
        expenses,
        setExpenses,
        incomes,
        setIncomes,
        editingIncome,
        setEditingIncome,
        editingExpense,
        setEditingExpense,
        filters,
        setFilters,
        // actions
        refreshData,
        clearData,
        ...actions,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};
