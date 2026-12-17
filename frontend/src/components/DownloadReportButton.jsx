import React, { useContext, useState } from "react";
import { ExpenseContext } from "../context/ExpenseContext";
import { apiDownloadReportPdf } from "../services/api";

const DownloadReportButton = () => {
  const { filters } = useContext(ExpenseContext);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const params = {};
      if (filters?.category) params.category = filters.category;
      if (filters?.startDate) params.startDate = filters.startDate;
      if (filters?.endDate) params.endDate = filters.endDate;

      const res = await apiDownloadReportPdf(params);
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "ExpensePilot-Report.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to download PDF report");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={downloading}
      className="px-4 py-2 rounded-full bg-emerald-600 text-white font-semibold shadow hover:bg-emerald-700 disabled:opacity-50 transition"
    >
      {downloading ? "Generating..." : "Download PDF"}
    </button>
  );
};

export default DownloadReportButton;