import { useEffect, useState } from "react";

const TIME_ZONE = "America/Los_Angeles";

function getGymDay(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value);
  return new Date(Date.UTC(part("year"), part("month") - 1, part("day")));
}

function eventDate(now: Date, offset: number) {
  const date = getGymDay(now);
  date.setUTCDate(date.getUTCDate() + offset);
  return {
    day: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" }).format(date).toUpperCase(),
    date: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" }).format(date),
    month: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short" }).format(date).toUpperCase(),
    number: date.getUTCDate(),
  };
}

const classWindows = [
  { time: "6:00 AM", name: "Early Birds", detail: "All levels" },
  { time: "12:00 PM", name: "Lunch Jiu Jitsu", detail: "No gi" },
  { time: "5:30 PM", name: "Kids & Families", detail: "Ages 5–12" },
];

function GymClock({ now }: { now: Date }) {
  return (
    <div className="cm-clock">
      <strong>{new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE,
        hour: "numeric",
        minute: "2-digit",
      }).format(now)}</strong>
      <span>{new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE,
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(now)}</span>
    </div>
  );
}

export function CommunityMarquee() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const featuredDate = eventDate(now, 4);
  const nextDate = eventDate(now, 8);
  const laterDate = eventDate(now, 14);

  return (
    <main className="cm-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800;900&family=DM+Sans:wght@400;500;600;700;800&display=swap');
        .cm-root{--ink:#17213a;--indigo:#172951;--blue:#226fe0;--paper:#f2f4f8;--line:#dce2eb;--muted:#586780;min-height:100vh;box-sizing:border-box;padding:18px 22px 20px;background:#e6eaf0;color:var(--ink);font-family:'DM Sans',sans-serif}
        .cm-root *{box-sizing:border-box}
        .cm-root h1,.cm-root h2,.cm-root h3,.cm-root h4,.cm-root p{margin:0}
        .cm-heading{max-width:1500px;margin:0 auto 12px;display:flex;justify-content:space-between;align-items:center;gap:18px}
        .cm-kicker{font-size:11px;line-height:1.3;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#40516e}
        .cm-heading h1{margin-top:2px;font:800 25px/1.1 'Barlow Condensed',sans-serif;letter-spacing:.01em}
        .cm-heading p{margin-top:2px;font-size:12px;color:#65728a}
        .cm-key{padding:9px 13px;background:#fff;border:1px solid #dce2eb;border-radius:5px;font-size:10px;font-weight:800;letter-spacing:.09em;color:#42516a;white-space:nowrap}
        .cm-key b{color:#226fe0;margin-right:5px}
        .cm-layout{max-width:1500px;margin:auto;display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;align-items:stretch}
        .cm-public{min-width:0;background:#fff;border:6px solid #17213a;border-radius:8px;overflow:hidden;box-shadow:0 18px 44px #18243b22;display:flex;flex-direction:column}
        .cm-bar{height:34px;background:var(--indigo);color:#fff;padding:0 15px;display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
        .cm-live{display:flex;align-items:center;gap:8px}.cm-live i{width:9px;height:9px;border-radius:50%;background:#77d7a4}
        .cm-public-head{min-height:74px;padding:7px 20px;display:flex;align-items:center;gap:17px;border-bottom:2px solid #e8ebf1}
        .cm-logo{width:145px;height:auto;object-fit:contain;flex:none}
        .cm-welcome{border-left:2px solid #dce2eb;padding-left:16px;font:700 19px/1.12 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.07em;color:#42516b}
        .cm-clock{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end}
        .cm-clock strong{font:800 48px/.88 'Barlow Condensed',sans-serif;letter-spacing:-.015em;color:#14254a}
        .cm-clock span{margin-top:6px;font-size:22px;line-height:1.05;font-weight:700;color:#3b4b66}
        .cm-public-content{padding:14px 16px 12px;display:flex;flex-direction:column;gap:13px;flex:1}
        .cm-feature{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(245px,.82fr);min-height:242px;border-radius:5px;overflow:hidden;background:#172951}
        .cm-next{padding:18px 20px 16px;color:#fff;display:flex;flex-direction:column;justify-content:center;position:relative;isolation:isolate}
        .cm-next:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(118deg,#14254c 0%,#172c58 75%,#1b376c 100%)}
        .cm-label{font-size:13px;line-height:1.2;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:#a9c9ff}
        .cm-event-date{display:flex;align-items:center;gap:13px;margin-top:10px}
        .cm-date-block{min-width:64px;height:62px;background:#fff;color:#172951;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:3px}
        .cm-date-block span{font-size:12px;font-weight:800;letter-spacing:.1em}
        .cm-date-block b{font:800 38px/.9 'Barlow Condensed',sans-serif}
        .cm-event-date p{font-size:16px;font-weight:700;color:#dce8ff}
        .cm-next h2{max-width:570px;margin-top:7px;font:800 clamp(48px,3.8vw,52px)/.88 'Barlow Condensed',sans-serif;letter-spacing:-.01em;text-transform:uppercase}
        .cm-next .cm-subtitle{margin-top:7px;font-size:17px;line-height:1.2;font-weight:600;color:#e1eaff}
        .cm-photo{min-width:0;position:relative;overflow:hidden;background:#283751}
        .cm-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 48%}
        .cm-photo:after{content:"";position:absolute;inset:52% 0 0;background:linear-gradient(transparent,#101d38d9)}
        .cm-photo-caption{position:absolute;z-index:1;left:15px;right:15px;bottom:14px;color:#fff;display:flex;align-items:flex-end;justify-content:space-between;gap:10px}
        .cm-photo-caption strong{font:700 22px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.04em}
        .cm-dots{display:flex;gap:5px;align-items:center}.cm-dots i{display:block;width:8px;height:8px;border-radius:50%;background:#ffffff8c}.cm-dots i:first-child{width:24px;border-radius:5px;background:#fff}
        .cm-photo-index{position:absolute;z-index:1;top:13px;right:13px;padding:6px 8px;background:#14254dcc;color:white;border:1px solid #ffffff6a;font-size:11px;font-weight:800;letter-spacing:.1em}
        .cm-lower{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(300px,.92fr);gap:13px;flex:1}
        .cm-board{border:2px solid #dce2eb;background:#f8f9fb;padding:8px 11px;min-width:0}
        .cm-board-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}
        .cm-board-heading h3{font:800 21px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.02em}
        .cm-switch{display:flex;align-items:center;gap:3px;padding:3px;border:1px solid #d3dbe7;background:#e9edf4}
        .cm-switch span{padding:6px 9px;font-size:13px;line-height:1;font-weight:800;letter-spacing:.08em;color:#52627b}
        .cm-switch span:first-child{background:#226fe0;color:white}
        .cm-class-row{display:grid;grid-template-columns:83px minmax(0,1fr) auto;align-items:center;gap:8px;min-height:42px;border-top:1px solid #dce2eb}
        .cm-class-row time{font:700 20px/1 'Barlow Condensed',sans-serif;color:#1c60bc}
        .cm-class-row strong{font:700 32px/.9 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.015em}
        .cm-class-row span{font-size:14px;font-weight:700;color:#586780;text-align:right}
        .cm-event-list{display:grid;gap:6px}
        .cm-event-row{display:grid;grid-template-columns:59px minmax(0,1fr);align-items:center;gap:8px;padding:3px 0;border-top:1px solid #dce2eb;min-height:43px}
        .cm-event-day{font:800 32px/.9 'Barlow Condensed',sans-serif;color:#1f67ce;text-align:center}
        .cm-event-day small{display:block;margin-bottom:3px;font:800 10px/1 'DM Sans',sans-serif;letter-spacing:.1em}
        .cm-event-row strong{display:block;font:700 32px/.9 'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.01em}
        .cm-event-row span{display:block;margin-top:3px;font-size:14px;font-weight:600;color:#5b6880}
        .cm-public-foot{min-height:34px;padding:5px 12px;background:#eef1f5;border-top:1px solid #dce2eb;display:flex;align-items:center;justify-content:space-between;gap:12px;color:#465773;font-size:13px;font-weight:700}
        .cm-public-foot b{color:#1e62bd}
        .cm-admin{background:#fff;border:1px solid #d4dce7;border-radius:6px;overflow:hidden;box-shadow:0 12px 28px #18243b12;display:flex;flex-direction:column;min-width:0}
        .cm-admin-head{padding:13px 15px;background:#172951;color:#fff}
        .cm-admin-head small{display:block;font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#b3cef6}
        .cm-admin-title{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px}
        .cm-admin-title h2{font:700 26px/1 'Barlow Condensed',sans-serif;text-transform:uppercase}
        .cm-preview{padding:5px 7px;border:1px solid #98b1d8;border-radius:3px;font-size:9px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}
        .cm-admin-body{padding:10px 13px;display:flex;flex-direction:column;gap:7px;flex:1}
        .cm-admin-section{padding-bottom:7px;border-bottom:1px solid #e4e8ee}
        .cm-admin-section:last-of-type{border-bottom:0}
        .cm-admin-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}
        .cm-admin-row h3{font-size:13px;line-height:1.2;font-weight:800;color:#24324b}
        .cm-admin-row span{font-size:10px;font-weight:700;color:#697790}
        .cm-admin-list{display:grid;gap:4px}
        .cm-admin-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;background:#f5f7fa;border:1px solid #e1e6ed;border-radius:3px;font-size:11px;font-weight:700;color:#33425d}
        .cm-admin-item b{font-size:10px;color:#2265c4;white-space:nowrap}
        .cm-admin-actions{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}
        .cm-admin-action{padding:7px 8px;border:1px solid #cbd5e3;border-radius:3px;background:#fff;color:#2c3d5a;font-size:10px;font-weight:800;text-align:center}
        .cm-admin-action.primary{background:#226fe0;border-color:#226fe0;color:#fff}
        .cm-announcement{padding:8px 9px;border-left:3px solid #226fe0;background:#f3f7fd;font-size:12px;line-height:1.35;font-weight:700;color:#34435e}
        .cm-photo-queue{display:grid;grid-template-columns:67px 1fr auto;align-items:center;gap:8px}
        .cm-photo-queue img{width:67px;height:46px;object-fit:cover;border-radius:3px}
        .cm-photo-queue strong{display:block;font-size:11px;color:#2b3a54}
        .cm-photo-queue small{display:block;margin-top:3px;font-size:10px;color:#718097}
        .cm-order{font-size:10px;font-weight:800;color:#2164be;white-space:nowrap}
        .cm-social-status{padding:3px 6px;border-radius:3px;background:#fff2d8;color:#88601a;font-size:9px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
        .cm-social-copy{font-size:10px;line-height:1.35;color:#68768c;margin:4px 0 6px}
        .cm-social-flow{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;align-items:center;gap:4px}
        .cm-social-step{padding:6px 4px;text-align:center;background:#f4f6f9;border:1px solid #e0e5ec;border-radius:3px;font-size:9px;line-height:1.15;font-weight:800;color:#40516e}
        .cm-social-arrow{font-size:12px;font-weight:800;color:#226fe0}
        .cm-disclaimer{margin-top:auto;padding-top:6px;border-top:1px solid #e4e8ee;font-size:9px;line-height:1.3;color:#7a879b}
        @media(max-width:1080px){.cm-root{padding:14px}.cm-layout{grid-template-columns:1fr}.cm-admin{display:grid;grid-template-columns:1fr 1fr}.cm-admin-head{grid-column:1/-1}.cm-admin-body{display:grid;grid-template-columns:1fr 1fr}.cm-disclaimer{grid-column:1/-1}.cm-feature{grid-template-columns:1.1fr .9fr}}
        @media(max-width:700px){.cm-root{padding:10px}.cm-heading{align-items:flex-start;flex-direction:column}.cm-key{display:none}.cm-public{border-width:4px}.cm-bar{font-size:9px;padding:0 8px}.cm-public-head{padding:9px;gap:9px;flex-wrap:wrap}.cm-logo{width:110px}.cm-welcome{font-size:14px;padding-left:9px}.cm-clock strong{font-size:36px}.cm-clock span{font-size:12px}.cm-public-content{padding:9px;gap:9px}.cm-feature{grid-template-columns:1fr}.cm-next{min-height:250px;padding:14px}.cm-next h2{font-size:48px}.cm-photo{min-height:230px}.cm-lower{grid-template-columns:1fr}.cm-board{padding:10px}.cm-class-row{grid-template-columns:73px minmax(0,1fr) auto}.cm-class-row strong{font-size:28px}.cm-admin{display:flex}.cm-admin-body{display:flex}.cm-public-foot{font-size:9px;align-items:flex-start;flex-direction:column;gap:2px}}
      `}</style>

      <header className="cm-heading">
        <div>
          <div className="cm-kicker">Union Jiu Jitsu · Second-round concept</div>
          <h1>Community marquee — event-first</h1>
          <p>Wayfinding for what is happening next, made to read across the room.</p>
        </div>
        <div className="cm-key"><b>PUBLIC KIOSK</b> / COACH DESK</div>
      </header>

      <div className="cm-layout">
        <section className="cm-public" aria-label="Public-facing kiosk concept">
          <div className="cm-bar">
            <span>Union Jiu Jitsu · Community board</span>
            <span className="cm-live"><i /> Welcome in</span>
          </div>
          <div className="cm-public-head">
            <img className="cm-logo" src="/__mockup/images/union-logo.png" alt="Union Jiu Jitsu" />
            <div className="cm-welcome">Train together.<br />Belong together.</div>
            <GymClock now={now} />
          </div>
          <div className="cm-public-content">
            <section className="cm-feature" aria-label="Featured upcoming event">
              <div className="cm-next">
                <span className="cm-label">Coming up next · Illustrative date</span>
                <div className="cm-event-date">
                  <div className="cm-date-block"><span>{featuredDate.month}</span><b>{featuredDate.number}</b></div>
                  <p>{featuredDate.day} · All levels welcome</p>
                </div>
                <h2>Open mat<br />+ coffee</h2>
                <p className="cm-subtitle">Saturday · 10:00 AM<br />Bring a friend. Stay for a round.</p>
              </div>
              <div className="cm-photo">
                <img src="/__mockup/images/union-community.jpg" alt="Union Jiu Jitsu members training together on the mats" />
                <span className="cm-photo-index">PHOTO 01 / 04</span>
                <div className="cm-photo-caption">
                  <strong>Good rounds. Good people.</strong>
                  <span className="cm-dots" aria-label="Photo carousel preview"><i /><i /><i /><i /></span>
                </div>
              </div>
            </section>

            <div className="cm-lower">
              <section className="cm-board" aria-label="Weekly and monthly class access">
                <div className="cm-board-heading">
                  <h3>Find your next class</h3>
                  <div className="cm-switch" aria-label="Calendar view options"><span>THIS WEEK</span><span>MONTH</span></div>
                </div>
                {classWindows.map((item) => (
                  <div className="cm-class-row" key={item.time}>
                    <time>{item.time}</time><strong>{item.name}</strong><span>{item.detail}</span>
                  </div>
                ))}
              </section>
              <section className="cm-board" aria-label="Important upcoming dates">
                <div className="cm-board-heading">
                  <h3>Key dates</h3>
                  <div className="cm-switch" aria-label="Calendar view options"><span>WEEK</span><span>MONTH VIEW</span></div>
                </div>
                <div className="cm-event-list">
                  <div className="cm-event-row"><div className="cm-event-day"><small>{nextDate.month}</small>{nextDate.number}</div><div><strong>Bring-a-friend night</strong><span>Illustrative · Intro class, 6:30 PM</span></div></div>
                  <div className="cm-event-row"><div className="cm-event-day"><small>{laterDate.month}</small>{laterDate.number}</div><div><strong>Community gathering</strong><span>Illustrative · After open mat, noon</span></div></div>
                </div>
              </section>
            </div>
          </div>
          <div className="cm-public-foot">
            <span>Example schedule and event dates are illustrative — confirm details with a coach.</span>
            <b>New here? Ask us anything.</b>
          </div>
        </section>

        <aside className="cm-admin" aria-label="Secondary coach and admin controls concept">
          <div className="cm-admin-head">
            <small>Secondary view · Coach workspace</small>
            <div className="cm-admin-title"><h2>Board studio</h2><span className="cm-preview">Concept only</span></div>
          </div>
          <div className="cm-admin-body">
            <section className="cm-admin-section">
              <div className="cm-admin-row"><h3>Event order</h3><span>3 illustrative dates</span></div>
              <div className="cm-admin-list">
                <div className="cm-admin-item"><span>01 · Open mat + coffee</span><b>{featuredDate.month} {featuredDate.number}</b></div>
                <div className="cm-admin-item"><span>02 · Bring-a-friend night</span><b>{nextDate.month} {nextDate.number}</b></div>
                <div className="cm-admin-item"><span>03 · Community gathering</span><b>{laterDate.month} {laterDate.number}</b></div>
              </div>
              <div className="cm-admin-actions"><div className="cm-admin-action">Reorder events</div><div className="cm-admin-action primary">Add a date</div></div>
            </section>
            <section className="cm-admin-section">
              <div className="cm-admin-row"><h3>Coach announcement</h3><span>Draft preview</span></div>
              <div className="cm-announcement">Good rounds. Good people. All levels welcome at open mat.</div>
              <div className="cm-admin-actions"><div className="cm-admin-action">Edit message</div><div className="cm-admin-action primary">Review publish</div></div>
            </section>
            <section className="cm-admin-section">
              <div className="cm-admin-row"><h3>Photo carousel order</h3><span>4 slides · sample</span></div>
              <div className="cm-photo-queue">
                <img src="/__mockup/images/union-community.jpg" alt="" />
                <div><strong>Community training</strong><small>Slide 1 of 4 · Featured</small></div>
                <span className="cm-order">MOVE ↑↓</span>
              </div>
            </section>
            <section className="cm-admin-section">
              <div className="cm-admin-row"><h3>Facebook + Instagram import</h3><span className="cm-social-status">Planned · not connected</span></div>
              <p className="cm-social-copy">A coach reviews every imported post before it can be considered for the public board. No accounts are connected in this concept.</p>
              <div className="cm-social-flow">
                <div className="cm-social-step">Import<br />selected posts</div><span className="cm-social-arrow">→</span>
                <div className="cm-social-step">Coach<br />review</div><span className="cm-social-arrow">→</span>
                <div className="cm-social-step">Approve<br />before publish</div>
              </div>
            </section>
            <p className="cm-disclaimer">Static concept preview · Controls do not save or publish. Sample class and event details need coach confirmation.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
