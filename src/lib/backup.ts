import template from "../../src-tauri/courses/custom_course_template.json";
import { api, isTauri } from "./tauri";

export function exportBackupToFile(): Promise<boolean> {
  return api.exportBackupToFile();
}

export async function downloadCourseTemplateToFile(): Promise<boolean> {
  if (isTauri()) return api.exportCourseTemplateToFile();

  const blob = new Blob([JSON.stringify(template, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "openlingo-custom-course-template.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  return true;
}
