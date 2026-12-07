/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import Layout from "../constant/Layout";
import { Input, message, Modal, Table } from "antd";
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

// The figures stay masked until this password is entered. It only keeps them off the screen for
// staff walking past: the API itself is open (see MEMORY.md). Only the SHA-256 hex of the password
// is kept here; to change it, put the hash of the new password in this constant
// (Git Bash: printf '%s' 'new-password' | sha256sum).
const DASHBOARD_PASSWORD_SHA256 = "dfe80cee399f6424e95369cfec914e7564695f4b9fed7363697f4c9507b21dad";

const MASK = "****";

const sha256Hex = async (text: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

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

  // Not persisted: the figures hide again whenever the page is left or reloaded
  const [revealed, setRevealed] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(false);

  const closePasswordModal = () => {
    setShowPasswordModal(false);
    setPassword("");
  };

  const checkPassword = async () => {
    if (!password) return;
    if (!window.crypto?.subtle) {
      // Only available over HTTPS or on localhost
      message.error("This browser cannot check the password on this address.");
      return;
    }
    setChecking(true);
    try {
      if ((await sha256Hex(password)) === DASHBOARD_PASSWORD_SHA256) {
        setRevealed(true);
        closePasswordModal();
      } else {
        message.error("Wrong password");
        setPassword("");
      }
    } finally {
      setChecking(false);
    }
  };

  const amount = (value: number) => (revealed ? formatAmount(value) : `Rs:${MASK}`);
  const count = (value: number) => (revealed ? String(value ?? 0) : MASK);

  const summary = dashboard_Red?.data?.data;
  const loading = dashboard_Red?.loading;
  const error = !loading && !summary && dashboard_Red?.dataSingle?.length > 0;

  const hiddenChart = (
    <button
      type="button"
      onClick={() => setShowPasswordModal(true)}
      className="h-full w-full flex items-center justify-center rounded-[10px] bg-gray-50 text-supporting_gray text-[16px]"
    >
      Hidden. Click to enter password
    </button>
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
          <p className="text-[24px] text-supporting_gray border-l border-[#000000] pl-4">Dashboard</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => (revealed ? setRevealed(false) : setShowPasswordModal(true))}
              className="bg-secondary text-white rounded-[10px] py-2 px-4 text-[16px]"
            >
              {revealed ? "Hide Numbers" : "Show Numbers"}
            </button>
            <button
              type="button"
              onClick={() => getDashboardSummary()}
              className="bg-supporting_blue text-white rounded-[10px] py-2 px-4 text-[16px]"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        <Modal
          title="Enter password to show numbers"
          open={showPasswordModal}
          onOk={checkPassword}
          onCancel={closePasswordModal}
          okText="Show"
          confirmLoading={checking}
          destroyOnClose
        >
          <Input.Password
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onPressEnter={checkPassword}
            placeholder="Password"
            autoComplete="off"
          />
        </Modal>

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
