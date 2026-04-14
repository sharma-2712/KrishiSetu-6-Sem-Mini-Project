import React, { useState, useLayoutEffect, useRef, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { gsap } from "gsap";
import { useTranslation } from "react-i18next";
import { Camera, UploadCloud, AlertTriangle, Loader2, CheckCircle, TrendingUp } from "lucide-react";
import Header2 from "../components/Header2";
import { useFormStore } from "../store/useFormStore";

const DiseaseDetectionPage = () => {
  const { t, i18n } = useTranslation();
  const [file, setFile] = useState(null);
  const componentRef = useRef(null);

  const {
    isUploading,
    isLoadingData,
    currentPrediction,
    currentRecommendation,
    uploadImage,
    getUserDiseaseData,
  } = useFormStore();

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      gsap.from(".animate-in", {
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out",
      });
    }, componentRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    getUserDiseaseData();
    return () => {
      if (file) URL.revokeObjectURL(file.preview);
    };
  }, []);

  const onDrop = useCallback((acceptedFiles) => {
    const acceptedFile = acceptedFiles[0];
    if (acceptedFile) {
      setFile(Object.assign(acceptedFile, {
        preview: URL.createObjectURL(acceptedFile),
      }));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpeg", ".jpg", ".png"] },
    multiple: false,
  });

  const handleStartDiagnosis = async () => {
    if (file) {
      await uploadImage(file);
    }
  };

  const renderRecommendationCard = () => {
    if (isLoadingData) {
      return (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-green-600 mr-2" />
          <span className="text-gray-600">{t("loading_data")}</span>
        </div>
      );
    }

    if (!currentPrediction || !currentRecommendation) {
      return (
        <div className="text-center py-16">
          <Camera className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-800">{t("upload_start_title")}</h3>
          <p className="text-gray-500 mt-2 max-w-xs mx-auto">{t("upload_start_desc")}</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-lg border border-green-200">
          <div className="flex items-center mb-3">
            <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-800">{t("detection_result")}</h3>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">{t("disease_label")}:</p>
            <p className="text-lg font-medium text-gray-800">
              {/* This handles the dynamic disease name from MongoDB */}
              {t(currentPrediction?.disease, { defaultValue: currentPrediction?.disease })}
            </p>
            <div className="flex items-center">
              <TrendingUp className="w-4 h-4 text-blue-600 mr-1" />
              <span className="text-sm text-gray-600">
                {t("confidence_label")}: {currentPrediction?.confidence ? `${currentPrediction.confidence}%` : "N/A"}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <span className="w-2 h-2 bg-green-600 rounded-full mr-2"></span>
            {t("ai_recommendations")}
          </h3>

          <div className="space-y-4">
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <h4 className="font-semibold text-red-800 mb-2">{t("treatment_label")}</h4>
              <p className="text-sm text-gray-700">
                {/* Dynamically translates treatment instructions */}
                {t(currentRecommendation?.treatment, { defaultValue: currentRecommendation?.treatment })}
              </p>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <h4 className="font-semibold text-yellow-800 mb-2">{t("prevention_label")}</h4>
              <p className="text-sm text-gray-700">
                {t(currentRecommendation?.prevention, { defaultValue: currentRecommendation?.prevention })}
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h4 className="font-semibold text-green-800 mb-2">{t("recommended_fertilizers")}</h4>
              <div className="text-sm text-gray-700">
                {currentRecommendation?.fertilizers?.length > 0 ? (
                  <ul className="list-disc list-inside space-y-1">
                    {currentRecommendation.fertilizers.map((fert, i) => (
                      <li key={i}>{t(fert, { defaultValue: fert })}</li>
                    ))}
                  </ul>
                ) : <span>N/A</span>}
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">{t("watering_schedule")}</h4>
              <p className="text-sm text-gray-700">
                {t(currentRecommendation?.watering_schedule, { defaultValue: currentRecommendation?.watering_schedule })}
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h4 className="font-semibold text-purple-800 mb-2">{t("general_care")}</h4>
              <p className="text-sm text-gray-700">
                {t(currentRecommendation?.general_care, { defaultValue: currentRecommendation?.general_care })}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <main ref={componentRef} key={i18n.language} className="bg-green-50/50 font-sans min-h-screen py-20 mt-10">
      <div className="container mx-auto px-4">
        <Header2 />
        <div className="text-center mb-12 animate-in">
          <div className="inline-block bg-green-600 text-white p-4 rounded-full mb-4">
            <Camera className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 flex items-center justify-center gap-3">
            <span>📸</span> {t("disease_page_title")}
          </h1>
          <p className="mt-4 text-lg max-w-2xl mx-auto text-gray-600">{t("disease_page_desc")}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-8 animate-in" style={{ animationDelay: "0.2s" }}>
            <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-800">{t("upload_title")}</h2>
              <p className="text-gray-500 mt-1">{t("upload_subtitle")}</p>

              <div {...getRootProps()} className={`mt-6 p-10 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? "border-green-600 bg-green-50" : "border-gray-300 hover:border-green-500"}`}>
                <input {...getInputProps()} />
                <UploadCloud className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <p className="text-lg font-semibold text-gray-700">{isDragActive ? t("drop_here") : t("drag_drop_text")}</p>
                {!isDragActive && <p className="text-gray-500 my-2">{t("click_to_browse")}</p>}
              </div>

              {file && (
                <div className="mt-6">
                  <div className="mb-4 rounded-lg overflow-hidden border">
                    <img src={file.preview} alt="Preview" className="w-full h-auto object-cover max-h-64" />
                  </div>
                  <button onClick={handleStartDiagnosis} disabled={isUploading} className="w-full bg-green-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center">
                    {isUploading ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> {t("processing")}</> : t("start_diagnosis")}
                  </button>
                </div>
              )}
            </div>
            
            <div className="p-8 rounded-xl border border-yellow-300 bg-yellow-50/50 animate-in" style={{ animationDelay: "0.4s" }}>
              <div className="flex items-start">
                <AlertTriangle className="w-6 h-6 text-yellow-600 mr-4 mt-1" />
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">{t("photo_tips_title")}</h3>
                  <ul className="mt-3 list-disc list-inside text-gray-600 space-y-1 text-sm">
                    <li>{t("tip_1")}</li>
                    <li>{t("tip_2")}</li>
                    <li>{t("tip_3")}</li>
                    <li>{t("tip_4")}</li>
                    <li>{t("tip_5")}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm sticky top-28 animate-in max-h-screen overflow-y-auto" style={{ animationDelay: "0.3s" }}>
            {renderRecommendationCard()}
          </div>
        </div>
      </div>
    </main>
  );
};

export default DiseaseDetectionPage;