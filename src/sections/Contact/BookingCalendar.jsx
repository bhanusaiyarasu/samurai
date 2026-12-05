import React, { useState } from 'react';

const TIME_SLOTS_12H = [
  '12:30pm',
  '1:00pm',
  '1:30pm',
  '2:00pm',
  '2:30pm',
  '3:00pm',
  '3:30pm',
  '4:00pm',
  '4:30pm',
  '5:00pm',
];

const TIME_SLOTS_24H = [
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
];

export default function BookingCalendar() {
  const [selectedDay, setSelectedDay] = useState(30);
  const [selectedSlot, setSelectedSlot] = useState('12:30pm');
  const [is24h, setIs24h] = useState(false);
  const [isBooked, setIsBooked] = useState(false);

  const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  // Days matrix for November / December representation
  const calendarDays = [
    { num: 29, isCurrentMonth: false },
    { num: 30, isCurrentMonth: true, active: true },
    { num: 1, isCurrentMonth: true },
    { num: 2, isCurrentMonth: true },
    { num: 3, isCurrentMonth: true },
    { num: 4, isCurrentMonth: true },
    { num: 5, isCurrentMonth: true },
    { num: 6, isCurrentMonth: true },
    { num: 7, isCurrentMonth: true },
    { num: 8, isCurrentMonth: true },
    { num: 9, isCurrentMonth: true },
    { num: 10, isCurrentMonth: true },
    { num: 11, isCurrentMonth: true },
    { num: 12, isCurrentMonth: true },
    { num: 13, isCurrentMonth: true },
    { num: 14, isCurrentMonth: true },
    { num: 15, isCurrentMonth: true },
    { num: 16, isCurrentMonth: true },
    { num: 17, isCurrentMonth: true },
    { num: 18, isCurrentMonth: true },
    { num: 19, isCurrentMonth: true },
    { num: 20, isCurrentMonth: true },
    { num: 21, isCurrentMonth: true },
    { num: 22, isCurrentMonth: true },
    { num: 23, isCurrentMonth: true },
    { num: 24, isCurrentMonth: true },
    { num: 25, isCurrentMonth: true },
    { num: 26, isCurrentMonth: true },
    { num: 27, isCurrentMonth: true },
    { num: 28, isCurrentMonth: true },
    { num: 29, isCurrentMonth: true },
    { num: 30, isCurrentMonth: true },
    { num: 31, isCurrentMonth: true },
  ];

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    // Trigger direct mailto with selected slot
    const subject = encodeURIComponent(`Technical Dialogue / Project Discussion - ${selectedSlot}`);
    const body = encodeURIComponent(
      `Hi Bhanu Sai,\n\nI'd like to schedule a 30-minute technical dialogue with you regarding a project.\n\nProposed Slot: Day ${selectedDay}, at ${slot} (Asia/Kolkata IST).\n\nLooking forward to speaking with you!`
    );
    window.location.href = `mailto:bhanusaiyarasu07@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="cal-widget-container">
      <div className="cal-widget-glass">
        {/* Left Side: Profile & Details */}
        <div className="cal-left-panel">
          <div className="cal-avatar-wrap">
            <img src="/developer.webp" alt="Y. Bhanu Sai" className="cal-avatar-img" loading="lazy" decoding="async" />
          </div>
          <h4 className="cal-host-name">Y. Bhanu Sai</h4>
          <h3 className="cal-meeting-title">30 min technical dialogue</h3>

          <div className="cal-meta-list">
            <div className="cal-meta-item">
              <span className="cal-icon">⏱</span>
              <span>30m</span>
            </div>
            <div className="cal-meta-item">
              <span className="cal-icon">📹</span>
              <span>Google Meet</span>
            </div>
            <div className="cal-meta-item">
              <span className="cal-icon">🌐</span>
              <span>Asia/Kolkata (IST)</span>
            </div>
          </div>
        </div>

        {/* Center: Interactive Days Grid */}
        <div className="cal-center-panel">
          <div className="cal-month-header">
            <span className="cal-month-title">December 2026</span>
            <div className="cal-month-nav">
              <button type="button" className="cal-nav-btn" aria-label="Previous Month">&lt;</button>
              <button type="button" className="cal-nav-btn" aria-label="Next Month">&gt;</button>
            </div>
          </div>

          <div className="cal-days-header">
            {daysOfWeek.map((day) => (
              <span key={day} className="cal-day-label">
                {day}
              </span>
            ))}
          </div>

          <div className="cal-days-grid">
            {calendarDays.map((d, idx) => {
              const isSelected = selectedDay === d.num && d.isCurrentMonth;
              return (
                <button
                  type="button"
                  key={idx}
                  className={`cal-date-cell ${isSelected ? 'selected' : ''} ${!d.isCurrentMonth ? 'dimmed' : ''}`}
                  onClick={() => d.isCurrentMonth && setSelectedDay(d.num)}
                >
                  {d.num}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Available Slots */}
        <div className="cal-right-panel">
          <div className="cal-slots-header">
            <span className="cal-slots-date">Day {selectedDay}th</span>
            <div className="cal-time-toggle">
              <button
                type="button"
                className={`cal-toggle-btn ${!is24h ? 'active' : ''}`}
                onClick={() => setIs24h(false)}
              >
                12h
              </button>
              <button
                type="button"
                className={`cal-toggle-btn ${is24h ? 'active' : ''}`}
                onClick={() => setIs24h(true)}
              >
                24h
              </button>
            </div>
          </div>

          <div className="cal-slots-scroll">
            {(is24h ? TIME_SLOTS_24H : TIME_SLOTS_12H).map((slot) => {
              const isActive = selectedSlot === slot;
              return (
                <button
                  type="button"
                  key={slot}
                  className={`cal-slot-btn ${isActive ? 'active' : ''}`}
                  onClick={() => handleSlotSelect(slot)}
                >
                  <span>{slot}</span>
                  <span className="cal-slot-arrow">↗</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Widget Footer */}
      <div className="cal-widget-footer">
        <span className="cal-footer-note">CALENDAR NOT LOADING?</span>
        <a
          href="mailto:bhanusaiyarasu07@gmail.com?subject=Technical%20Discussion%20Request"
          className="cal-footer-link"
        >
          DIRECT BOOKING VIA EMAIL ↗
        </a>
      </div>
    </div>
  );
}
