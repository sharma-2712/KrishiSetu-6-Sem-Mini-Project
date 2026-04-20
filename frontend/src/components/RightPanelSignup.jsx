import React from "react";
import { useTranslation } from "react-i18next"; // Added translation hook
import ThreeJSRainScene from "./ThreeJSRainScene";

const RightPanelSignup = () => {
  const { t } = useTranslation();

  return (
    <div className="hidden lg:flex w-1/2 relative">
      <div className="absolute inset-0">
        <ThreeJSRainScene />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-slate-900/20 flex items-center justify-center">
        <div className="text-center px-12 space-y-6">
          <div className="space-y-4">
            <h3 className="text-4xl font-bold text-white leading-tight">
              {t("signup_panel_title")}
            </h3>
            <p className="text-xl text-slate-200 leading-relaxed">
              {t("signup_panel_description")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 pt-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-400">24/7</div>
              <div className="text-sm text-slate-300">
                {t("stat_monitoring")}
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-400">AI</div>
              <div className="text-sm text-slate-300">
                {t("stat_predictions")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightPanelSignup;