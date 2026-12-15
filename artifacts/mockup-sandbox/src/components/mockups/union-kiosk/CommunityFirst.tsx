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

function getUpcomingEvents(now: Date) {
  const today = getGymDate(now);
  const titles = ["Open mat + coffee", "Bring-a-friend night", "Community gathering"];
  const details = ["All levels · 10:00 AM", "Intro class · 6:30 PM", "After open mat · 12:00 PM"];
  const tones = ["blue", "gold", "coral"];
  return [4, 8, 14].map((offset, index) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() + offset);
    return {
      day: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" }).format(date).toUpperCase(),
      date: String(date.getUTCDate()),
      month: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short" }).format(date).toUpperCase(),
      title: titles[index],
      meta: details[index],
      tone: tones[index],
    };
  });
}

const classes = [
  ["6:00 AM", "Early Birds", "All levels"],
  ["12:00 PM", "Lunch Jiu Jitsu", "No gi"],
  ["5:30 PM", "Kids & Families", "Ages 5–12"],
  ["6:30 PM", "Fundamentals", "All levels"],
];

function Clock({ now }: { now: Date }) {
  return (
    <>
      <span>{new Intl.DateTimeFormat("en-US", { timeZone: GYM_TIME_ZONE, hour: "numeric", minute: "2-digit" }).format(now)}</span>
      <span>{new Intl.DateTimeFormat("en-US", { timeZone: GYM_TIME_ZONE, weekday: "long", month: "long", day: "numeric" }).format(now)}</span>
    </>
  );
}

function MiniCalendar({ now }: { now: Date }) {
  const today = getGymDate(now);
  const monthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  const daysInMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0)).getUTCDate();
  const eventDays = new Set([4, 8, 14]
    .map((offset) => {
      const date = new Date(today);
      date.setUTCDate(today.getUTCDate() + offset);
      return date;
    })
    .filter((date) => date.getUTCMonth() === today.getUTCMonth())
    .map((date) => date.getUTCDate()));

  return (
    <div className="cf-calendar">
      <div className="cf-month"><strong>{new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", year: "numeric" }).format(monthStart)}</strong><span>‹　›</span></div>
      <div className="cf-days">
        {"SMTWTFS".split("").map((d, i) => <b key={`${d}${i}`}>{d}</b>)}
        {Array.from({ length: 42 }, (_, i) => {
          const day = i - monthStart.getUTCDay() + 1;
          const validDay = day > 0 && day <= daysInMonth;
          return <span key={i} className={`${!validDay ? "muted" : ""} ${day === today.getUTCDate() || (validDay && eventDays.has(day)) ? "marked" : ""}`}>{validDay ? day : ""}</span>;
        })}
      </div>
      <div className="cf-cal-legend"><i /> Community moments <small>Weekly / Monthly</small></div>
    </div>
  );
}

