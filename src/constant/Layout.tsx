import React, { useState } from "react";
import SideBar from "../components/SideBar";
import MenuIcon from "../assets/images/burger-menu.svg";

type LayoutProps = {
  children?: React.ReactNode;
};

// Every page mounts its own Layout, so the open/closed choice is kept for the browser tab
const SIDEBAR_KEY = "onestar.sidebarOpen";

const initialOpen = () => {
  const saved = sessionStorage.getItem(SIDEBAR_KEY);
  return saved === null ? window.innerWidth >= 1024 : saved === "1";
};

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isOpen, setIsOpenState] = useState<boolean>(initialOpen);

  const setIsOpen = (open: boolean) => {
    sessionStorage.setItem(SIDEBAR_KEY, open ? "1" : "0");
    setIsOpenState(open);
  };

  return (
    <div className="flex h-screen bg-[#f5f6f8]">
      <SideBar isOpen={isOpen} setIsOpen={setIsOpen} />
      <main
        className={`transition-all duration-300 ${
          isOpen ? "ml-[260px]" : "ml-0"
        } flex-1 min-w-0 px-6 py-6 lg:px-8 overflow-auto`}
      >
        {!isOpen && (
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setIsOpen(true)}
            className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm hover:bg-gray-50"
          >
            <img className="h-6 w-6" src={MenuIcon} alt="" />
          </button>
        )}
        {children}
      </main>
    </div>
  );
};

export default Layout;
