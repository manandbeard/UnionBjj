import { useEffect, useState } from "react";

const TZ = "America/Los_Angeles";
const classes = [
  { time: "6:00 AM", name: "Early Birds", detail: "All levels · Gi" },
  { time: "12:00 PM", name: "Lunch Jiu Jitsu", detail: "No gi · All levels" },
  { time: "5:30 PM", name: "Kids & Families", detail: "Ages 5–12" },
  { time: "6:30 PM", name: "Fundamentals", detail: "All levels · Gi" },
];
const eventExamples = [
  { day: "SAT", date: "22", month: "JUN", title: "Open mat + coffee", detail: "All levels · 10:00 AM" },
  { day: "FRI", date: "28", month: "JUN", title: "Bring-a-friend night", detail: "Intro class · 6:30 PM" },
  { day: "SUN", date: "07", month: "JUL", title: "Community gathering", detail: "After open mat · 12:00 PM" },
];
const stories = [
  { title: "Good rounds.\nGood people.", caption: "Show up, learn something, make a friend." },
  { title: "A little better,\ntogether.", caption: "Every pace. Every age. One welcoming mat." },
  { title: "There’s room\nfor you here.", caption: "New to jiu jitsu? Start with a hello." },
  { title: "Learn together.\nGrow together.", caption: "A community built one round at a time." },
];

function formatDate(now: Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, weekday: "short", month: "short", day: "numeric",
  }).format(now).toUpperCase();
}

