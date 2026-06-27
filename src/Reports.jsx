import React, { useEffect, useRef } from "react";

export default function Reports({ transactions = [], income, expenses }) {
  const pieRef = useRef(null);
  const barRef = useRef(null);
  const pieInstance = useRef(null);
  const barInstance = useRef(null);

  const categorySummary = transactions
    .filter((item) => item.type === "Expense")
    .reduce((acc, curr) => {
      const cat = curr.category || "Others";
      acc[cat] = (acc[cat] || 0) + curr.amount;
      return acc;
    }, {});

  const catLabels = Object.keys(categorySummary);
  const catValues = Object.values(categorySummary);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/chart.js";
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (window.Chart) {
        if (pieInstance.current) pieInstance.current.destroy();
        if (barInstance.current) barInstance.current.destroy();

        if (pieRef.current) {
          const ctxPie = pieRef.current.getContext("2d");
          pieInstance.current = new window.Chart(ctxPie, {
            type: "doughnut",
            data: {
              labels: ["Total Income", "Total Expenses"],
              datasets: [{
                data: [income, expenses],
                backgroundColor: ["#16a34a", "#dc2626"],
                hoverOffset: 4
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: "bottom", labels: { font: { family: "Poppins", size: 11 } } } }
            }
          });
        }

        if (barRef.current) {
          const ctxBar = barRef.current.getContext("2d");
          barInstance.current = new window.Chart(ctxBar, {
            type: "bar",
            data: {
              labels: catLabels.length > 0 ? catLabels : ["No Data Available"],
              datasets: [{
                label: "Expenses by Category (₹)",
                data: catValues.length > 0 ? catValues : [0],
                backgroundColor: "#3b82f6",
                borderRadius: 4
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: { grid: { color: "#f1f5f9" }, ticks: { font: { family: "Poppins", size: 11 } } },
                x: { grid: { display: false }, ticks: { font: { family: "Poppins", size: 11 } } }
              },
              plugins: { legend: { display: false } }
            }
          });
        }
      }
    };

    return () => {
      if (pieInstance.current) pieInstance.current.destroy();
      if (barInstance.current) barInstance.current.destroy();
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, [transactions, income, expenses]);

  return (
    <div className="reports-layout-grid">
      <div className="premium-panel">
        <div className="panel-header"><h3>Income vs Expenses Breakdown</h3></div>
        {/* Made charts taller (380px) per design specification layout requirements */}
        <div style={{ position: "relative", height: "380px" }}><canvas ref={pieRef}></canvas></div>
      </div>
      <div className="premium-panel">
        <div className="panel-header"><h3>Expenses by Category</h3></div>
        {/* Made charts taller (380px) per design specification layout requirements */}
        <div style={{ position: "relative", height: "380px" }}><canvas ref={barRef}></canvas></div>
      </div>
    </div>
  );
}