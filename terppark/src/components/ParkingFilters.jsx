
/* filters for parking lot search */

import { useState, useRef, useEffect } from "react";
import L from "leaflet";
import { parkingLots } from "../data/parkingLots";
import { getAssignmentCode } from "../utils/lotGroups";
import "./ParkingFilters.css";

// connects permit types to the categories in our CSV
const permitCategoryMap = {
  commuter: "commuter",
  resident: "resident",
  overnight: "overnight",
  staff: "faculty_staff",
};

// labels for the permit dropdown
const permitOptions = [
  { value: "commuter", label: "Student - Commuter" },
  { value: "resident", label: "Student - Resident" },
  { value: "overnight", label: "Student - Overnight Storage" },
  { value: "staff", label: "Faculty / Staff" },
  { value: "special", label: "Other / Special Permit" },
];

// gets the parking lots based on the permit selected by the user
function getLotOptions(selectedPermit) {
  const category = permitCategoryMap[selectedPermit];

  const matchingLots = parkingLots.filter((lot) => {
    // special permits only show special or unverified lots
    if (selectedPermit === "special") {
      return (
        lot.restrictionType === "special_restriction" ||
        lot.restrictionType === "unknown" ||
        !lot.restrictionType
      );
    }

    // other permits show lots that match their category
    return category && lot.permitCategory?.includes(category);
  });

  // groups parking sections and removes duplicate lot codes
  const uniqueCodes = [
    ...new Set(
      matchingLots
        .map((lot) => getAssignmentCode(lot.code))
        .filter(Boolean)
    ),
  ];

  // sorts the lots in numerical and alphabetical order
  return uniqueCodes.sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );
}

function ParkingFilters({
  parkingType,
  setParkingType,
  selectedPermit,
  setSelectedPermit,
  assignedLots,
  setAssignedLots,
}) {
  // tracks which dropdown is open
  const [openFilter, setOpenFilter] = useState(null);
  const filterRef = useRef(null);

  useEffect(() => {
    const container = filterRef.current;
    if (!container) return;

    // stops clicks and scrolling from interacting with the map
    L.DomEvent.disableClickPropagation(container);
    L.DomEvent.disableScrollPropagation(container);

    // closes the dropdown when clicking outside the filters
    function handleOutsideClick(event) {
      if (!container.contains(event.target)) {
        setOpenFilter(null);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  // gets the lot choices for the selected permit
  const lotOptions =
    parkingType === "permit" && selectedPermit
      ? getLotOptions(selectedPermit)
      : [];

  // opens one dropdown at a time
  function toggleFilter(filterName) {
    setOpenFilter((previous) =>
      previous === filterName ? null : filterName
    );
  }

  // switches between visitor and permit parking
  function handleParkingTypeChange(value) {
    setParkingType(value);
    setSelectedPermit("");
    setAssignedLots([]);
    setOpenFilter(null);
  }

  // updates the permit and clears old lot assignments
  function handlePermitChange(value) {
    setSelectedPermit(value);
    setAssignedLots([]);
    setOpenFilter(null);
  }

  // adds or removes a lot from the user's selection
  function handleLotChange(code) {
    setAssignedLots((previous) =>
      previous.includes(code)
        ? previous.filter((lot) => lot !== code)
        : [...previous, code]
    );
  }

  // displays the selected permit name
  const permitLabel =
    permitOptions.find((option) => option.value === selectedPermit)
      ?.label || "Select Permit";

  return (
    <div ref={filterRef} className="parking-filter-pills">

      {/* parking access pill */}
      <div className="parking-filter-group">
        <button
          type="button"
          className={`parking-filter-pill ${
            parkingType === "permit" ? "active" : ""
          }`}
          onClick={() => toggleFilter("access")}
          aria-expanded={openFilter === "access"}
        >
          {parkingType === "visitor"
            ? "Visitor / No Permit"
            : "Permit Holder"}

          <span className="filter-pill-arrow">▾</span>
        </button>

        {openFilter === "access" && (
          <div className="parking-filter-dropdown">
            <button
              type="button"
              className={`filter-dropdown-option ${
                parkingType === "visitor" ? "selected" : ""
              }`}
              onClick={() => handleParkingTypeChange("visitor")}
            >
              Visitor / No Permit
            </button>

            <button
              type="button"
              className={`filter-dropdown-option ${
                parkingType === "permit" ? "selected" : ""
              }`}
              onClick={() => handleParkingTypeChange("permit")}
            >
              I Have a UMD Parking Permit
            </button>
          </div>
        )}
      </div>

      {/* permit type pill */}
      {parkingType === "permit" && (
        <div className="parking-filter-group">
          <button
            type="button"
            className={`parking-filter-pill ${
              selectedPermit ? "active" : ""
            }`}
            onClick={() => toggleFilter("permit")}
            aria-expanded={openFilter === "permit"}
          >
            {permitLabel}
            <span className="filter-pill-arrow">▾</span>
          </button>

          {openFilter === "permit" && (
            <div className="parking-filter-dropdown">
              {permitOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`filter-dropdown-option ${
                    selectedPermit === option.value
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => handlePermitChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* assigned parking lots pill */}
      {parkingType === "permit" && selectedPermit && (
        <div className="parking-filter-group">
          <button
            type="button"
            className={`parking-filter-pill ${
              assignedLots.length > 0 ? "active" : ""
            }`}
            onClick={() => toggleFilter("lots")}
            aria-expanded={openFilter === "lots"}
          >
            Assigned Lots
            {assignedLots.length > 0 && ` (${assignedLots.length})`}
            <span className="filter-pill-arrow">▾</span>
          </button>

          {openFilter === "lots" && (
            <div className="parking-filter-dropdown parking-lots-dropdown">
              <p className="filter-dropdown-help">
                Select the lots listed on your UMD parking registration.
              </p>

              {/* shows assigned lots as checkboxes */}
              <div className="filter-lot-grid">
                {lotOptions.map((code) => (
                  <label key={code} className="filter-lot-option">
                    <input
                      type="checkbox"
                      checked={assignedLots.includes(code)}
                      onChange={() => handleLotChange(code)}
                    />
                    <span>
                      {["SDG", "TTG", "RDG", "MLG", "ULG"].includes(code)
                        ? code
                        : `Lot ${code}`}
                    </span>
                  </label>
                ))}
              </div>

              {lotOptions.length === 0 && (
                <p className="filter-dropdown-help">
                  No matching parking lots found.
                </p>
              )}

              {/* shows selected count and clear button */}
              <div className="filter-lot-footer">
                <span>{assignedLots.length} selected</span>

                <button
                  type="button"
                  onClick={() => setAssignedLots([])}
                  disabled={assignedLots.length === 0}
                >
                  Clear
                </button>
              </div>

              <p className="filter-dropdown-help">
                Always check your registration and posted signs.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ParkingFilters;
