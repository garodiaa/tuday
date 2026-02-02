import {
  IoCalendarOutline,
  IoGridOutline,
  IoPeopleOutline,
  IoPersonOutline,
} from "react-icons/io5";

export function BottomNav({ activeTab, onChangeTab }) {
  return (
    <div className="dock dock-sm z-50 pb-safe bg-base-100 border-t border-base-200">
      <button
        className={`${activeTab === "calendar" ? "dock-active text-primary" : ""}`}
        onClick={() => onChangeTab("calendar")}
      >
        <IoCalendarOutline className="size-[1.5em]" />
        <span className="dock-label">Calendar</span>
      </button>
      <button
        className={`${activeTab === "overview" ? "dock-active text-primary" : ""}`}
        onClick={() => onChangeTab("overview")}
      >
        <IoGridOutline className="size-[1.5em]" />
        <span className="dock-label">Overview</span>
      </button>
      <button
        className={`${activeTab === "students" ? "dock-active text-primary" : ""}`}
        onClick={() => onChangeTab("students")}
      >
        <IoPeopleOutline className="size-[1.5em]" />
        <span className="dock-label">Students</span>
      </button>
      <button
        className={`${activeTab === "profile" ? "dock-active text-primary" : ""}`}
        onClick={() => onChangeTab("profile")}
      >
        <IoPersonOutline className="size-[1.5em]" />
        <span className="dock-label">Profile</span>
      </button>
    </div>
  );
}
