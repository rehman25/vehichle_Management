/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import Layout from "../constant/Layout";
import { Table } from "antd";
import { can } from "../auth/session";
import { P } from "../auth/permissions";
import { connect } from "react-redux";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Title,
  Tooltip,
} from "chart.js";
import * as Action from "../store/slice/dashboard/index";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Legend, Title, Tooltip);

// Chart.js needs raw values; these are the Tailwind tokens from tailwind.config.js
const CHART_COLORS = {
  primary: "#F15A24",
  secondary: "#FAB328",
  supporting_blue: "#2980B9",
  supporting_green: "#02411D",
  supporting_gray: "#494949",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatAmount = (value: number) =>
  `Rs:${Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;

// "2026-01" -> "Jan 26"
const formatMonth = (month: string) => {
  const [year, monthNumber] = month.split("-");
  return `${MONTHS[Number(monthNumber) - 1]} ${year.slice(2)}`;
};

// Figures show only for roles with Dashboard.ViewFigures; for everyone else the API leaves them
// out and the screen shows a mask.
const MASK = "****";

interface DashboardProps {
  dashboard_Red: any;
  getDashboardSummary: () => unknown;
}

interface StatCardProps {
  title: string;
  value: string;
  note?: string;
  highlight?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, note, highlight }) => (
  <div
    className={`rounded-[10px] p-4 shadow-sm ${
      highlight ? "bg-primary text-white" : "bg-white border border-gray-200"
    }`}
  >
    <p className={`text-[14px] ${highlight ? "text-white" : "text-supporting_gray"}`}>{title}</p>
    <p className="text-[24px] font-bold mt-1">{value}</p>
    {note && (
      <p className={`text-[13px] mt-1 ${highlight ? "text-white" : "text-supporting_gray"}`}>{note}</p>
    )}
  </div>
);

const Panel: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({
  title,
  children,
  className = "",
}) => (
  <div className={`bg-white border border-gray-200 rounded-[10px] p-4 shadow-sm ${className}`}>
    <p className="text-[16px] text-supporting_gray font-bold mb-3">{title}</p>
    {children}
  </div>
);

const HomePage: React.FC<DashboardProps> = ({ dashboard_Red, getDashboardSummary }) => {
  useEffect(() => {
    getDashboardSummary();
  }, [getDashboardSummary]);

  // Allowed users can still curtain the figures, e.g. while a customer is at the counter
  const canSeeFigures = can(P.DashboardViewFigures);
  const [hiddenByUser, setHiddenByUser] = useState(false);
  const revealed = canSeeFigures && !hiddenByUser;

  const amount = (value: number) => (revealed ? formatAmount(value) : `Rs:${MASK}`);
  const count = (value: number) => (revealed ? String(value ?? 0) : MASK);

  const summary = dashboard_Red?.data?.data;
  const loading = dashboard_Red?.loading;
  const error = !loading && !summary && dashboard_Red?.dataSingle?.length > 0;

  const hiddenChart = (
    <div className="h-full w-full flex items-center justify-center rounded-[10px] bg-gray-50 text-supporting_gray text-[16px]">
      {canSeeFigures ? "Hidden" : "Your role cannot see these figures"}
    </div>
  );

  const monthlySales: any[] = summary?.monthlySales ?? [];
  const paymentTypes: any[] = summary?.paymentTypes ?? [];

  const salesChart = {
    labels: monthlySales.map((m) => formatMonth(m.month)),
    datasets: [
      { label: "Sales", data: monthlySales.map((m) => m.sales), backgroundColor: CHART_COLORS.supporting_blue },
      { label: "Collections", data: monthlySales.map((m) => m.collections), backgroundColor: CHART_COLORS.secondary },
    ],
  };

  const salesChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom" as const },
      tooltip: {
        callbacks: { label: (ctx: any) => `${ctx.dataset.label}: ${formatAmount(ctx.raw)}` },
      },
    },
    scales: {
      y: { ticks: { callback: (value: any) => Number(value).toLocaleString("en-PK") } },
    },
  };

  const paymentChart = {
    labels: paymentTypes.map((p) => p.paymentType),
    datasets: [
      {
        data: paymentTypes.map((p) => p.amount),
        backgroundColor: [
          CHART_COLORS.supporting_blue,
          CHART_COLORS.secondary,
          CHART_COLORS.primary,
          CHART_COLORS.supporting_green,
          CHART_COLORS.supporting_gray,
        ],
      },
    ],
  };

  const paymentChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom" as const },
      tooltip: {
        callbacks: { label: (ctx: any) => `${ctx.label}: ${formatAmount(ctx.raw)}` },
      },
    },
  };

  const productColumns = [
    { title: "Product", dataIndex: "productName", key: "productName" },
    { title: "Qty", dataIndex: "quantity", key: "quantity", width: 70, render: (v: number) => count(v) },
    { title: "Amount", dataIndex: "amount", key: "amount", render: (v: number) => amount(v) },
  ];

  const dueColumns = [
    { title: "Customer", dataIndex: "customerName", key: "customerName" },
    { title: "Mobile", dataIndex: "mobileNumber", key: "mobileNumber" },
    { title: "Due", dataIndex: "amountDue", key: "amountDue", render: (v: number) => amount(v) },
  ];

  const stockColumns = [
    { title: "Item", dataIndex: "productName", key: "productName" },
    { title: "In Stock", dataIndex: "availableQuantity", key: "availableQuantity", width: 90 },
  ];

  return (
    <Layout>
      <div className="p-2">
        <div className="flex items-center justify-between mb-5">
          <p className="text-[22px] font-semibold text-gray-800 border-l-4 border-primary pl-3">Dashboard</p>
          <div className="flex gap-3">
            {canSeeFigures && (
              <button
                type="button"
                onClick={() => setHiddenByUser(!hiddenByUser)}
                className="bg-secondary text-white rounded-[10px] py-2 px-4 text-[16px]"
              >
                {revealed ? "Hide Numbers" : "Show Numbers"}
              </button>
            )}
            <button
              type="button"
              onClick={() => getDashboardSummary()}
              className="bg-supporting_blue text-white rounded-[10px] py-2 px-4 text-[16px]"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-white border border-primary text-primary rounded-[10px] p-4 mb-5">
            Dashboard data could not be loaded. Please try Refresh.
          </div>
        )}

        <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
          <StatCard
            title="Today's Sales"
            value={amount(summary?.salesToday)}
            note={`${count(summary?.servicesToday)} services`}
            highlight
          />
          <StatCard
            title="This Week"
            value={amount(summary?.salesThisWeek)}
            note={`${count(summary?.servicesThisWeek)} services since Monday`}
          />
          <StatCard
            title="This Month"
            value={amount(summary?.salesThisMonth)}
            note={`${count(summary?.servicesThisMonth)} services`}
          />
          <StatCard
            title="Collected This Month"
            value={amount(summary?.collectionsThisMonth)}
            note="Payments received"
          />
          <StatCard
            title="Customers Owe (Udhaar)"
            value={amount(summary?.receivablesTotal)}
            note={`${count(summary?.customersWithDues)} customers with dues`}
          />
          <StatCard
            title="Customers / Vehicles"
            value={`${count(summary?.totalCustomers)} / ${count(summary?.totalVehicles)}`}
            note="Active customers / registered vehicles"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-5">
          <Panel title="Sales vs Collections (last 12 months)" className="xl:col-span-2">
            <div className="h-[300px]">
              {revealed ? <Bar data={salesChart} options={salesChartOptions} /> : hiddenChart}
            </div>
          </Panel>
          <Panel title="Payment Types (this month)">
            <div className="h-[300px]">
              {!revealed ? (
                hiddenChart
              ) : paymentTypes.length > 0 ? (
                <Doughnut data={paymentChart} options={paymentChartOptions} />
              ) : (
                <p className="text-supporting_gray">No services this month yet.</p>
              )}
            </div>
          </Panel>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-5">
          <Panel title="Top Products (this month)">
            <Table
              className="custom-table"
              loading={loading}
              columns={productColumns}
              dataSource={summary?.topProducts ?? []}
              rowKey="productId"
              pagination={false}
              size="small"
              bordered={true}
            />
          </Panel>
          <Panel title="Highest Dues">
            <Table
              className="custom-table"
              loading={loading}
              columns={dueColumns}
              dataSource={summary?.topDues ?? []}
              rowKey="customerId"
              pagination={false}
              size="small"
              bordered={true}
            />
          </Panel>
          <Panel title="Low Stock (5 or less)">
            <Table
              className="custom-table"
              loading={loading}
              columns={stockColumns}
              dataSource={summary?.lowStock ?? []}
              rowKey="productId"
              pagination={false}
              size="small"
              bordered={true}
            />
          </Panel>
        </div>
      </div>
    </Layout>
  );
};

function mapStateToProps(state: any) {
  return {
    dashboard_Red: state.dashboard_Red,
  };
}

export default connect(mapStateToProps, Action)(HomePage);
