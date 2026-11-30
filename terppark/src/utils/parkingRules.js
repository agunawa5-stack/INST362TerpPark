
 // figures out if someone can park in a lot based on their selected filters

import { getAssignmentCode } from "./lotGroups";

// connects the user's selected permit to the permit categories in our data
const permitCategoryMap = {
  commuter: "commuter",
  resident: "resident",
  overnight: "overnight",
  staff: "faculty_staff",
};

// checks if the parking lot supports the user's permit category
function matchesPermitCategory(lot, selectedPermit) {
  const category = permitCategoryMap[selectedPermit];

  return Boolean(
    category && lot.permitCategory?.includes(category)
  );
}

// gets the date and time that the user wants to park
export function getParkingDateTime(parkingTime, selectedDateTime) {
  if (parkingTime === "now") return new Date();
  if (!selectedDateTime) return null;

  const date = new Date(selectedDateTime);
  return Number.isNaN(date.getTime()) ? null : date;
}

// checks the parking lot's rules using the filters selected by the user
export function getParkingStatus(lot, filters) {
  const {
    parkingType,
    selectedPermit,
    assignedLots = [],
    parkingTime,
    selectedDateTime,
  } = filters;

  const date = getParkingDateTime(
    parkingTime,
    selectedDateTime
  );

  // makes sure the user selected a valid date and time
  if (!date) {
    return {
      status: "unknown",
      reason: "Select a valid parking date and time.",
    };
  }

  // gets the day and time to check which parking rules are active
  const day = date.getDay();
  const minutes = date.getHours() * 60 + date.getMinutes();

  // checks if the selected day is Monday through Friday
  const isWeekday = day >= 1 && day <= 5;

  // normal permit restrictions are active from 7 AM to 4 PM on weekdays
  const permitHours =
    isWeekday && minutes >= 420 && minutes < 960;

  // checks if it is between 4 PM and 8 PM on weekdays
  const eveningHours =
    isWeekday && minutes >= 960 && minutes < 1200;

  // checks if it is between 8 PM and 7 AM on weekdays
  const weekdayNight =
    isWeekday && (minutes >= 1200 || minutes < 420);

  // checks what type of parking permit the user selected
  const isPermitHolder = parkingType === "permit";
  const isStaff =
    isPermitHolder && selectedPermit === "staff";

  // checks if the user's permit category matches the lot
  const categoryMatches =
    isPermitHolder &&
    matchesPermitCategory(lot, selectedPermit);

  // checks if the user has a commuter permit
  const isCommuter =
    isPermitHolder && selectedPermit === "commuter";

  // checks if the lot is designated for commuter parking
  const isCommuterLot =
    lot.permitCategory?.includes("commuter") ?? false;

  // gets the lot code and restriction type from our CSV
  const lotCode = String(lot.code || "").trim().toUpperCase();
  const type = lot.restrictionType;
  // checks if the lot is one of the user's selected assignments
  const isAssignedLot =
    isPermitHolder &&
    assignedLots.includes(getAssignmentCode(lotCode));

  // these functions return the parking status and explanation to the user
  const allowed = (reason =
    "Parking is generally unrestricted at this time. Check posted signs and events."
  ) => ({
    status: "allowed",
    reason,
  });

  const restricted = (reason) => ({
    status: "restricted",
    reason,
  });

  const verify = (reason) => ({
    status: "verify",
    reason,
  });

  // checks if the user selected this lot as part of their registration
  function checkAssignedLot() {

    // the user selected this exact lot and has a matching permit
    if (
        isAssignedLot &&
        (categoryMatches || selectedPermit === "special")
    ) {
        return allowed(
        "Based on your selected registration, you may park in this lot at this time. Follow posted signs and event restrictions."
        );
    }

    // the user selected the lot, but its permit category does not match
    if (isAssignedLot) {
        return verify(
        "You selected this lot, but its permit category does not match your permit type. Check your registration."
        );
    }

    // the permit category matches but no specific lot was selected
    if (categoryMatches) {
        return verify(
        "Your permit category may qualify. Select your assigned lot to check your eligibility."
        );
    }

    // special permits may have additional permissions
    if (isPermitHolder && selectedPermit === "special") {
        return verify(
        "Check whether your special permit authorizes this lot."
        );
     }

    return restricted(
        "This lot requires an authorized parking registration."
    );
    }
    // checks if the user has faculty or staff authorization
    function checkStaffAuthorization() {

        // checks if the user selected this lot as an assigned lot
        if (isStaff && isAssignedLot) {
        return allowed(
            "Based on your selected faculty/staff registration, you may park here. Check posted signs and events."
        );
        }

        // faculty/staff may have access to other lots
        if (isStaff) {
        return verify(
            "Faculty/staff parking may be allowed. Confirm that your registration is valid for this area."
        );
        }

        // other users cannot park here during staff-only restrictions
        return restricted(
        "Only authorized faculty/staff may park here at this time."
        );
    }
    // rule 1: commuter permits cannot park in commuter lots from 3 AM to 5 AM on weekdays
    if (
        isCommuter &&
        isCommuterLot &&
        isWeekday &&
        minutes >= 180 &&
        minutes < 300
    ) {
        return restricted(
        "Commuter registrations cannot park in commuter lots from 3 AM to 5 AM, Monday through Friday."
        );
    }

    // rule 2: visitor parking requires payment from 7 AM to midnight
    if (type === "visitor_paid") {
        if (minutes >= 420) {
        return {
            status: "paid",
            reason:
            "Paid visitor parking: $4 per hour, up to $20 per day. Use the designated pay area.",
        };
        }

        // outside payment hours, the user should check overnight restrictions
        return verify(
        "Payment hours have ended. Check whether overnight parking is permitted here."
        );
    }

    // rule 3: green lots are generally unrestricted after 4 PM and on weekends
    if (type === "black_sign") {
        if (!permitHours) {
        return allowed();
        }

        // during normal hours, check if the user's permit matches the lot
        return checkAssignedLot();
    }

    // rule 4: red lots require the correct parking registration at all times
    if (type === "red_sign") {
        return checkAssignedLot();
    }

    // rule 5: cyan lots require faculty or staff authorization outside normal hours
    if (type === "faculty_staff_after_hours") {
        if (permitHours) {
        return checkAssignedLot();
        }

        return checkStaffAuthorization();
    }

    // rule 6: orange lots have different restrictions depending on the time
    if (type === "modified_restriction") {

        // from 7 AM to 4 PM on weekdays, the correct lot permit is required
        if (permitHours) {
        return checkAssignedLot();
        }

        // from 4 PM to 8 PM and on weekends, only authorized faculty or staff can park
        if (eveningHours || !isWeekday) {
        return checkStaffAuthorization();
        }

        // from 8 PM to 7 AM on weekdays, parking is generally unrestricted
        if (weekdayNight) {

        // Lot Y has a gate, so the user may still need access
        if (lotCode === "Y") {
            return verify(
            "Normal restrictions may not apply now, but gated access may require authorization."
            );
        }

        return allowed();
        }
    }

    
    // rule 7: purple lots have additional restrictions depending on the lot
    if (type === "special_restriction") {

        // KK requires a Lot KK permit from 7 AM to 8 PM on weekdays
        if (lotCode === "KK") {
        if (
            isWeekday &&
            minutes >= 420 &&
            minutes < 1200
        ) {
            return checkAssignedLot();
        }

        return verify(
            "Check posted signs and your permit conditions before parking."
        );
        }

        // TV requires a Lot TV permit from 7 AM to 4 PM on weekdays
        // outside those hours, a valid parking permit is still required
        if (lotCode === "TV") {
        if (permitHours) {
            return checkAssignedLot();
        }

        if (isPermitHolder) {
            return verify(
            "A valid UMD parking permit is required. Confirm your permit is accepted here."
            );
        }

        return restricted(
            "A valid UMD parking permit is required at this time."
        );
        }

        // YC requires a Lot YC permit from 7 AM to 6 PM on weekdays
        if (lotCode === "YC") {
        if (
            isWeekday &&
            minutes >= 420 &&
            minutes < 1080
        ) {
            return checkAssignedLot();
        }

        return verify(
            "Check posted signs and your permit conditions before parking."
        );
        }

        // HP is designated for accessible parking
        if (lotCode === "HP") {
        return verify(
            "Accessible parking only. A valid disability parking credential and any required permit or payment are needed."
        );
        }

        // these lots require a valid permit or payment at all times
        if (["BB", "D", "E", "GG2"].includes(lotCode)) {

        // checks if the user selected this lot as an assigned lot
        if (isAssignedLot) {
            return verify(
            "You selected this lot as an assigned lot. Confirm your permit is valid for this area."
            );
        }

        // visitors may be able to pay for parking
        if (!isPermitHolder) {
            return verify(
            "Parking requires a valid permit or payment. Check whether visitor payment is available in this space."
            );
        }

        return verify(
            "A valid permit or payment is required at all times. Confirm your parking authorization."
        );
        }

        // if the special rules are not available, ask the user to verify
        return verify(
        "This lot has special parking restrictions. Check posted signs before parking."
        );
    }

    // rule 8: mixed-use garages have different areas for visitors and permit holders
    if (type === "mixed_use") {
        return verify(
        "This facility has multiple parking designations. Check whether the space is visitor-paid or permit-only."
        );
    }

    // rule 9: if the lot's rules are not available, show an unknown status
    return {
        status: "unknown",
        reason:
        "Parking eligibility has not been confirmed for this lot.",
    };
    }
