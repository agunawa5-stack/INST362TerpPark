
// groups parking sections that share the same permit assignment
export const lotGroups = {
  "1": ["1B", "1C", "1D", "1F"],
  "2": ["2A", "2B"],
  "4": ["4A", "4B", "4C", "4J", "4N"],
  "9": ["9B"],
  "11": ["11B"],
  "16": ["16A", "16B", "16F"],
  "18": ["18A", "18B"],
};

// gets the permit assignment group for a lot
export function getAssignmentCode(lotCode) {
  const code = String(lotCode || "").trim().toUpperCase();

  for (const [group, sections] of Object.entries(lotGroups)) {
    if (sections.includes(code) || group === code) {
      return group;
    }
  }

  // keeps other lots separate unless we add a group
  return code;
}
