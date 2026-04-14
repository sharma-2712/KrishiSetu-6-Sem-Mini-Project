import { axiosInstance } from "../lib/axios.js"; // Adjust path to your instance file

export const getDynamicTranslations = async (lang) => {
  try {
    // This calls http://localhost:3000/api/translate/hi (or whatever lang is passed)
    const response = await axiosInstance.get(`/translate/${lang}`);
    return response.data;
  } catch (error) {
    console.error("Translation Fetch Error:", error);
    return null;
  }
};