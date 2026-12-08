/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useState } from "react";
import Layout from "../constant/Layout";
import { Input, message, Pagination, Segmented, Select, Table } from "antd";
import { connect } from "react-redux";
import { can } from "../auth/session";
import { P } from "../auth/permissions";
import { FaWhatsapp } from "react-icons/fa";
import * as Action from "../store/slice/reminder/index";

// Free WhatsApp reminders: each button opens a wa.me chat with the message typed in, and staff press
// Send themselves. Nothing is sent by the server; the API only lists who is due and records clicks.

const RANGES = [
  { label: "30–60 days", minDays: 30, maxDays: 60 },
  { label: "30–90 days", minDays: 30, maxDays: 90 },
  { label: "30–180 days", minDays: 30, maxDays: 180 },
];

const TEMPLATE_STORAGE_KEY = "onestar.reminderTemplate";

const DEFAULT_TEMPLATE = `Assalam o Alaikum {name},

Aap ki gaari {vehicle} ki pichli service {date} ko One Star Lube & Autos par hui thi ({days} din pehle). Ab oil change / service ka waqt ho gaya hai.

Aaj hi tashreef layein. Shukriya!
One Star Lube & Autos
Main Star Gate, Karachi
0311-3311125`;

// "03211234567", "+92 321 1234567", "3211234567" -> "923211234567"; anything else -> null
const toWhatsAppNumber = (mobile: string): string | null => {
  let digits = (mobile || "").replace(/\D/g, "");
  if (digits.startsWith("0092")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) digits = "92" + digits.slice(1);
  if (digits.startsWith("3") && digits.length === 10) digits = "92" + digits;
  return /^923\d{9}$/.test(digits) ? digits : null;
};

const titleCase = (text: string) =>
  (text || "").toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()).trim();

const formatDate = (value: string) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "";

