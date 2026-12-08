import React, { useEffect, useState } from "react";
import logo from "../assets/images/onestar-logo.png";
import closeIcon from "../assets/images/close-icon.svg";
import dashboardSvg from "../assets/images/dashboard-icon.svg";
import servicesSvg from "../assets/images/services-logo.svg";
import customerSvg from "../assets/images/customer-icon.svg";
import Transfer from "../assets/images/transfer.svg"
import payment from "../assets/images/payment.svg"
import vehicle from "../assets/images/iconmonstr-car-3.svg"
import reportsSvg from "../assets/images/reports-icon.svg";
import itemSvg from '../assets/images/items-icon.svg'
import messageSvg from "../assets/images/message-icon.svg";
import logoutSvg from "../assets/images/logout-icon.svg";
import downArrow from "../assets/images/dropdown-icon.svg";
import { useLocation, useNavigate } from "react-router";
import { ADMIN_ONLY, P } from "../auth/permissions";
import { can, clearSession, firstAllowedRoute, getCurrentUser } from "../auth/session";
import ChangePasswordModal from "./ChangePasswordModal";

type MenuItem = {
  name: string;
  icon: string;
  route: string;
  permission?: string; // omitted = everyone signed in
  isDropDown?: boolean;
  dropdownItems?: { name: string; route: string; permission: string }[];
};

const LOGOUT_ROUTE = "/logout";

