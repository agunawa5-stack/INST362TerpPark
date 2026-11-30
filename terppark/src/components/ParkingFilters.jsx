/* filters for parking lot search */

import { useState, useRef, useEffect } from "react";
import L from "leaflet";
import dropdownArrow from "../assets/dropdown-arrow.svg";
import { parkingLots } from "../data/parkingLots";
import { getAssignmentCode } from "../utils/lotGroups";
import { getCurrentDateTime } from "../utils/dateTime";

// connects permit types to the categories in our CSV
const permitCategoryMap = {
  commuter: "commuter",
  resident: "resident",
  overnight: "overnight",
  staff: "faculty_staff",
};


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
    return (
      category &&
      lot.permitCategory?.includes(category)
    );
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
    a.localeCompare(b, undefined, {
      numeric: true,
    })
  );
}


function ParkingFilters({
  parkingType,
  setParkingType,
  selectedPermit,
  setSelectedPermit,
  assignedLots,
  setAssignedLots,
  selectedDateTime,
  setSelectedDateTime,
}) {
    const [isCollapsed, setIsCollapsed] = useState(false);;

     // gets a reference to the parking filters panel
    const filterRef = useRef(null);

    useEffect(() => {
    const panel = filterRef.current;

    if (!panel) return;

    // stops scroll events from reaching the Leaflet map
    L.DomEvent.disableScrollPropagation(panel);

    // removes the event listener when the component unmounts
    return () => {
        L.DomEvent.off(
        panel,
        "wheel",
        L.DomEvent.stopPropagation
        );
    };
    }, []);

  const lotOptions =
    parkingType === "permit" && selectedPermit
      ? getLotOptions(selectedPermit)
      : [];

    // switches between visitor and permit parking
    function handleParkingTypeChange(event) {
        setParkingType(event.target.value);
        setSelectedPermit("");
        setAssignedLots([]);
    }

    // updates the permit and clears old lot assignments
    function handlePermitChange(event) {
        setSelectedPermit(event.target.value);
        setAssignedLots([]);
    }

    // adds or removes a lot from the user's selection
    function handleLotChange(code) {
    setAssignedLots((previous) =>
      previous.includes(code)
        ? previous.filter((lot) => lot !== code)
        : [...previous, code]
    );
  }
 
    return (
    <div
        ref={filterRef}
        className={`parking-filters ${isCollapsed ? "collapsed" : ""}`}>

        {/* Header with collapse button */}
        <div className="filter-header">
        <h2>Parking Filters</h2>
            <button
                type="button"
                className="collapse-button"
                onClick={() => setIsCollapsed(!isCollapsed)}
                aria-label={isCollapsed ? "Expand filters" : "Collapse filters"}
                aria-expanded={!isCollapsed}
            >
                <img
                src={dropdownArrow} alt=""
                className={`collapse-icon ${isCollapsed ? "rotated" : ""}`}
                />
            </button>
            </div>

        {/* only show filter contents when expanded */}
        {!isCollapsed && (
            <div className="filter-content">

                {/* Parking access selection */}
                <div className="filter-section">
                <label htmlFor="parking-type">Parking Access</label>

                <select
                    id="parking-type"
                    value={parkingType}
                    onChange={handleParkingTypeChange}
                >
                    <option value="visitor">
                    Visitor / No Permit
                    </option>
                    <option value="permit">
                    I Have a UMD Parking Permit
                    </option>
                </select>
            </div>

          {/* Only show permit options for permit holders */}
          {parkingType === "permit" && (
            <>
              <div className="filter-section">
                <label htmlFor="permit-type">
                  Permit Type
                </label>

                <select
                  id="permit-type"
                  value={selectedPermit}
                  onChange={handlePermitChange}
                >
                  <option value="">
                    Select your permit
                  </option>

                  <option value="commuter">
                    Student - Commuter
                  </option>

                  <option value="resident">
                    Student - Resident
                  </option>

                  <option value="overnight">
                    Student - Overnight Storage
                  </option>

                  <option value="staff">
                    Faculty / Staff
                  </option>

                  <option value="special">
                    Other / Special Permit
                  </option>
                </select>
              </div>
              
            {/* shows the parking lots for the selected permit */}
            {selectedPermit && (
            <div className="filter-section">

                <label>Your Assigned Parking Lots</label>

                <p className="assigned-lot-help">
                Select the lots listed on your UMD parking registration.
                </p>

                {/* shows the parking lots as a two-column checklist */}
                <div className="assigned-lot-grid">
                {lotOptions.map((code) => (
                    <label
                        key={code}
                        className="assigned-lot-option"
                        >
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

                {/* message if we don't have any matching lots */}
                {lotOptions.length === 0 && (
                <p className="assigned-lot-help">
                    No matching parking lots found.
                </p>
                )}

                {/* shows how many lots are selected and lets users clear them */}
                <div className="assigned-lot-footer">
                <span>
                    {assignedLots.length} selected
                </span>

                <button
                    type="button"
                    onClick={() => setAssignedLots([])}
                    disabled={assignedLots.length === 0}
                >
                    Clear
                </button>
                </div>

                <p className="assigned-lot-help">
                Check your registration for the exact lots you can use.
                </p>

            </div>
            )}
            </>
          )}

          {/* automatically starts at the current date and time */}
          <div className="filter-section">
            <label htmlFor="parking-date">
              Parking Date & Time
            </label>

            <div className="parking-datetime-row">
              <input
                id="parking-date"
                type="datetime-local"
                value={selectedDateTime}
                onChange={(event) =>
                  setSelectedDateTime(event.target.value)
                }
              />

              <button
                type="button"
                className="parking-now-button"
                onClick={() =>
                  setSelectedDateTime(getCurrentDateTime())
                }
              >
                Now
              </button>
            </div>
          </div>

          {/* general parking reminder */}
          <p className="filter-note">
            Parking eligibility depends on your assigned
            permit, posted lot signs, and applicable
            time restrictions.
          </p>

        </div>
      )}
    </div>
  );
}

export default ParkingFilters;