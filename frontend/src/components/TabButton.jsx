import React from "react";

const TabButton = ({ active, onClick, icon: Icon, label, color }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
      active
        ? `${color} text-white shadow-md`
        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
    }`}
  >
    <Icon className="w-5 h-5" />
    {label}
  </button>
);

export default TabButton;