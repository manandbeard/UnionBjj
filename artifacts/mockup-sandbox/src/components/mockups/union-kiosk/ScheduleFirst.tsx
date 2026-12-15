import { useEffect, useState } from "react";

const GYM_TIME_ZONE = "America/Los_Angeles";

function getGymDate(date: Date): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: GYM_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return new Date(Date.UTC(value("year"), value("month") - 1, value("day")));
}

function formatUtcDate(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(date);
}

export function ScheduleFirst() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const today = getGymDate(now);
  const weekStart = new Date(today);
  weekStart.setUTCDate(today.getUTCDate() - ((today.getUTCDay() + 6) % 7));
  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekStart.getUTCDate() + 6);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setUTCDate(weekStart.getUTCDate() + index);
    return {
      day: formatUtcDate(date, { weekday: "short" }).toUpperCase(),
      date: String(date.getUTCDate()),
      today: date.getTime() === today.getTime(),
    };
  });
  const monthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  const daysInMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0)).getUTCDate();
  const monthCells = Array.from({ length: 42 }, (_, index) => {
    const day = index - monthStart.getUTCDay() + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
  const sampleDates = [5, 8, 14, 21].map((offset) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() + offset);
    return date;
  });
  const calendar = sampleDates.map((date, index) => ({
    date: `${formatUtcDate(date, { month: "short" }).toUpperCase()} ${date.getUTCDate()}`,
    label: ["Saturday open mat", "New member intro", "Family class", "Community roll"][index],
  }));
  const eventDaysThisMonth = new Set(
    sampleDates
      .filter((date) => date.getUTCMonth() === today.getUTCMonth())
      .map((date) => date.getUTCDate()),
  );
  const localDate = new Intl.DateTimeFormat("en-US", {
    timeZone: GYM_TIME_ZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(now);
  const localTime = new Intl.DateTimeFormat("en-US", {
    timeZone: GYM_TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
  }).format(now);
  const weekLabel = `${formatUtcDate(weekStart, { month: "short", day: "numeric" })} – ${formatUtcDate(weekEnd, { month: "short", day: "numeric" })}`;
  const weekday = formatUtcDate(today, { weekday: "long" });

  const classes = [
    { time: "6:00 AM", title: "Early Birds Gi", type: "ALL LEVELS", tint: "blue" },
    { time: "9:30 AM", title: "Foundations", type: "BEGINNER", tint: "soft" },
    { time: "12:00 PM", title: "Open Mat", type: "OPEN MAT", tint: "dark" },
    { time: "4:15 PM", title: "Youth Jiu-Jitsu", type: "AGES 7–12", tint: "amber" },
    { time: "5:30 PM", title: "Kids Fundamentals", type: "AGES 5–8", tint: "blue" },
    { time: "6:30 PM", title: "All Levels Gi", type: "ALL LEVELS", tint: "blue" },
    { time: "7:45 PM", title: "No-Gi Technique", type: "ALL LEVELS", tint: "soft" },
  ];

  return (
    <main className="sf-shell">
      <style>{`
        .sf-shell {
          --navy: #17243f;
          --indigo: #202e50;
          --blue: #2468d8;
          --sky: #eaf1fc;
          --paper: #f2f4f6;
          --ink: #17243f;
          --muted: #738096;
          --line: #e2e7ee;
          min-height: 100vh;
          box-sizing: border-box;
          padding: 25px 30px 30px;
          background:
            radial-gradient(ellipse at 5% 6%, rgba(36,104,216,.09), transparent 35%),
            #e9edf2;
          color: var(--ink);
          font-family: "Avenir Next", "Segoe UI", sans-serif;
        }
        .sf-shell * { box-sizing: border-box; }
        .sf-topline {
          display:flex; align-items:center; justify-content:space-between;
          max-width: 1450px; margin: 0 auto 15px;
          color:#647189; font-size:10px; font-weight:800; letter-spacing:.17em;
          text-transform:uppercase;
        }
        .sf-topline strong { color:#203052; letter-spacing:.12em; }
        .sf-topline span:last-child { display:flex; align-items:center; gap:8px; }
        .sf-live-dot { width:7px; height:7px; border-radius:99px; background:#2baf83; box-shadow:0 0 0 4px rgba(43,175,131,.12); }
        .sf-comparison {
          max-width:1450px; margin:auto; display:grid;
          grid-template-columns:minmax(0, 2.15fr) minmax(310px, .92fr);
          gap:18px; align-items:stretch;
        }
        .sf-public, .sf-admin {
          border:1px solid #d6dce5; border-radius:15px; overflow:hidden;
          box-shadow:0 18px 48px rgba(30,46,73,.11), 0 2px 6px rgba(30,46,73,.05);
        }
        .sf-public { background:#fff; min-width:0; }
        .sf-utility {
          height:34px; padding:0 20px; background:var(--indigo); color:#dce5f5;
          display:flex; align-items:center; justify-content:space-between;
          font-size:9px; letter-spacing:.14em; font-weight:750; text-transform:uppercase;
        }
        .sf-utility-right { display:flex; gap:16px; align-items:center; color:#c3cee2; letter-spacing:.06em; }
        .sf-mainhead {
          padding:17px 22px 14px; display:flex; align-items:center; justify-content:space-between;
          border-bottom:1px solid var(--line); min-height:76px;
        }
        .sf-brand { display:flex; align-items:center; gap:14px; }
        .sf-logo { width:104px; height:46px; object-fit:contain; }
        .sf-brand-divider { width:1px; height:34px; background:#e3e7ed; }
        .sf-brand-title { font-size:10px; color:#77839a; line-height:1.5; letter-spacing:.12em; font-weight:800; text-transform:uppercase; }
        .sf-weekstamp { text-align:right; }
        .sf-weekstamp strong { display:block; font-size:15px; letter-spacing:-.03em; color:var(--navy); }
        .sf-weekstamp span { display:block; margin-top:3px; color:#7a8698; font-size:10px; letter-spacing:.035em; }
        .sf-content { padding:15px 18px 17px; }
        .sf-title-row { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:11px; }
        .sf-title { margin:0; font-size:25px; letter-spacing:-.055em; line-height:1; color:#182641; font-weight:800; }
        .sf-title small { color:#8290a4; font-size:11px; font-weight:650; letter-spacing:0; margin-left:8px; }
        .sf-tabs { display:flex; align-items:center; border:1px solid #dfe5ed; border-radius:7px; padding:3px; gap:3px; }
        .sf-tabs span { padding:5px 10px; border-radius:5px; color:#68768c; font-size:9px; font-weight:800; }
        .sf-tabs .active { background:#e8effb; color:#1e5ab9; }
        .sf-days { display:grid; grid-template-columns:repeat(7,1fr); border:1px solid #e1e6ed; border-radius:8px; overflow:hidden; margin-bottom:9px; }
        .sf-day { min-height:41px; padding:6px 8px; display:flex; align-items:center; gap:8px; border-right:1px solid #e7ebf1; }
        .sf-day:last-child { border-right:0; }
        .sf-day b { font-size:8px; color:#77849a; letter-spacing:.1em; }
        .sf-day em { font-style:normal; font-size:14px; font-weight:750; color:#33425b; }
        .sf-day.today { background:#f0f5ff; box-shadow:inset 0 -2px #2b6ed2; }
        .sf-day.today b, .sf-day.today em { color:#1b5dbf; }
        .sf-class-list { display:grid; gap:5px; }
        .sf-class {
          min-height:36px; display:grid; grid-template-columns:70px 1fr auto; align-items:center;
          gap:11px; padding:4px 10px; border:1px solid #e7ebf0; border-left:3px solid #3476d6; border-radius:6px;
          background:#fff;
        }
        .sf-class:nth-child(2), .sf-class:nth-child(7) { border-left-color:#a9bddc; background:#fbfcfe; }
        .sf-class:nth-child(3) { border-left-color:#394962; }
        .sf-class:nth-child(4) { border-left-color:#d19a40; }
        .sf-time { font:700 10px "SFMono-Regular", Consolas, monospace; color:#52617a; letter-spacing:-.03em; }
        .sf-class-name { font-size:12px; font-weight:750; color:#22314c; letter-spacing:-.015em; }
        .sf-tag { border-radius:4px; padding:4px 6px; background:#eef3fb; color:#53709d; font-size:7px; font-weight:850; letter-spacing:.085em; white-space:nowrap; }
        .sf-tag.amber { background:#fbf3e5; color:#9c6b1f; }
        .sf-tag.dark { background:#edf0f4; color:#43516a; }
        .sf-bottom { margin-top:11px; display:grid; grid-template-columns:1.15fr .9fr 1.25fr; gap:9px; }
        .sf-mini {
          border:1px solid #e2e7ee; border-radius:8px; padding:9px 10px; min-height:94px;
          background:#fbfcfe; position:relative; overflow:hidden;
        }
        .sf-mini-label { font-size:8px; font-weight:850; color:#78869b; letter-spacing:.12em; text-transform:uppercase; }
        .sf-month-head { display:flex; justify-content:space-between; align-items:center; margin-top:5px; color:#283852; font-size:10px; font-weight:800; }
        .sf-month-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:3px 2px; margin-top:5px; text-align:center; }
        .sf-month-grid span { color:#8490a3; font-size:7px; line-height:12px; }
        .sf-month-grid span.mark { background:#e6efff; color:#1c60c2; border-radius:50%; font-weight:800; }
        .sf-date-list { display:grid; gap:5px; margin-top:7px; }
        .sf-date-item { display:grid; grid-template-columns:24px 1fr; align-items:center; gap:5px; font-size:8px; color:#526078; line-height:1.2; }
        .sf-date-item b { color:#245fb6; font:800 8px Consolas, monospace; }
        .sf-photo { padding:0; min-height:94px; display:flex; background:#26344c; border-color:#26344c; }
        .sf-photo img { width:44%; object-fit:cover; object-position:center 57%; }
        .sf-photo-copy { padding:10px 9px; display:flex; flex-direction:column; justify-content:space-between; color:white; }
        .sf-photo-copy .sf-mini-label { color:#bdc9dc; }
        .sf-photo-copy strong { font-size:11px; line-height:1.1; letter-spacing:-.02em; }
        .sf-photo-copy span { color:#ccd5e4; font-size:8px; }
        .sf-photo-count { display:flex; gap:4px; }
        .sf-photo-count i { width:13px; height:2px; background:#71809a; border-radius:3px; }
        .sf-photo-count i:first-child { background:#fff; }
        .sf-public-foot {
          min-height:29px; padding:0 18px; background:#f7f9fb; border-top:1px solid #e9edf2;
          display:flex; align-items:center; justify-content:space-between; color:#8994a4; font-size:8px; letter-spacing:.035em;
        }
        .sf-foot-next { color:#315b99; font-weight:800; }
        .sf-admin { background:#f8fafc; display:flex; flex-direction:column; }
        .sf-admin-top { background:var(--indigo); color:white; padding:17px 17px 15px; }
        .sf-admin-label { color:#a9b9d4; font-size:8px; font-weight:850; letter-spacing:.16em; text-transform:uppercase; }
        .sf-admin-heading { display:flex; justify-content:space-between; align-items:center; margin-top:8px; }
        .sf-admin-heading h2 { margin:0; font-size:20px; letter-spacing:-.045em; }
        .sf-avatar { width:28px; height:28px; display:grid; place-items:center; border-radius:50%; background:#dce7f9; color:#253b64; font-size:9px; font-weight:850; }
        .sf-admin-sub { color:#c4cee0; margin-top:4px; font-size:9px; }
        .sf-admin-body { padding:12px; display:flex; flex-direction:column; gap:9px; }
        .sf-admin-card { background:white; border:1px solid #e1e6ed; border-radius:8px; padding:10px; box-shadow:0 2px 5px rgba(23,36,63,.025); }
        .sf-card-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; }
        .sf-card-head strong { color:#283750; font-size:10px; letter-spacing:-.015em; }
        .sf-card-head span { color:#8490a2; font-size:8px; }
        .sf-publish-row { display:flex; align-items:center; justify-content:space-between; background:#f2f6fd; border:1px solid #e2ebf9; border-radius:6px; padding:8px; }
        .sf-publish-row b { display:block; color:#263752; font-size:9px; }
        .sf-publish-row small { display:block; color:#7c899d; font-size:7px; margin-top:3px; }
        .sf-publish-btn { border:0; border-radius:5px; padding:7px 9px; background:#2468d8; color:white; font-size:8px; font-weight:850; letter-spacing:.02em; }
        .sf-content-menu { display:grid; grid-template-columns:1fr 1fr; gap:5px; }
        .sf-menu-item { padding:7px 7px; border:1px solid #e8ecf2; border-radius:5px; color:#47556d; font-size:8px; font-weight:750; background:#fbfcfe; }
        .sf-menu-item span { color:#9aa5b5; float:right; font-size:8px; }
        .sf-social-platforms { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
        .sf-platform { padding:7px; border:1px solid #e5e9ef; border-radius:6px; }
        .sf-platform b { display:block; font-size:8px; color:#35435c; }
        .sf-platform span { display:block; color:#929eae; font-size:7px; margin-top:3px; }
        .sf-planned { display:inline-flex !important; margin-top:5px !important; color:#8c6b30 !important; background:#faf3e5; padding:3px 5px; border-radius:3px; font-size:6px !important; font-weight:850; letter-spacing:.06em; text-transform:uppercase; }
        .sf-review { display:flex; gap:7px; align-items:center; margin-top:7px; background:#f6f8fa; border-radius:5px; padding:6px; }
        .sf-review-thumb { width:32px; height:29px; border-radius:4px; overflow:hidden; flex:none; }
        .sf-review-thumb img { width:100%; height:100%; object-fit:cover; }
        .sf-review-copy { min-width:0; flex:1; }
        .sf-review-copy b { display:block; color:#394861; font-size:7px; white-space:nowrap; }
        .sf-review-copy span { display:block; color:#929cad; font-size:6px; margin-top:3px; }
        .sf-review-actions { display:flex; gap:4px; }
        .sf-review-actions button { border:1px solid #dfe5ec; color:#59677d; background:white; padding:4px 5px; border-radius:4px; font-size:6px; font-weight:800; }
        .sf-review-actions .approve { color:#2061bd; border-color:#cbdcf5; background:#eff5ff; }
        .sf-admin-note { color:#8b96a6; font-size:7px; line-height:1.45; padding:0 2px; }
        .sf-admin-footer { margin-top:auto; padding:9px 13px; border-top:1px solid #e6eaf0; color:#8792a2; font-size:7px; display:flex; justify-content:space-between; }
        @media (min-width: 1500px) {
          .sf-content { padding:18px 22px 19px; }
          .sf-class { min-height:39px; }
          .sf-class-name { font-size:13px; }
          .sf-mini { min-height:102px; }
          .sf-admin-body { padding:14px; gap:11px; }
        }
        @media (max-width: 900px) {
          .sf-shell { padding:16px; }
          .sf-comparison { grid-template-columns:1fr; }
          .sf-admin { min-height:unset; }
          .sf-admin-body { display:grid; grid-template-columns:1fr 1fr; align-items:start; }
          .sf-admin-note { grid-column:1/-1; }
        }
        @media (max-width: 560px) {
          .sf-shell { padding:10px; }
          .sf-topline { font-size:8px; }
          .sf-mainhead { padding:12px; }
          .sf-logo { width:82px; }
          .sf-brand-title { font-size:8px; }
          .sf-content { padding:12px 10px; }
          .sf-title { font-size:20px; }
          .sf-day { padding:5px 3px; gap:4px; justify-content:center; flex-direction:column; }
          .sf-day b { font-size:7px; }
          .sf-day em { font-size:12px; }
          .sf-class { grid-template-columns:58px 1fr auto; gap:6px; padding:4px 6px; }
          .sf-class-name { font-size:10px; }
          .sf-tag { font-size:6px; padding:4px; }
          .sf-time { font-size:8px; }
          .sf-bottom { grid-template-columns:1fr 1fr; }
          .sf-photo { grid-column:1/-1; }
          .sf-admin-body { display:flex; }
        }
      `}</style>
      <div className="sf-topline">
        <strong>Union Jiu Jitsu · concept 01</strong>
        <span><i className="sf-live-dot" /> Dual-surface planning board</span>
      </div>

      <div className="sf-comparison">
        <section className="sf-public" aria-label="Public kiosk display concept">
          <div className="sf-utility">
            <span>Mat-side class board</span>
            <div className="sf-utility-right"><span>{localDate}</span><span>{localTime}</span></div>
          </div>
          <header className="sf-mainhead">
            <div className="sf-brand">
              <img className="sf-logo" src="/__mockup/images/union-logo.png" alt="Union Jiu Jitsu" />
              <i className="sf-brand-divider" />
              <div className="sf-brand-title">The week<br />on the mats</div>
            </div>
            <div className="sf-weekstamp"><strong>{weekLabel}</strong><span>Illustrative weekly schedule · North Bend local time</span></div>
          </header>
          <div className="sf-content">
            <div className="sf-title-row">
              <h1 className="sf-title">Today at Union <small>{weekday}</small></h1>
              <div className="sf-tabs"><span className="active">WEEK</span><span>MONTH</span></div>
            </div>
            <div className="sf-days">
              {days.map((day) => <div className={`sf-day ${day.today ? "today" : ""}`} key={day.day}><b>{day.day}</b><em>{day.date}</em></div>)}
            </div>
            <div className="sf-class-list">
              {classes.map((item) => (
                <div className="sf-class" key={item.time}>
                  <span className="sf-time">{item.time}</span>
                  <strong className="sf-class-name">{item.title}</strong>
                  <span className={`sf-tag ${item.tint === "amber" ? "amber" : item.tint === "dark" ? "dark" : ""}`}>{item.type}</span>
                </div>
              ))}
            </div>
            <div className="sf-bottom">
              <section className="sf-mini">
                <div className="sf-mini-label">Month at a glance</div>
                <div className="sf-month-head"><span>{formatUtcDate(monthStart, { month: "long", year: "numeric" })}</span><span>‹ &nbsp; ›</span></div>
                <div className="sf-month-grid">
                  {["S","M","T","W","T","F","S"].map((d, i) => <span key={`${d}-${i}`}>{d}</span>)}
                  {monthCells.map((day, i) => <span className={day === today.getUTCDate() ? "mark" : day && eventDaysThisMonth.has(day) ? "mark" : ""} key={`day-${i}`}>{day ?? ""}</span>)}
                </div>
              </section>
              <section className="sf-mini">
                <div className="sf-mini-label">Coming up</div>
                <div className="sf-date-list">
                  {calendar.map((item) => <div className="sf-date-item" key={item.date}><b>{item.date}</b><span>{item.label}</span></div>)}
                </div>
              </section>
              <section className="sf-mini sf-photo">
                <img src="/__mockup/images/union-community.jpg" alt="Union teammates training together on the mat" />
                <div className="sf-photo-copy">
                  <div className="sf-mini-label">Around the academy</div>
                  <strong>Good rounds.<br />Good people.</strong>
                  <span>Community roll · 01 / 04</span>
                  <div className="sf-photo-count"><i /><i /><i /><i /></div>
                </div>
              </section>
            </div>
          </div>
          <footer className="sf-public-foot">
            <span className="sf-foot-next">NEXT UP · 7:45 PM — NO-GI TECHNIQUE</span>
            <span>Schedule &amp; events are sample content</span>
            <span>Display rotation · 1 of 3</span>
          </footer>
        </section>

        <aside className="sf-admin" aria-label="Coach admin controls concept">
          <div className="sf-admin-top">
            <div className="sf-admin-label">Coach workspace / concept</div>
            <div className="sf-admin-heading"><h2>Board control</h2><span className="sf-avatar">MJ</span></div>
            <div className="sf-admin-sub">Keep the front desk and the mats in sync.</div>
          </div>
          <div className="sf-admin-body">
            <section className="sf-admin-card">
              <div className="sf-card-head"><strong>Publish to kiosk</strong><span>Draft updated 4:18 PM</span></div>
              <div className="sf-publish-row">
                <div><b>March week board</b><small>Schedule · dates · 3 photos</small></div>
                <button className="sf-publish-btn" type="button">Review &amp; publish</button>
              </div>
            </section>
            <section className="sf-admin-card">
              <div className="sf-card-head"><strong>Manage board content</strong><span>4 areas</span></div>
              <div className="sf-content-menu">
                <div className="sf-menu-item">Class schedule <span>›</span></div>
                <div className="sf-menu-item">Important dates <span>›</span></div>
                <div className="sf-menu-item">Announcements <span>›</span></div>
                <div className="sf-menu-item">Photo carousel <span>›</span></div>
              </div>
            </section>
            <section className="sf-admin-card">
              <div className="sf-card-head"><strong>Social import review</strong><span>Selected posts only</span></div>
              <div className="sf-social-platforms">
                <div className="sf-platform"><b>Facebook</b><span>Import connection</span><span className="sf-planned">Planned · not connected</span></div>
                <div className="sf-platform"><b>Instagram</b><span>Import connection</span><span className="sf-planned">Planned · not connected</span></div>
              </div>
              <div className="sf-review">
                <div className="sf-review-thumb"><img src="/__mockup/images/union-community.jpg" alt="" /></div>
                <div className="sf-review-copy"><b>Community training photo</b><span>Preview before anything is published</span></div>
                <div className="sf-review-actions"><button type="button">Reject</button><button className="approve" type="button">Approve</button></div>
              </div>
            </section>
            <div className="sf-admin-note">Concept only: imports are a proposed coach-reviewed workflow. Nothing is connected, published, or saved.</div>
          </div>
          <footer className="sf-admin-footer"><span>Public view is the primary surface</span><span>Admin concept</span></footer>
        </aside>
      </div>
    </main>
  );
}
