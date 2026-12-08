import React from "react";
import servicesSvg from "../assets/images/services-logo.svg";
import plusIcon from "../assets/images/plus-icon.svg";

type LayoutHeaderProps = {
  value?:string;
  titleName?: string;
  onAddNew?: () => void;
  // The "Today / This Week / This Month" pills were hardcoded numbers; they are no longer drawn,
  // the prop stays so existing pages compile. Real figures live on the Dashboard.
  removeStatistics?: boolean;
  removeBtn?: boolean;
  dateExist?: boolean;
  addBtnText?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;

};

const fieldClass =
  "h-10 rounded-lg border border-gray-300 bg-white px-3 text-[14px] text-gray-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

const SearchIcon = () => (
  <svg
    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const LayoutHeader: React.FC<LayoutHeaderProps> = ({
  titleName,
  onAddNew,
  value,
  removeBtn = false,
  dateExist,
  addBtnText = "Add New",
  onKeyDown,
  onChange
}) => {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary shadow-sm">
          <img className="h-6 w-6 brightness-0 invert" src={servicesSvg} alt="" />
        </div>
        <h1 className="text-[22px] font-semibold text-gray-800">{titleName}</h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {dateExist ? (
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-[14px] text-gray-600">
              From
              <input type="date" className={`${fieldClass} w-[160px]`} value={value} />
            </label>
            <label className="flex items-center gap-2 text-[14px] text-gray-600">
              To
              <input type="date" className={`${fieldClass} w-[160px]`} />
            </label>
          </div>
        ) : (
          <div className="relative">
            <SearchIcon />
            <input
              type="text"
              className={`${fieldClass} w-[320px] max-w-full pl-9`}
              placeholder="Search..."
              onChange={onChange}
              onKeyDown={onKeyDown}
            />
          </div>
        )}

        {!removeBtn && (
          <button
            type="button"
            onClick={onAddNew}
            className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-[14px] font-semibold text-white"
          >
            <img className="h-3.5 w-3.5" src={plusIcon} alt="" />
            {addBtnText}
          </button>
        )}
      </div>
    </div>
  );
};

export default LayoutHeader;