export function BigTypeSpotlight() {
  const [now, setNow] = useState(() => new Date());
  const [view, setView] = useState<"story" | "week" | "month">("story");
  const [storyIndex, setStoryIndex] = useState(0);
  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 1000);
    const carousel = window.setInterval(() => setStoryIndex((index) => (index + 1) % stories.length), 7000);
    return () => { window.clearInterval(clock); window.clearInterval(carousel); };
  }, []);
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hour: "numeric", minute: "2-digit",
  }).format(now);
  const activeStory = stories[storyIndex];

  return (
    <main className="bs-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@500;600;700;800&display=swap');
        .bs-page{--navy:#172747;--indigo:#1d315f;--blue:#246bd2;--paper:#f4f1e9;--ink:#172747;--muted:#64718a;--line:#dce1e8;min-height:100vh;background:#e6e9ef;color:var(--ink);padding:20px 24px 26px;font-family:'DM Sans',sans-serif;box-sizing:border-box}
        .bs-page *{box-sizing:border-box}
        .bs-page h1,.bs-page h2,.bs-page h3,.bs-page p{margin:0}
        .bs-heading{max-width:1272px;margin:0 auto 13px;display:flex;align-items:end;justify-content:space-between}
        .bs-kicker{font-size:11px;letter-spacing:.17em;text-transform:uppercase;font-weight:800;color:#55627a}
        .bs-heading h1{font:800 24px/1.1 'Manrope',sans-serif;letter-spacing:-.04em;margin-top:4px}
        .bs-heading p{font-size:13px;margin-top:4px;color:#69758a}
        .bs-legend{border:1px solid #d4dbe5;background:#f8f8f6;padding:8px 12px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.1em;color:#52617a}
        .bs-layout{max-width:1272px;margin:auto;display:grid;grid-template-columns:minmax(0,1.75fr) minmax(340px,.9fr);gap:18px;align-items:start}
        .bs-screen{background:#fff;border:6px solid #22304a;border-radius:15px;overflow:hidden;box-shadow:0 15px 38px #18264420;min-width:0}
        .bs-screenbar{height:30px;background:var(--indigo);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 15px;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
        .bs-live{display:flex;align-items:center;gap:8px;color:#dce9f8}.bs-live i{width:7px;height:7px;background:#7bd4a5;border-radius:50%}
        .bs-mast{min-height:104px;display:flex;align-items:center;justify-content:space-between;padding:12px 22px;border-bottom:1px solid var(--line);gap:18px}
        .bs-logo{width:178px;height:auto;object-fit:contain;flex:none}
        .bs-clock{margin-left:auto;text-align:right;display:flex;align-items:center;gap:17px}
        .bs-time{font:800 56px/.95 'Manrope',sans-serif;letter-spacing:-.065em;white-space:nowrap;color:var(--navy)}
        .bs-date{font:800 48px/1 'Manrope',sans-serif;letter-spacing:-.045em;max-width:190px;text-align:left;color:#33466b}
        .bs-kiosk-body{padding:18px 20px 15px}
        .bs-nav{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:13px}
        .bs-view-title{font:800 13px 'Manrope',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#576783}
        .bs-views{display:flex;gap:5px;background:#edf0f4;border-radius:7px;padding:4px}
        .bs-views button{border:0;background:transparent;border-radius:5px;padding:7px 10px;font:800 10px 'DM Sans',sans-serif;letter-spacing:.04em;color:#58657a;cursor:pointer}
        .bs-views button[aria-pressed="true"]{background:#fff;color:var(--blue);box-shadow:0 1px 4px #17274720}
        .bs-story{display:grid;grid-template-columns:1.02fr .98fr;min-height:300px;border-radius:10px;overflow:hidden;background:var(--paper)}
        .bs-photo{position:relative;min-height:300px;background:#344157}
        .bs-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 44%}
        .bs-photo:after{content:"";position:absolute;inset:55% 0 0;background:linear-gradient(transparent,#101d34a8)}
        .bs-photo-label{position:absolute;z-index:1;bottom:16px;left:17px;color:#fff;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
        .bs-story-copy{display:flex;flex-direction:column;justify-content:center;padding:24px 22px 21px}
        .bs-story-tag{font-size:12px;font-weight:800;color:var(--blue);letter-spacing:.13em;text-transform:uppercase}
        .bs-story-copy h2{font:800 clamp(42px,4.1vw,58px)/.98 'Manrope',sans-serif;letter-spacing:-.065em;margin-top:12px;color:var(--navy)}
        .bs-story-copy p{font-size:19px;line-height:1.38;color:#586781;margin-top:14px;max-width:300px}
        .bs-carousel{display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:22px}
        .bs-carousel-note{font-size:12px;color:#69758a;font-weight:700}
        .bs-dots{display:flex;gap:6px;align-items:center}
        .bs-dots i{display:block;width:8px;height:8px;border-radius:10px;background:#aab4c3}
        .bs-dots i.active{width:25px;background:var(--blue)}
        .bs-events{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
        .bs-event{min-height:102px;display:flex;align-items:center;gap:12px;background:#f2f5f9;border:1px solid #e4e9f0;border-radius:8px;padding:10px 12px}
        .bs-event-date{width:66px;flex:none;text-align:center;color:var(--blue);font:800 42px/1 'Manrope',sans-serif;letter-spacing:-.04em}
        .bs-event-date small{display:block;font:800 12px/1.2 'DM Sans',sans-serif;letter-spacing:.11em;margin-bottom:4px}
        .bs-event-copy b{display:block;font:800 32px/1.08 'Manrope',sans-serif;color:#1d3155;letter-spacing:-.035em}
        .bs-event-copy span{display:block;color:#52617a;font-size:16px;font-weight:600;margin-top:5px}
        .bs-disclaimer{font-size:11px;color:#778399;margin-top:9px;text-align:right}
        .bs-week,.bs-month{min-height:324px;background:#f4f1e9;border-radius:10px;padding:20px 23px}
        .bs-screen-heading{display:flex;justify-content:space-between;align-items:end;border-bottom:2px solid #ccd4df;padding-bottom:12px;margin-bottom:4px}
        .bs-screen-heading h2{font:800 34px/1 'Manrope',sans-serif;letter-spacing:-.05em}
        .bs-screen-heading span{font-size:14px;font-weight:700;color:#64718a}
        .bs-class-row{display:grid;grid-template-columns:144px 1fr;gap:12px;align-items:center;border-bottom:1px solid #d8dce1;padding:10px 0}
        .bs-class-row time{font:800 32px/1 'Manrope',sans-serif;color:var(--blue);letter-spacing:-.04em}
        .bs-class-row b{display:block;font:800 32px/1.04 'Manrope',sans-serif;letter-spacing:-.035em}
        .bs-class-row span{display:block;font-size:16px;color:#586781;margin-top:4px}
        .bs-month-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px;margin-top:15px}
        .bs-month-event{background:#fff;border:1px solid #e0e4e8;border-radius:8px;padding:13px 15px;display:flex;align-items:center;gap:13px;min-height:90px}
        .bs-month-date{font:800 48px/1 'Manrope',sans-serif;color:var(--blue);min-width:74px;letter-spacing:-.04em}
        .bs-month-date small{display:block;font:800 12px 'DM Sans',sans-serif;letter-spacing:.11em;margin-bottom:5px}
        .bs-month-event b{font:800 32px/1.08 'Manrope',sans-serif;letter-spacing:-.03em;display:block}
        .bs-month-event span{display:block;font-size:16px;color:#586781;margin-top:5px}
        .bs-screen-foot{min-height:29px;background:#f4f6f8;border-top:1px solid #e1e5eb;display:flex;align-items:center;justify-content:space-between;padding:0 14px;color:#6e7b90;font-size:10px;font-weight:700}
        .bs-screen-foot strong{color:#2865b9}
        .bs-admin{background:#fbfaf7;border:1px solid #d9dee6;border-radius:12px;overflow:hidden;box-shadow:0 12px 30px #18264412}
        .bs-admin-head{background:#1d315f;color:#fff;padding:14px 16px}
        .bs-admin-kicker{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#c5d5ee;font-weight:800}
        .bs-admin-head h2{font:800 20px 'Manrope',sans-serif;margin-top:4px}
        .bs-admin-head p{font-size:12px;color:#d4deed;margin-top:3px}
        .bs-admin-body{padding:13px 15px 14px}
        .bs-admin-section{padding-bottom:11px;margin-bottom:10px;border-bottom:1px solid #e3e6ea}
        .bs-admin-title{display:flex;align-items:center;justify-content:space-between;margin-bottom:7px}
        .bs-admin-title h3{font:800 13px 'Manrope',sans-serif}
        .bs-admin-title span{font-size:10px;color:#778399;font-weight:700}
        .bs-admin-card{background:#fff;border:1px solid #e0e4e8;border-radius:6px;padding:8px 9px}
        .bs-admin-line{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#5e6b80}
        .bs-admin-line b{font-size:12px;color:#263958}
        .bs-admin-actions{display:flex;gap:6px;margin-top:6px}
        .bs-admin-actions button,.bs-mini-button{border:1px solid #d8dfe8;background:#f7f9fb;border-radius:5px;padding:7px 8px;font:700 10px 'DM Sans',sans-serif;color:#40516e}
        .bs-primary{background:#246bd2!important;border-color:#246bd2!important;color:#fff!important}
        .bs-announce{font-size:12px;line-height:1.35;color:#3f506d}
        .bs-announce strong{display:block;color:#263958;font-size:13px;margin-bottom:2px}
        .bs-photo-row{display:flex;align-items:center;gap:9px}
        .bs-thumb{width:58px;height:43px;object-fit:cover;border-radius:4px}
        .bs-photo-meta{font-size:11px;color:#768399;line-height:1.45;flex:1}
        .bs-photo-meta b{display:block;font-size:12px;color:#293b5a}
        .bs-social{border:1px solid #eadbb5;background:#fff8e8;border-radius:6px;padding:9px}
        .bs-planned{font-size:9px;letter-spacing:.08em;text-transform:uppercase;background:#f1dfb6;color:#775b20;border-radius:3px;padding:4px 6px;font-weight:800;white-space:nowrap}
        .bs-social p{font-size:11px;line-height:1.35;color:#725d33;margin:0 0 7px}
        .bs-social-row{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #eadfca;padding-top:6px;margin-top:6px;font-size:11px;color:#394b68}
        .bs-review{font-weight:800;color:#1e5fb7;background:#fff;border:1px solid #ccd9eb;border-radius:4px;padding:4px 6px;font-size:9px}
        .bs-admin-note{font-size:10px;color:#7b8798;line-height:1.35}
        @media(max-width:1050px){.bs-page{padding:16px}.bs-layout{grid-template-columns:1fr}.bs-admin{max-width:none}.bs-admin-body{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}}
        @media(max-width:700px){.bs-page{padding:12px}.bs-heading{align-items:flex-start;flex-direction:column;gap:9px}.bs-legend{display:none}.bs-mast{padding:10px 12px;min-height:80px}.bs-logo{width:118px}.bs-clock{gap:8px}.bs-time{font-size:36px}.bs-date{font-size:14px;max-width:96px}.bs-kiosk-body{padding:12px}.bs-story{grid-template-columns:1fr}.bs-photo{min-height:235px}.bs-story-copy{min-height:250px;padding:18px}.bs-story-copy h2{font-size:46px}.bs-story-copy p{font-size:17px}.bs-events{grid-template-columns:1fr}.bs-event-copy b{font-size:17px}.bs-nav{align-items:flex-start;flex-direction:column}.bs-views{width:100%}.bs-views button{flex:1}.bs-week,.bs-month{padding:14px}.bs-class-row{grid-template-columns:104px 1fr}.bs-class-row time{font-size:20px}.bs-class-row b{font-size:20px}.bs-month-grid{grid-template-columns:1fr}.bs-admin-body{display:block}.bs-screen-heading h2{font-size:27px}.bs-screen-foot{font-size:8px}.bs-event-copy span{font-size:11px}}
      `}</style>
      <header className="bs-heading">
        <div>
          <div className="bs-kicker">Union Jiu Jitsu · Concept study 02</div>
          <h1>Community spotlight, large type.</h1>
          <p>One human moment leads. Details rotate in when they need the room.</p>
        </div>
        <div className="bs-legend">PUBLIC KIOSK　/　COACH PUBLISHING DESK</div>
      </header>
      <div className="bs-layout">
        <section className="bs-screen" aria-label="Public-facing kiosk concept">
          <div className="bs-screenbar"><span>Union Jiu Jitsu · Academy board</span><span className="bs-live"><i /> Lobby display</span></div>
          <div className="bs-mast">
            <img className="bs-logo" src="/__mockup/images/union-logo.png" alt="Union Jiu Jitsu" />
            <div className="bs-clock"><span className="bs-time">{time}</span><span className="bs-date">{formatDate(now)}</span></div>
          </div>
          <div className="bs-kiosk-body">
            <div className="bs-nav">
              <div className="bs-view-title">{view === "story" ? "A place to learn together" : view === "week" ? "Find your next class" : "This month at Union"}</div>
              <div className="bs-views" aria-label="Kiosk rotation states">
                <button aria-pressed={view === "story"} onClick={() => setView("story")}>COMMUNITY</button>
                <button aria-pressed={view === "week"} onClick={() => setView("week")}>WEEKLY CLASSES</button>
                <button aria-pressed={view === "month"} onClick={() => setView("month")}>MONTHLY DATES</button>
              </div>
            </div>
            {view === "story" ? (
              <>
                <div className="bs-story">
                  <div className="bs-photo"><img src="/__mockup/images/union-community.jpg" alt="Union Jiu Jitsu members learning together on the mat" /><span className="bs-photo-label">Around the academy</span></div>
                  <div className="bs-story-copy">
                    <span className="bs-story-tag">Everyone belongs on the mat</span>
                    <h2>{activeStory.title.split("\n").map((line, index) => <span key={line}>{line}{index === 0 ? <br /> : null}</span>)}</h2>
                    <p>{activeStory.caption}</p>
                    <div className="bs-carousel"><span className="bs-carousel-note">Community stories · rotates every few seconds</span><span className="bs-dots" aria-label={`Slide ${storyIndex + 1} of 4`}>{stories.map((_, index) => <i key={index} className={index === storyIndex ? "active" : ""} />)}</span></div>
                  </div>
                </div>
                <div className="bs-events">
                  {eventExamples.slice(0, 2).map((event) => <div className="bs-event" key={event.title}><div className="bs-event-date"><small>{event.day} · {event.month}</small>{event.date}</div><div className="bs-event-copy"><b>{event.title}</b><span>{event.detail}</span></div></div>)}
                </div>
                <div className="bs-disclaimer">Illustrative examples · confirm dates and classes with a coach</div>
              </>
            ) : view === "week" ? (
              <div className="bs-week">
                <div className="bs-screen-heading"><h2>Classes this week</h2><span>Illustrative schedule · ask a coach</span></div>
                {classes.map((item) => <div className="bs-class-row" key={item.time}><time>{item.time}</time><div><b>{item.name}</b><span>{item.detail}</span></div></div>)}
              </div>
            ) : (
              <div className="bs-month">
                <div className="bs-screen-heading"><h2>Coming up at Union</h2><span>Monthly calendar access · illustrative dates</span></div>
                <div className="bs-month-grid">{eventExamples.map((event) => <div className="bs-month-event" key={event.title}><div className="bs-month-date"><small>{event.day} · {event.month}</small>{event.date}</div><div><b>{event.title}</b><span>{event.detail}</span></div></div>)}</div>
              </div>
            )}
          </div>
          <div className="bs-screen-foot"><span>Schedule and event examples shown for concept review only</span><strong>New here? Ask us anything.</strong></div>
        </section>
        <aside className="bs-admin" aria-label="Coach publishing desk concept">
          <div className="bs-admin-head"><div className="bs-admin-kicker">Coach workspace · preview only</div><h2>Publishing desk</h2><p>Quiet controls for what members see.</p></div>
          <div className="bs-admin-body">
            <section className="bs-admin-section">
              <div className="bs-admin-title"><h3>Schedule & dates</h3><span>Sample content</span></div>
              <div className="bs-admin-card"><div className="bs-admin-line"><b>Weekly classes</b><span>4 class examples</span></div><div className="bs-admin-line" style={{ marginTop: 5 }}><b>Monthly calendar</b><span>3 upcoming examples</span></div><div className="bs-admin-actions"><button>Edit schedule</button><button>Add event</button><button className="bs-primary">Preview slides</button></div></div>
            </section>
            <section className="bs-admin-section">
              <div className="bs-admin-title"><h3>Coach announcement</h3><span>Draft</span></div>
              <div className="bs-admin-card bs-announce"><strong>Good rounds. Good people.</strong>Welcome new members and share academy updates here.<div className="bs-admin-actions"><button>Edit message</button><button className="bs-primary">Review before publish</button></div></div>
            </section>
            <section className="bs-admin-section">
              <div className="bs-admin-title"><h3>Photo rotation</h3><span>4 slides · 7 sec each</span></div>
              <div className="bs-admin-card bs-photo-row"><img className="bs-thumb" src="/__mockup/images/union-community.jpg" alt="" /><div className="bs-photo-meta"><b>Community training</b>Slide 1 of 4 · current</div><button className="bs-mini-button">Manage</button></div>
              <div className="bs-admin-actions"><button>Reorder photos</button><button>Add photo</button></div>
            </section>
            <section className="bs-admin-section">
              <div className="bs-admin-title"><h3>Facebook + Instagram</h3><span className="bs-planned">Planned · not connected</span></div>
              <div className="bs-social"><p>Import and review queue concept. Nothing connects or publishes automatically; a coach reviews every item first.</p><div className="bs-social-row"><span>Facebook · 2 sample posts</span><span className="bs-review">Review first</span></div><div className="bs-social-row"><span>Instagram · 1 sample post</span><span className="bs-review">Review first</span></div></div>
            </section>
            <p className="bs-admin-note">Static concept only. Controls do not save, connect accounts, or publish content.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
