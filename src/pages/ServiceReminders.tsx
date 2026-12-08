/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useRef, useState } from "react";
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

// How chats open: the WhatsApp Desktop app (whatsapp:// link, no landing page) or wa.me in a browser tab
type OpenMode = "desktop" | "web";
const MODE_STORAGE_KEY = "onestar.reminderOpenMode";
const LIMIT_STORAGE_KEY = "onestar.reminderDailyLimit";
const DEFAULT_DAILY_LIMIT = 40;
const DAILY_LIMIT_OPTIONS = [20, 40, 60, 100];

// Many identical messages to people who have not saved the number can get it flagged as spam, so
// sends are capped per day. Counted per computer (localStorage), keyed by the local date.
const sentTodayKey = () => `onestar.reminderSent.${new Date().toLocaleDateString("en-CA")}`;
const readSentToday = () => Number(localStorage.getItem(sentTodayKey()) || 0);
const countSentToday = () => {
  const next = readSentToday() + 1;
  localStorage.setItem(sentTodayKey(), String(next));
  return next;
};

const chatUrl = (mode: OpenMode, phone: string, text: string) =>
  mode === "desktop"
    ? `whatsapp://send?phone=${phone}&text=${encodeURIComponent(text)}`
    : `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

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

  const [openMode, setOpenMode] = useState<OpenMode>(
    () => (localStorage.getItem(MODE_STORAGE_KEY) as OpenMode) || "web"
  );
  const [dailyLimit, setDailyLimit] = useState<number>(
    () => Number(localStorage.getItem(LIMIT_STORAGE_KEY)) || DEFAULT_DAILY_LIMIT
  );
  const [sentToday, setSentToday] = useState<number>(readSentToday);
  const remainingToday = Math.max(dailyLimit - sentToday, 0);

  const saveOpenMode = (mode: OpenMode) => {
    setOpenMode(mode);
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  };

  const saveDailyLimit = (limit: number) => {
    setDailyLimit(limit);
    localStorage.setItem(LIMIT_STORAGE_KEY, String(limit));
  };

  // Must run from a click: browsers block tabs and app links opened without one
  const openChat = (row: any) => {
    const phone = toWhatsAppNumber(row.mobileNumber);
    if (!phone) return false;
    const url = chatUrl(openMode, phone, buildMessage(template, row));
    if (openMode === "desktop") window.location.href = url;
    else window.open(url, "onestar-whatsapp"); // one tab, reused for every chat
    return true;
  };

  const markSent = async (row: any) => {
    const res = await markReminderSent({ vehicleId: row.vehicleId, serviceId: row.lastServiceId });
    if (res?.success) setSentToday(countSentToday());
    return !!res?.success;
  };

  const sendReminder = async (row: any) => {
    if (!openChat(row) || status === "sent") return;

    if (await markSent(row)) {
      message.success(`${row.vehicleNumber} marked as sent`);
      loadReminders();
    } else {
      message.error("WhatsApp opened, but it could not be marked as sent. Please try again.");
    }
  };

  // ---- Queue mode: open each due customer in turn; staff press Send in WhatsApp, then Next here ----
  const [queue, setQueue] = useState<any[] | null>(null);
  const [queueIndex, setQueueIndex] = useState(0);
  const [queueStats, setQueueStats] = useState({ sent: 0, skipped: 0 });
  const [queueBusy, setQueueBusy] = useState(false);
  const lastNextAt = useRef(0);

  const finishQueue = (reason: string) => {
    setQueue(null);
    setQueueIndex(0);
    message.success(reason, 6);
    loadReminders();
  };

  const startQueue = async () => {
    if (remainingToday === 0) return;
    setQueueBusy(true);
    const res = await getDueReminders({
      pageNumber: 1,
      pageSize: remainingToday,
      minDays: RANGES[rangeIndex].minDays,
      maxDays: RANGES[rangeIndex].maxDays,
      status: "pending",
      searchText,
    });
    setQueueBusy(false);

    const list: any[] = (res?.data?.data ?? []).filter((r: any) => toWhatsAppNumber(r.mobileNumber));
    if (!res?.success) {
      message.error(res?.message || "Could not load the reminder list.");
      return;
    }
    if (list.length === 0) {
      message.info("No reminders with a valid mobile number are due in this range.");
      return;
    }

    setQueue(list);
    setQueueIndex(0);
    setQueueStats({ sent: 0, skipped: 0 });
    setCurrentPage(1);
    openChat(list[0]);
  };

  const advanceQueue = (stats: { sent: number; skipped: number }, sentSoFar: number) => {
    if (!queue) return;
    const next = queueIndex + 1;
    const summary = `Done: ${stats.sent} sent, ${stats.skipped} skipped.`;
    if (sentSoFar >= dailyLimit) {
      finishQueue(`${summary} Today's limit of ${dailyLimit} is reached; continue tomorrow.`);
    } else if (next >= queue.length) {
      finishQueue(summary);
    } else {
      setQueueIndex(next);
      openChat(queue[next]);
    }
  };

  const sentAndNext = async () => {
    if (!queue || queueBusy) return;
    // Ignore a double press of Enter
    if (Date.now() - lastNextAt.current < 800) return;
    lastNextAt.current = Date.now();

    setQueueBusy(true);
    const ok = await markSent(queue[queueIndex]);
    setQueueBusy(false);
    if (!ok) {
      message.error("Could not mark this one as sent. Check the connection and press Next again.");
      return;
    }
    const stats = { ...queueStats, sent: queueStats.sent + 1 };
    setQueueStats(stats);
    advanceQueue(stats, readSentToday());
  };

  const skipCurrent = () => {
    if (!queue || queueBusy) return;
    const stats = { ...queueStats, skipped: queueStats.skipped + 1 };
    setQueueStats(stats);
    advanceQueue(stats, readSentToday());
  };

  // Enter = "Sent, next" while the queue runs (but not while typing in a field)
  const sentAndNextRef = useRef(sentAndNext);
  sentAndNextRef.current = sentAndNext;
  useEffect(() => {
    if (!queue) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key !== "Enter" || ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName)) return;
      e.preventDefault();
      sentAndNextRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [queue]);

  const current = queue?.[queueIndex];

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
            disabled={!valid || !!queue}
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
          <p className="text-[22px] font-semibold text-gray-800 border-l-4 border-primary pl-3">WhatsApp Reminders</p>
          <div className="flex items-center gap-3">
            {can(P.RemindersSend) && (
              <>
                <span className="text-supporting_gray text-[14px]">
                  Sent today: {sentToday} / {dailyLimit}
                </span>
                <button
                  type="button"
                  disabled={!!queue || queueBusy || status !== "pending" || remainingToday === 0}
                  title={
                    remainingToday === 0
                      ? "Today's limit is reached"
                      : status !== "pending"
                        ? "Switch to To Send"
                        : "Open each due customer in turn"
                  }
                  onClick={startQueue}
                  className="flex items-center gap-2 bg-[#25D366] text-white rounded-[10px] py-2 px-4 text-[16px] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <FaWhatsapp size={20} />
                  {queueBusy && !queue ? "Loading..." : `Start Sending (${Math.min(remainingToday, totalRecords)})`}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setShowTemplate(!showTemplate)}
              className="bg-supporting_blue text-white rounded-[10px] py-2 px-4 text-[16px]"
            >
              {showTemplate ? "Close Settings" : "Message & Settings"}
            </button>
          </div>
        </div>

        {queue && current && (
          <div className="bg-white border-2 border-[#25D366] rounded-[10px] p-4 shadow-sm mb-5 flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[260px]">
              <p className="text-[13px] text-supporting_gray">
                Customer {queueIndex + 1} of {queue.length} · Sent {queueStats.sent} · Skipped {queueStats.skipped}
              </p>
              <p className="text-[20px] font-bold">
                {titleCase(current.customerName)} — {current.vehicleNumber}
              </p>
              <p className="text-supporting_gray">
                {current.mobileNumber} · last service {formatDate(current.lastServiceDate)} ({current.daysSinceService} days)
              </p>
              <p className="text-[13px] text-supporting_gray mt-1">
                Press <b>Send</b> in WhatsApp, come back here, then press <b>Enter</b> or <b>Sent, Next</b>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openChat(current)}
                className="border border-gray-300 rounded-[10px] py-2 px-3"
              >
                Open Again
              </button>
              <button
                type="button"
                disabled={queueBusy}
                onClick={skipCurrent}
                className="border border-gray-300 rounded-[10px] py-2 px-3 disabled:opacity-40"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={() => finishQueue(`Stopped: ${queueStats.sent} sent, ${queueStats.skipped} skipped.`)}
                className="border border-primary text-primary rounded-[10px] py-2 px-3"
              >
                Stop
              </button>
              <button
                type="button"
                disabled={queueBusy}
                onClick={sentAndNext}
                className="bg-[#25D366] text-white rounded-[10px] py-2 px-5 text-[16px] font-bold disabled:opacity-40"
              >
                {queueBusy ? "Saving..." : queueIndex + 1 < queue.length ? "Sent, Next ⏎" : "Sent, Finish ⏎"}
              </button>
            </div>
          </div>
        )}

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

            <div className="mt-5 flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <span className="text-supporting_gray">Open chats in</span>
                <Segmented
                  value={openMode}
                  onChange={(value) => saveOpenMode(value as OpenMode)}
                  options={[
                    { label: "WhatsApp Web", value: "web" },
                    { label: "WhatsApp Desktop app", value: "desktop" },
                  ]}
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-supporting_gray">Daily limit</span>
                <Select
                  value={dailyLimit}
                  onChange={saveDailyLimit}
                  options={DAILY_LIMIT_OPTIONS.map((n) => ({ label: `${n} messages`, value: n }))}
                  style={{ width: 150 }}
                />
              </div>
            </div>
            <p className="text-[13px] text-supporting_gray mt-2">
              Desktop app needs WhatsApp installed on this computer; the browser may ask once to allow opening it (tick
              "Always allow"). Keep the daily limit low: many identical messages in one day can get the number blocked.
            </p>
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
