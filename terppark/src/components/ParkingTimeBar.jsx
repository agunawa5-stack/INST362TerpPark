import { useState, useRef } from "react";
import { getCurrentDateTime } from "../utils/dateTime";
import "./ParkingTimeBar.css";

// converts minutes into a readable time
function formatTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const period = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;

    return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

// times where parking rules may change
const timeMarkers = [
    { time: 0, label: "12 AM", showLabel: true },
    { time: 180, label: "3 AM", showLabel: false },
    { time: 300, label: "5 AM", showLabel: false },
    { time: 420, label: "7 AM", showLabel: true },
    { time: 720, label: "12 PM", showLabel: true },
    { time: 960, label: "4 PM", showLabel: true },
    { time: 1439, label: "12 AM", showLabel: true },
];

function ParkingTimeBar({
    selectedDateTime,
    setSelectedDateTime,
}) {
    const dateInputRef = useRef(null);

    // checks if the user is viewing the current time
    const [isNow, setIsNow] = useState(true);

    // gets the selected date and time
    const [selectedDate, selectedTime = "00:00"] =
        selectedDateTime.split("T");

    const [hours, minutes] = selectedTime.split(":").map(Number);

    // converts the time into minutes since midnight
    const totalMinutes = hours * 60 + minutes;

    // calculates how much of the timeline is filled in
    const progress = (totalMinutes / 1439) * 100;

    // updates the time while keeping the selected date
    function handleTimeChange(event) {
        const newMinutes = Number(event.target.value);

        const newHours = Math.floor(newMinutes / 60);
        const minute = newMinutes % 60;

        const timeString =
            `${String(newHours).padStart(2, "0")}:` +
            `${String(minute).padStart(2, "0")}`;

        setSelectedDateTime(`${selectedDate}T${timeString}`);

        // user is no longer viewing the current time
        setIsNow(false);
    }

    // updates the date without changing the time
    
// updates the date without changing the time
function handleDateChange(event) {
    const newDate = event.target.value;

    if (!newDate) return;

    setSelectedDateTime(`${newDate}T${selectedTime}`);
    setIsNow(false);
}

// resets the date and time to right now
function handleNowClick() {
    setSelectedDateTime(getCurrentDateTime());
    setIsNow(true);
}

// opens the calendar when the user clicks date
function handleDateClick() {
    const input = dateInputRef.current;

    if (!input) return;

    if (typeof input.showPicker === "function") {
        input.showPicker();
    } else {
        input.focus();
        input.click();
    }
}

    // shows the selected date in a shorter format
    const formattedDate = new Date(
        `${selectedDate}T12:00:00`
    ).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    
    return (
        <div className="parking-time-bar">

            {/* white card that holds the time and timeline */}
            <div className="time-bar-card">

                {/* shows the selected time and date */}
                <div className="time-bar-header">
                    <strong>{formatTime(totalMinutes)}</strong>
                    <span>{formattedDate}</span>
                </div>

                {/* timeline with moon icons on both ends */}
                <div className="time-bar-main">

                    <img
                        className="time-bar-moon"
                        src="https://cdn-icons-png.flaticon.com/512/2408/2408610.png"
                        alt="Midnight"
                        title="Midnight"
                    />

                    <div className="time-bar-timeline">

                        {/* lets users drag to change the parking time */}
                        <input
                            className="time-bar-slider"
                            type="range"
                            min="0"
                            max="1439"
                            step="1"
                            value={totalMinutes}
                            onChange={handleTimeChange}
                            style={{
                                "--time-progress": `${progress}%`,
                            }}
                            aria-label="Select parking time"
                            aria-valuetext={formatTime(totalMinutes)}
                        />

                        {/* marks important times along the timeline */}
                        <div className="time-bar-markers">
                            {timeMarkers.map((marker) => (
                                <div
                                    key={marker.time}
                                    className="time-bar-marker"
                                    style={{
                                        left: `${(marker.time / 1439) * 100}%`,
                                    }}
                                    title={marker.label}
                                >
                                    <span className="time-bar-tick" />

                                    {marker.showLabel && (
                                        <span className="time-bar-marker-label">
                                            {marker.label}
                                        </span>
                                    )}
                                </div>
                            ))}

                            {/* shows noon in the middle of the timeline */}
                            <span className="time-bar-sun" title="Noon">
                                ☀
                            </span>
                        </div>
                    </div>

                    <img
                        className="time-bar-moon"
                        src="https://cdn-icons-png.flaticon.com/512/2408/2408610.png"
                        alt="Midnight"
                        title="Midnight"
                    />

                </div>
            </div>

            {/* date and now buttons outside the white card */}
            <div className="time-bar-footer">
                <div className="time-bar-actions">

                    <button
                        type="button"
                        className="time-bar-date-button"
                        onClick={handleDateClick}
                    >
                        Date
                    </button>

                    <button
                        type="button"
                        className={`time-bar-now-button ${isNow ? "is-current" : "is-custom"}`}
                        onClick={handleNowClick}
                    >
                        Now
                    </button>

                </div>
            </div>

            {/* date input used to open the calendar */}
            <input
                ref={dateInputRef}
                className="time-bar-hidden-date"
                type="date"
                value={selectedDate}
                onChange={handleDateChange}
                aria-label="Choose parking date"
            />
            
        </div>
    );
}

export default ParkingTimeBar;
