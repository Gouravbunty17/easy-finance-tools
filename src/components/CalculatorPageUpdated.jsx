import React from "react";
import { calculatorPageModified } from "../config/calculatorPageDates.mjs";
export default function CalculatorPageUpdated({ route, language = "en-CA" }) {
  const date = calculatorPageModified(route);
  if (!date) return null;
  const label = language === "fr-CA" ? "Page mise à jour" : "Page updated";
  const formatted = new Intl.DateTimeFormat(language, {dateStyle:"long",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));
  return <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{label}: <time data-page-modified="true" dateTime={date}>{formatted}</time></p>;
}
