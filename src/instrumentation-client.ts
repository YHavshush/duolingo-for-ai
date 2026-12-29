import { reportCrash } from "@/lib/analytics/report";

// Errors outside the error screens, such as in a click or a forgotten promise.
window.addEventListener("error", (event) => reportCrash(event.error, "script"));
window.addEventListener("unhandledrejection", (event) => reportCrash(event.reason, "promise"));