export function CommunityFirst() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const upcoming = getUpcomingEvents(now);
  const thirdEvent = upcoming[2];
  const currentMonth = new Intl.DateTimeFormat("en-US", {
    timeZone: GYM_TIME_ZONE,
    month: "long",
  }).format(now);

  return (
    <main className="cf-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
        .cf-root{--ink:#17243b;--indigo:#182b57;--blue:#2674dc;--sky:#eaf3ff;--paper:#f4f6f8;--muted:#718096;--line:#e5e9ef;--gold:#f2b84b;--coral:#e7866b;min-height:100vh;background:#e9edf2;color:var(--ink);font-family:'DM Sans',sans-serif;padding:30px 34px 36px;box-sizing:border-box}
        .cf-root *{box-sizing:border-box}
        .cf-root h1,.cf-root h2,.cf-root h3,.cf-root p{margin:0}
        .cf-heading{max-width:1440px;margin:0 auto 22px;display:flex;align-items:flex-end;justify-content:space-between}
        .cf-eyebrow{font:700 10px 'Manrope',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#52627a}
        .cf-heading h1{font:800 27px 'Manrope',sans-serif;letter-spacing:-.04em;margin-top:5px}
        .cf-heading p{font-size:12px;color:#728096;margin-top:3px}
        .cf-legend{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:99px;background:#fff;color:#66758b;font-size:10px;font-weight:700;box-shadow:0 3px 12px #17243b0b}
        .cf-dot{width:7px;height:7px;border-radius:50%;background:#36a77d}
        .cf-layout{max-width:1440px;margin:auto;display:grid;grid-template-columns:minmax(0,1fr) 370px;gap:20px;align-items:start}
        .cf-public{background:#fff;border:7px solid #253148;border-radius:17px;overflow:hidden;box-shadow:0 20px 60px #19294222;min-width:0}
        .cf-topbar{height:31px;background:var(--indigo);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:9px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
        .cf-live{display:flex;align-items:center;gap:7px}.cf-live i{width:6px;height:6px;background:#7bd6a5;border-radius:50%}
        .cf-nav{height:69px;display:flex;align-items:center;padding:0 23px;border-bottom:1px solid var(--line);gap:16px}
        .cf-logo{width:122px;height:auto;object-fit:contain;flex:none}
        .cf-nav-label{font:800 10px 'Manrope',sans-serif;letter-spacing:.14em;color:#758198;text-transform:uppercase;border-left:1px solid var(--line);padding-left:17px}
        .cf-current{margin-left:auto;text-align:right;display:flex;flex-direction:column;gap:2px}
        .cf-current span:first-child{font:800 20px 'Manrope',sans-serif;letter-spacing:-.04em}
        .cf-current span:last-child{font-size:10px;color:#78869a}
        .cf-content{padding:20px 22px 17px}
        .cf-hero{display:grid;grid-template-columns:1.35fr .95fr;gap:18px;min-height:292px}
        .cf-photo{position:relative;overflow:hidden;border-radius:11px;min-height:292px;background:#233}
        .cf-photo img{width:100%;height:100%;position:absolute;inset:0;object-fit:cover;object-position:center 48%}
        .cf-photo:after{content:"";position:absolute;inset:35% 0 0;background:linear-gradient(transparent,#102039d9)}
        .cf-photo-copy{position:absolute;z-index:1;bottom:19px;left:20px;color:#fff}
        .cf-tag{display:inline-flex;padding:5px 8px;border-radius:4px;background:#2674dc;color:#fff;font-size:8px;font-weight:800;letter-spacing:.13em;text-transform:uppercase}
        .cf-photo-copy h2{font:800 26px/1.03 'Manrope',sans-serif;letter-spacing:-.035em;margin-top:9px;max-width:320px}
        .cf-photo-copy p{font-size:10px;margin-top:7px;color:#e1e8f1}
        .cf-slide{position:absolute;z-index:2;right:15px;bottom:19px;display:flex;gap:4px}.cf-slide i{width:5px;height:5px;border-radius:10px;background:#ffffff77}.cf-slide i:first-child{width:18px;background:#fff}
        .cf-upcoming{padding:2px 0;display:flex;flex-direction:column}
        .cf-section-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
        .cf-section-head h3{font:800 15px 'Manrope',sans-serif;letter-spacing:-.025em}
        .cf-view{font-size:8px;letter-spacing:.07em;color:#77869b;font-weight:800;text-transform:uppercase}
        .cf-event{display:grid;grid-template-columns:43px 1fr;gap:10px;padding:9px 0;border-bottom:1px solid var(--line);align-items:center}
        .cf-datebox{height:48px;border-radius:7px;background:#eaf3ff;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#2365bb}
        .cf-datebox.gold{background:#fff4df;color:#ae771b}.cf-datebox.coral{background:#fff0eb;color:#b96048}
        .cf-datebox small{font-size:7px;font-weight:800;letter-spacing:.09em}
        .cf-datebox b{font:800 20px/1 'Manrope',sans-serif}
        .cf-event h4{font:700 11px 'Manrope',sans-serif;margin:0 0 4px}
        .cf-event p{font-size:9px;color:#77849a}
        .cf-all-dates{margin-top:auto;padding-top:10px;display:flex;align-items:center;justify-content:space-between;color:#2265bd;font-size:9px;font-weight:800}
        .cf-all-dates span{font-size:17px}
        .cf-lower{display:grid;grid-template-columns:1.26fr .94fr;gap:18px;margin-top:19px}
        .cf-panel{background:#f8fafc;border:1px solid #edf0f4;border-radius:9px;padding:13px 14px}
        .cf-panel-title{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
        .cf-panel-title h3{font:800 12px 'Manrope',sans-serif}
        .cf-tabs{display:flex;background:#e9eef5;border-radius:5px;padding:2px;gap:2px}
        .cf-tabs span{padding:4px 7px;font-size:7px;font-weight:800;color:#69778c}
        .cf-tabs span:first-child{background:#fff;color:#2365bd;border-radius:3px;box-shadow:0 1px 3px #13284916}
        .cf-class{display:grid;grid-template-columns:64px 1fr 65px;align-items:center;padding:6px 0;border-top:1px solid #e9edf2;font-size:9px}
        .cf-class time{font:700 9px 'Manrope',sans-serif;color:#2867ba}
        .cf-class b{font:700 9px 'Manrope',sans-serif}
        .cf-class span:last-child{text-align:right;color:#738198;font-size:8px}
        .cf-calendar{padding:1px 0}
        .cf-month{display:flex;align-items:center;justify-content:space-between;font:700 10px 'Manrope',sans-serif;margin-bottom:8px}
        .cf-month span{color:#718096;font-size:14px;letter-spacing:2px}
        .cf-days{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}
        .cf-days b{font-size:7px;color:#97a1b0;padding-bottom:3px}
        .cf-days span{font-size:8px;line-height:18px;border-radius:50%;color:#34435a}
        .cf-days .muted{color:#c5cbd3}.cf-days .marked{background:#2674dc;color:#fff;font-weight:800}
        .cf-cal-legend{display:flex;align-items:center;gap:5px;font-size:7px;color:#78869a;margin-top:7px}
        .cf-cal-legend i{width:5px;height:5px;border-radius:50%;background:#2674dc}
        .cf-cal-legend small{margin-left:auto;font-size:7px;color:#96a0ae}
        .cf-bottom{height:27px;background:#f5f7fa;border-top:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 17px;color:#77849a;font-size:7px;letter-spacing:.08em;text-transform:uppercase;font-weight:700}
        .cf-bottom strong{color:#266ac3}
        .cf-admin{background:#fff;border:1px solid #dfe5ec;border-radius:14px;overflow:hidden;box-shadow:0 13px 35px #19294212}
        .cf-admin-head{background:#182b57;padding:17px 18px 15px;color:#fff}
        .cf-admin-kicker{font-size:8px;letter-spacing:.16em;text-transform:uppercase;color:#a9c5f0;font-weight:800}
        .cf-admin-title{display:flex;align-items:center;justify-content:space-between;margin-top:6px}
        .cf-admin-title h2{font:800 17px 'Manrope',sans-serif;letter-spacing:-.03em}
        .cf-draft{border:1px solid #7792bd;color:#d8e5f6;border-radius:99px;font-size:7px;text-transform:uppercase;letter-spacing:.1em;padding:5px 8px;font-weight:800}
        .cf-admin-body{padding:14px 16px 15px}
        .cf-admin-section{padding-bottom:13px;margin-bottom:12px;border-bottom:1px solid #edf0f4}
        .cf-admin-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px}
        .cf-admin-row h3{font:800 10px 'Manrope',sans-serif}
        .cf-admin-row span{font-size:7px;color:#8190a4;font-weight:700}
        .cf-control{border:1px solid #dfe5ed;border-radius:6px;padding:8px 9px;font-size:8px;color:#5c6a7e;background:#fbfcfd;display:flex;justify-content:space-between;align-items:center}
        .cf-control strong{font:700 8px 'Manrope',sans-serif;color:#263550}
        .cf-inline{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:7px}
        .cf-publish{margin-top:8px;width:100%;background:#2674dc;color:white;border:0;border-radius:5px;padding:9px;font:800 8px 'Manrope',sans-serif;letter-spacing:.05em;text-align:center}
        .cf-photo-queue{display:flex;gap:8px;align-items:center}
        .cf-thumb{width:56px;height:42px;object-fit:cover;border-radius:5px}
        .cf-queue-copy{flex:1;min-width:0}
        .cf-queue-copy strong{font:700 8px 'Manrope',sans-serif;display:block}
        .cf-queue-copy small{display:block;color:#8190a4;font-size:7px;margin-top:3px}
        .cf-rotation{display:flex;align-items:center;gap:5px;margin-top:8px;font-size:7px;color:#718096}
        .cf-pill{padding:4px 6px;background:#edf4fe;border-radius:4px;color:#276bbf;font-weight:800}
        .cf-social-top{display:flex;align-items:center;justify-content:space-between}
        .cf-social-top h3{font:800 10px 'Manrope',sans-serif}
        .cf-planned{font-size:7px;color:#9b6d18;background:#fff5df;border-radius:4px;padding:4px 6px;font-weight:800;text-transform:uppercase;letter-spacing:.06em}
        .cf-social-note{font-size:7px;color:#7c899b;line-height:1.4;margin:6px 0 8px}
        .cf-social-item{border:1px solid #e8edf3;border-radius:6px;padding:8px;display:flex;align-items:center;gap:7px;margin-top:6px}
        .cf-social-icon{width:22px;height:22px;border-radius:5px;background:#eef3fa;color:#334c73;font:800 8px 'Manrope',sans-serif;display:grid;place-items:center;flex:none}
        .cf-social-copy{flex:1}
        .cf-social-copy strong{display:block;font:700 8px 'Manrope',sans-serif}
        .cf-social-copy small{font-size:7px;color:#8793a3;display:block;margin-top:2px}
        .cf-review{font-size:7px;color:#2267bd;border:1px solid #cbdcf3;background:#f7faff;border-radius:4px;padding:5px 6px;font-weight:800}
        .cf-admin-foot{display:flex;align-items:center;justify-content:space-between;color:#8b97a7;font-size:7px;padding-top:1px}
        .cf-admin-foot b{color:#39516e}
        @media(max-width:1000px){.cf-root{padding:18px}.cf-layout{grid-template-columns:1fr}.cf-admin{max-width:none}.cf-hero{grid-template-columns:1.2fr 1fr}}
        @media(max-width:650px){.cf-root{padding:12px}.cf-heading{align-items:flex-start;gap:10px;flex-direction:column}.cf-heading h1{font-size:23px}.cf-public{border-width:4px}.cf-nav{height:58px;padding:0 12px}.cf-logo{width:95px}.cf-content{padding:13px}.cf-hero{grid-template-columns:1fr}.cf-photo{min-height:255px}.cf-upcoming{padding:4px}.cf-lower{grid-template-columns:1fr}.cf-current span:first-child{font-size:16px}.cf-nav-label{font-size:8px;padding-left:9px}.cf-bottom{padding:0 9px;font-size:6px}}
      `}</style>
      <header className="cf-heading">
        <div>
          <div className="cf-eyebrow">Union Jiu Jitsu · Concept study 01</div>
          <h1>Community, front and center.</h1>
          <p>A welcoming lobby board, with a considered coach-side publishing desk.</p>
        </div>
        <div className="cf-legend"><i className="cf-dot" /> PUBLIC DISPLAY <span style={{ color: "#bdc5d0" }}>/</span> COACH CONTROLS</div>
      </header>
      <div className="cf-layout">
        <section className="cf-public" aria-label="Public kiosk concept">
          <div className="cf-topbar"><span>Union Jiu Jitsu　·　Community board</span><span className="cf-live"><i /> On the mats today</span></div>
          <div className="cf-nav">
            <img className="cf-logo" src="/__mockup/images/union-logo.png" alt="Union Jiu Jitsu" />
            <span className="cf-nav-label">A place to<br />learn together</span>
            <div className="cf-current"><Clock now={now} /></div>
          </div>
          <div className="cf-content">
            <div className="cf-hero">
              <div className="cf-photo">
                <img src="/__mockup/images/union-community.jpg" alt="Two Union Jiu Jitsu members training together" />
                <div className="cf-photo-copy"><span className="cf-tag">Around the academy</span><h2>Good rounds.<br />Good people.</h2><p>Show up, learn something, make a friend.</p></div>
                <div className="cf-slide"><i /><i /><i /><i /></div>
              </div>
              <div className="cf-upcoming">
                <div className="cf-section-head"><h3>Coming together</h3><span className="cf-view">Next 30 days</span></div>
                {upcoming.map((event) => <div className="cf-event" key={event.title}>
                  <div className={`cf-datebox ${event.tone}`}><small>{event.day}</small><b>{event.date}</b><small>{event.month}</small></div>
                  <div><h4>{event.title}</h4><p>{event.meta}</p></div>
                </div>)}
                <div className="cf-all-dates">See every academy date <span>→</span></div>
              </div>
            </div>
            <div className="cf-lower">
              <section className="cf-panel">
                <div className="cf-panel-title"><h3>Find your next class</h3><div className="cf-tabs"><span>THIS WEEK</span><span>MONTH</span></div></div>
                {classes.map((item) => <div className="cf-class" key={item[0]}><time>{item[0]}</time><b>{item[1]}</b><span>{item[2]}</span></div>)}
              </section>
              <section className="cf-panel">
                <div className="cf-panel-title"><h3>{currentMonth} at Union</h3><span className="cf-view">MONTH VIEW　⌄</span></div>
                <MiniCalendar now={now} />
              </section>
            </div>
          </div>
          <div className="cf-bottom"><span>Sample events for concept review · Please confirm with a coach</span><strong>Mat etiquette　·　New here? Ask us anything.</strong></div>
        </section>
        <aside className="cf-admin" aria-label="Coach admin concept">
          <div className="cf-admin-head"><div className="cf-admin-kicker">Coach workspace · concept view</div><div className="cf-admin-title"><h2>Board studio</h2><span className="cf-draft">Preview only</span></div></div>
          <div className="cf-admin-body">
            <section className="cf-admin-section">
              <div className="cf-admin-row"><h3>Upcoming moments</h3><span>3 sample events</span></div>
              <div className="cf-control"><strong>{thirdEvent.title} · {thirdEvent.month} {thirdEvent.date}</strong><span>•••</span></div>
              <div className="cf-inline"><div className="cf-control">Edit details <span>↗</span></div><div className="cf-control">Add a date <span>＋</span></div></div>
              <div className="cf-admin-row" style={{ marginTop: 10, marginBottom: 0 }}><span>Calendar view</span><span className="cf-tabs"><span>WEEK</span><span>MONTH</span></span></div>
              <div className="cf-publish">Publish schedule & dates</div>
            </section>
            <section className="cf-admin-section">
              <div className="cf-admin-row"><h3>Notice on display</h3><span>Last reviewed today</span></div>
              <div className="cf-control"><strong>Good rounds. Good people.</strong><span>⌄</span></div>
              <div className="cf-inline"><div className="cf-control">Edit message <span>↗</span></div><div className="cf-control">Choose dates <span>⌄</span></div></div>
              <div className="cf-publish">Publish notice</div>
            </section>
            <section className="cf-admin-section">
              <div className="cf-admin-row"><h3>Photo rotation</h3><span>4 slides · 12 sec each</span></div>
              <div className="cf-photo-queue"><img className="cf-thumb" src="/__mockup/images/union-community.jpg" alt="" /><div className="cf-queue-copy"><strong>Community training</strong><small>Slide 1 of 4 · Current</small></div><div className="cf-control">Manage　⌄</div></div>
              <div className="cf-rotation"><span className="cf-pill">REORDER</span><span className="cf-pill">ADD PHOTO</span><span>Rotation preview available</span></div>
            </section>
            <section>
              <div className="cf-social-top"><h3>Social import review</h3><span className="cf-planned">Planned workflow</span></div>
              <p className="cf-social-note">Facebook and Instagram content would be reviewed here before anything appears on the public board. No accounts connected.</p>
              <div className="cf-social-item"><span className="cf-social-icon">f</span><div className="cf-social-copy"><strong>Facebook · 2 items to review</strong><small>Import is a planning concept</small></div><span className="cf-review">Review queue</span></div>
              <div className="cf-social-item"><span className="cf-social-icon">◎</span><div className="cf-social-copy"><strong>Instagram · 1 item to review</strong><small>Nothing publishes automatically</small></div><span className="cf-review">Review queue</span></div>
            </section>
            <div className="cf-admin-foot"><span>Prototype controls · no data is saved</span><b>Every post needs a coach’s OK</b></div>
          </div>
        </aside>
      </div>
    </main>
  );
}