type SideBarProps = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};
const SideBar: React.FC<SideBarProps> = ({ isOpen, setIsOpen }) => {
  const [activeMenu, setActiveMenu] = useState<string>("");
  const navigate = useNavigate();
  const location = useLocation();
  const [openDropdowns, setOpenDropdowns] = useState<{
    [key: number]: boolean;
  }>({});

  const [showChangePassword, setShowChangePassword] = useState(false);
  const user = getCurrentUser();

  const handleActive = (route: string) => {
    if (route === LOGOUT_ROUTE) {
      clearSession();
      navigate("/sign-in", { replace: true });
      return;
    }
    setActiveMenu(route);
    navigate(route);
  };

  const toggleDropdown = (index: number) => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const allMenuItems: MenuItem[] = [
    { name: "Dashboard", icon: dashboardSvg, route: "/dashboard", permission: P.DashboardView },
    { name: "Services", icon: servicesSvg, route: "/services", permission: P.ServicesView },
    { name: "Customers", icon: customerSvg, route: "/customers", permission: P.CustomersView },
    { name: "Vehicle", icon: vehicle, route: "/Vehicle", permission: P.VehiclesView },
    { name: "Transfer", icon: Transfer, route: "/TransferVehicle", permission: P.VehiclesTransfer },
    { name: "Payment & Collection", icon: payment, route: "/PaymentCollections", permission: P.PaymentsAdd },
    { name: "Items", icon: itemSvg, route: "/items", permission: P.ItemsView },
    { name: "WhatsApp Reminders", icon: messageSvg, route: "/reminders", permission: P.RemindersView },
    // { name: "Sales", icon: salesSvg, route: "/sales" },
    // {
    //   name: "Expenses",
    //   icon: expenseSvg,
    //   route: "",
    //   isDropDown: true,
    //   dropdownItems: [
    //     { name: "Expense", route: "/expense" },
    //     { name: "Expenses Category", route: "/expense-category" },
    //     { name: "Expense Item", route: "/expense-item" },
    //   ],
    // },
    // { name: "Petty Cash", icon: cashSvg, route: "/petty-cash" },
    // { name: "Message Centre", icon: messageSvg, route: "/message-center" },
    // { name: "Inventory", icon: inventorySvg, route: "/inventory" },
    {
      name: "Reports",
      icon: reportsSvg,
      route: "",
      isDropDown: true,
      dropdownItems: [
        { name: "Customer Ledger", route: "/CustomerLedger", permission: P.ReportsCustomerLedger },
        { name: "Customer Balance", route: "/CustomerBalanceSummary", permission: P.ReportsCustomerBalance },
        { name: "General Transaction", route: "/GeneralTransaction", permission: P.ReportsGeneralTransaction },
        { name: "Credit Servicing", route: "/credit-servicing", permission: ADMIN_ONLY },
      ],
    },
    {
      name: "User Management",
      icon: customerSvg,
      route: "",
      isDropDown: true,
      dropdownItems: [
        { name: "Users", route: "/users", permission: P.UsersManage },
        { name: "Roles & Permissions", route: "/roles", permission: P.RolesManage },
      ],
    },
  ];

  // Only what the signed-in user's permissions allow; a dropdown with nothing left disappears
  const menuItems = allMenuItems
    .map((item) =>
      item.isDropDown ? { ...item, dropdownItems: item.dropdownItems?.filter((d) => can(d.permission)) } : item
    )
    .filter((item) =>
      item.isDropDown ? (item.dropdownItems?.length ?? 0) > 0 : !item.permission || can(item.permission)
    );

  useEffect(() => {
    const activeRoute = menuItems.find(
      (item) =>
        item.route === location.pathname ||
        (item.isDropDown &&
          item.dropdownItems?.some(
            (dropdownItem) => dropdownItem.route === location.pathname
          ))
    );

    if (activeRoute) {
      setActiveMenu(location.pathname);
      if (activeRoute.isDropDown) {
        const dropdownIndex = menuItems.indexOf(activeRoute);
        setOpenDropdowns((prev) => ({ ...prev, [dropdownIndex]: true }));
      }
    }
  }, [location]);

  const initials = (user?.fullName || user?.username || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const isActive = (route: string) => route !== "" && activeMenu === route;

  return (
    <aside
      className={`fixed top-0 left-0 z-20 h-full bg-white border-r border-gray-200 transition-all duration-300 ${
        isOpen ? "w-[260px]" : "w-0 border-r-0"
      } overflow-hidden`}
    >
      <div className="flex h-full w-[260px] flex-col">
        <div className="relative flex items-center justify-center px-5 pt-5 pb-3">
          <div onClick={() => navigate(firstAllowedRoute() ?? "/sign-in")} className="cursor-pointer">
            <img className="h-[84px] w-auto" src={logo} alt="One Star" />
          </div>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setIsOpen(!isOpen)}
            className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100"
          >
            <img className="h-4 w-4" src={closeIcon} alt="" />
          </button>
        </div>

        <nav className="thin-scroll flex-1 overflow-y-auto px-3 py-2">
          {menuItems.map((item, index) => {
            const childActive =
              item.isDropDown && item.dropdownItems?.some((d) => d.route === activeMenu);
            const active = isActive(item.route);
            return (
              <div key={index} className="mb-1 flex flex-col">
                <div
                  onClick={() => (item.isDropDown ? toggleDropdown(index) : handleActive(item.route))}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                    active
                      ? "bg-primary text-white shadow-sm"
                      : childActive
                      ? "bg-orange-50 text-primary"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <img
                    src={item.icon}
                    alt=""
                    className={`h-[22px] w-[22px] object-contain ${active ? "brightness-0 invert" : "opacity-80"}`}
                  />
                  <span className={`flex-1 text-[14px] ${active || childActive ? "font-semibold" : ""}`}>
                    {item.name}
                  </span>
                  {item.isDropDown && (
                    <img
                      src={downArrow}
                      alt=""
                      className={`h-3 w-3 opacity-60 transition-transform ${openDropdowns[index] ? "rotate-180" : ""}`}
                    />
                  )}
                </div>

                {item.isDropDown && openDropdowns[index] && (
                  <div className="ml-6 mt-1 border-l border-gray-200 pl-3">
                    {item.dropdownItems?.map((dropdownItem, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleActive(dropdownItem.route)}
                        className={`mb-0.5 cursor-pointer rounded-md px-3 py-2 text-[13.5px] transition-colors ${
                          isActive(dropdownItem.route)
                            ? "bg-primary font-semibold text-white"
                            : "text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {dropdownItem.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {user && (
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-secondary text-[14px] font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-gray-800">{user.fullName || user.username}</p>
                <p className="truncate text-[12px] text-gray-500">{user.roleName}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setShowChangePassword(true)}
                className="flex-1 rounded-lg border border-gray-200 px-2 py-1.5 text-[12.5px] text-gray-700 hover:bg-gray-50"
              >
                Change password
              </button>
              <button
                type="button"
                onClick={() => handleActive(LOGOUT_ROUTE)}
                className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-[12.5px] text-gray-700 hover:border-primary hover:text-primary"
              >
                <img src={logoutSvg} alt="" className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
      <ChangePasswordModal open={showChangePassword} onClose={() => setShowChangePassword(false)} />
    </aside>
  );
};

export default SideBar;
