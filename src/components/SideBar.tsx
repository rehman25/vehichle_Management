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
    { name: "Logout", icon: logoutSvg, route: LOGOUT_ROUTE },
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

  return (
    <div
      className={`fixed top-0 left-0 h-full  transition-all duration-300 ${
        isOpen ? "w-[20%]" : "w-0"
      } overflow-y-auto`}
    >
      <div className="relative flex justify-center px-6 pt-5">
        <div onClick={() => navigate(firstAllowedRoute() ?? "/sign-in")} className="cursor-pointer">
          <img className="h-[130px] w-auto" src={logo} alt="app-logo" />
        </div>
        <div onClick={() => setIsOpen(!isOpen)} className="absolute top-5 right-5 cursor-pointer">
          <img src={closeIcon} alt="closeIcon" />
        </div>
      </div>

      <div className="mt-5">
        {isOpen &&
          menuItems.map((item, index) => (
            <div key={index} className="flex flex-col">
              <div
                onClick={() =>
                  item.isDropDown
                    ? toggleDropdown(index)
                    : handleActive(item.route)
                }
                className={`cursor-pointer flex items-center justify-start px-10 py-3 ${
                  activeMenu === item.route ? "bg-secondary" : "bg-transparent"
                }`}
              >
                <div
                  className={`transition-all ${
                    activeMenu === item.route
                      ? "filter invert hue-rotate-90"
                      : ""
                  }`}
                >
                  <img src={item.icon} alt={`${item.name}-icon`} style={{width:"35px", height:"25px"}} />
                </div>

                <span
                  className={`mx-5 text-[14px] ${
                    activeMenu === item.route
                      ? "text-[#ffffff]"
                      : "text-[#000000]"
                  }`}
                >
                  {item.name}
                </span>
                {item.isDropDown && (
                  <div>
                    <img
                      src={downArrow}
                      alt={`downArrow`}
                      className={`transition-transform ${
                        openDropdowns[index] ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                )}
              </div>

              {item.isDropDown && openDropdowns[index] && (
                <div className="px-10 my-2">
                  {item.dropdownItems?.map((dropdownItem, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleActive(dropdownItem.route)}
                      className={`cursor-pointer py-2 px-4 ${
                        activeMenu === dropdownItem.route
                          ? "bg-secondary text-[#ffffff]"
                          : "bg-transparent text-[#000000]"
                      }`}
                    >
                      <span className="mx-5 text-[14px]">
                        {dropdownItem.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
      </div>

      {isOpen && user && (
        <div className="mx-6 my-6 border-t border-gray-200 pt-4">
          <p className="text-[14px] text-[#000000] font-bold">{user.fullName || user.username}</p>
          <p className="text-[13px] text-supporting_gray">{user.roleName}</p>
          <button
            type="button"
            onClick={() => setShowChangePassword(true)}
            className="mt-2 text-[13px] text-supporting_blue underline"
          >
            Change password
          </button>
        </div>
      )}
      <ChangePasswordModal open={showChangePassword} onClose={() => setShowChangePassword(false)} />
    </div>
  );
};

export default SideBar;