// The API returns UTC without a zone suffix
const formatSentAt = (value: string) => {
  if (!value) return "";
  const utc = /Z|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`;
  return new Date(utc).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const buildMessage = (template: string, row: any) =>
  template
    .replace(/\{name\}/g, titleCase(row.customerName))
    .replace(/\{vehicle\}/g, row.vehicleNumber || "")
    .replace(/\{model\}/g, titleCase(row.vehicleModel))
    .replace(/\{date\}/g, formatDate(row.lastServiceDate))
    .replace(/\{days\}/g, String(row.daysSinceService ?? ""))
    .replace(/\{reading\}/g, String(row.lastReading ?? ""));

interface ServiceRemindersProps {
  reminder_Red: any;
  getDueReminders: (params: any) => any;
  markReminderSent: (body: any) => any;
}

const ServiceReminders: React.FC<ServiceRemindersProps> = ({
  reminder_Red,
  getDueReminders,
  markReminderSent,
}) => {
  const [status, setStatus] = useState<"pending" | "sent">("pending");
  const [rangeIndex, setRangeIndex] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [showTemplate, setShowTemplate] = useState(false);
  const [template, setTemplate] = useState<string>(
    () => localStorage.getItem(TEMPLATE_STORAGE_KEY) || DEFAULT_TEMPLATE
  );

  const loadReminders = useCallback(() => {
    getDueReminders({
      pageNumber: currentPage,
      pageSize,
      minDays: RANGES[rangeIndex].minDays,
      maxDays: RANGES[rangeIndex].maxDays,
      status,
      searchText,
    });
  }, [getDueReminders, currentPage, pageSize, rangeIndex, status, searchText]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  // Wait for typing to pause before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchText(searchInput.trim());
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const saveTemplate = (value: string) => {
    setTemplate(value);
    localStorage.setItem(TEMPLATE_STORAGE_KEY, value);
  };

  const sendReminder = async (row: any) => {
    const phone = toWhatsAppNumber(row.mobileNumber);
    if (!phone) return;

    // Opened straight from the click so the browser does not block it; one tab is reused
    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(buildMessage(template, row))}`,
      "onestar-whatsapp"
    );

    if (status === "sent") return;

    const res = await markReminderSent({ vehicleId: row.vehicleId, serviceId: row.lastServiceId });
    if (res?.success) {
      message.success(`${row.vehicleNumber} marked as sent`);
      loadReminders();
    } else {
      message.error("WhatsApp opened, but it could not be marked as sent. Please try again.");
    }
  };

  const result = reminder_Red?.data?.data;
  const rows: any[] = result?.data ?? [];
  const totalRecords: number = result?.totalCount ?? 0;

  const columns: any[] = [
    {
      title: "Customer",
      dataIndex: "customerName",
      key: "customerName",
      render: (v: string) => titleCase(v),
    },
    { title: "Mobile", dataIndex: "mobileNumber", key: "mobileNumber" },
    {
      title: "Vehicle",
      key: "vehicle",
      render: (_: any, row: any) => (
        <span>
          {row.vehicleNumber}
          {row.vehicleModel && <span className="text-supporting_gray"> ({titleCase(row.vehicleModel)})</span>}
        </span>
      ),
    },
    {
      title: "Last Service",
      dataIndex: "lastServiceDate",
      key: "lastServiceDate",
      render: (v: string) => formatDate(v),
    },
    { title: "Days", dataIndex: "daysSinceService", key: "daysSinceService", width: 80 },
    ...(status === "sent"
      ? [
          {
            title: "Reminded",
            dataIndex: "reminderSentAt",
            key: "reminderSentAt",
            render: (v: string) => formatSentAt(v),
          },
        ]
      : []),
    {
      title: "Action",
      key: "action",
      width: 160,
      render: (_: any, row: any) => {
        if (!can(P.RemindersSend)) return null;
        const valid = toWhatsAppNumber(row.mobileNumber) !== null;
        return (
          <button
            type="button"
            disabled={!valid}
            title={valid ? "Open WhatsApp with the reminder typed in" : "Mobile number is not a valid Pakistani number"}
            onClick={() => sendReminder(row)}
            className="flex items-center gap-2 whitespace-nowrap bg-[#25D366] text-white rounded-[8px] py-1 px-3 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FaWhatsapp size={18} />
            {status === "sent" ? "Send Again" : "WhatsApp"}
          </button>
        );
      },
    },
  ];

  return (
    <Layout>
      <div className="p-2">
        <div className="flex items-center justify-between mb-5">
          <p className="text-[24px] text-supporting_gray border-l border-[#000000] pl-4">WhatsApp Reminders</p>
          <button
            type="button"
            onClick={() => setShowTemplate(!showTemplate)}
            className="bg-supporting_blue text-white rounded-[10px] py-2 px-4 text-[16px]"
          >
            {showTemplate ? "Close Message" : "Edit Message"}
          </button>
        </div>

        {showTemplate && (
          <div className="bg-white border border-gray-200 rounded-[10px] p-4 shadow-sm mb-5">
            <p className="text-[14px] text-supporting_gray mb-2">
              These words are replaced for each customer: {"{name}"}, {"{vehicle}"}, {"{model}"}, {"{date}"},{" "}
              {"{days}"}, {"{reading}"}. The message is saved on this computer.
            </p>
            <Input.TextArea
              value={template}
              onChange={(e) => saveTemplate(e.target.value)}
              autoSize={{ minRows: 6, maxRows: 14 }}
            />
            <button
              type="button"
              onClick={() => saveTemplate(DEFAULT_TEMPLATE)}
              className="mt-3 bg-primary text-white rounded-[10px] py-1 px-4 text-[14px]"
            >
              Reset to default
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Segmented
            value={status}
            onChange={(value) => {
              setStatus(value as "pending" | "sent");
              setCurrentPage(1);
            }}
            options={[
              { label: "To Send", value: "pending" },
              { label: "Already Sent", value: "sent" },
            ]}
          />
          <span className="text-supporting_gray">Last service</span>
          <Select
            value={rangeIndex}
            onChange={(value) => {
              setRangeIndex(value);
              setCurrentPage(1);
            }}
            options={RANGES.map((r, i) => ({ label: `${r.label} ago`, value: i }))}
            style={{ width: 160 }}
          />
          <Input
            allowClear
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, mobile or vehicle"
            style={{ width: 280 }}
          />
          <span className="ml-auto text-supporting_gray">
            {totalRecords} {status === "pending" ? "to send" : "sent"}
          </span>
        </div>

        <Table
          className="custom-table"
          loading={reminder_Red?.loading}
          columns={columns}
          dataSource={rows}
          rowKey={(row: any) => `${row.vehicleId}-${row.lastServiceId}`}
          pagination={false}
          bordered={false}
          scroll={{ x: true }}
          locale={{
            emptyText:
              status === "pending" ? "No reminders due in this range." : "No reminders sent in this range yet.",
          }}
        />

        <div className="mt-6 flex justify-end bg-white p-4 rounded-lg shadow-sm">
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={totalRecords}
            onChange={(page, size) => {
              setCurrentPage(size !== pageSize ? 1 : page);
              setPageSize(size);
            }}
            showSizeChanger
            pageSizeOptions={["15", "30", "50"]}
          />
        </div>
      </div>
    </Layout>
  );
};

function mapStateToProps(state: any) {
  return {
    reminder_Red: state.reminder_Red,
  };
}

export default connect(mapStateToProps, Action)(ServiceReminders);
