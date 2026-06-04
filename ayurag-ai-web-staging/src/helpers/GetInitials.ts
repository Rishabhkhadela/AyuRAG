export function getInitials(fullName = "") {
  if (!fullName) return "";

  return fullName
    .trim()
    .split(/\s+/) 
    .map(word => word.charAt(0).toUpperCase())
    .join("");
}