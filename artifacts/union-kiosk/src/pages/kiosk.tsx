import { useEffect, useMemo, useState } from 'react';
import { Link } from 'wouter';
import { useUser } from '@clerk/react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { useGetPublicKioskFeed } from '@workspace/api-client-react';
import type { GymClass, GymEvent, KioskPhoto } from '@workspace/api-client-react';

const TIME_ZONE = 'America/Los_Angeles';
const logo = `${import.meta.env.BASE_URL}images/union-logo.png`;
const fallbackPhoto = `${import.meta.env.BASE_URL}images/union-community.jpg`;
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getPacificParts(now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value || 0);
  return { year: part('year'), month: part('month'), day: part('day') };
}

function PacificClock({ now }: { now: Date }) {
  return <div className="kiosk-clock" data-testid="text-pacific-clock">
    <strong>{new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' }).format(now)}</strong>
    <span>{new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, weekday: 'long', month: 'long', day: 'numeric' }).format(now)}</span>
  </div>;
}

function dateLabel(iso?: string | null) {
  if (!iso) return { month: 'TBD', day: '—', weekday: 'Date to be announced' };
  const date = new Date(`${iso.slice(0, 10)}T12:00:00`);
  return {
    month: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date).toUpperCase(),
    day: String(date.getDate()),
    weekday: new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(date),
  };
}

function ClassListing({ items }: { items: GymClass[] }) {
  const pacificDate = getPacificParts(new Date());
  const today = new Date(Date.UTC(pacificDate.year, pacificDate.month - 1, pacificDate.day)).getUTCDay();
  const todays = items.filter((item) => item.isActive && item.dayOfWeek === today).sort((a, b) => a.sortOrder - b.sortOrder).slice(0, 4);
  const display = todays.length ? todays : items.filter((item) => item.isActive).slice(0, 3);
  return <section className="kiosk-board" aria-label="Today's classes">
    <div className="board-title"><h2>{display.length && todays.length ? "Today's classes" : `This week · ${days[today]}`}</h2><span className="badge active">All levels welcome</span></div>
    {display.length ? display.map((item) => <div className="class-line" key={item.id} data-testid={`row-kiosk-class-${item.id}`}>
      <time>{item.startTime}</time><strong>{item.name}</strong><span>{item.level}</span>
    </div>) : <p className="empty-state">No classes are listed today. Ask a coach about the next session.</p>}
  </section>;
}

function KeyEvents({ events }: { events: GymEvent[] }) {
  const upcoming = events.filter((item) => item.isPublished && item.eventDate >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.eventDate.localeCompare(b.eventDate)).slice(0, 3);
  return <section className="kiosk-board" aria-label="Upcoming events">
    <div className="board-title"><h2>Key dates</h2><span className="eyebrow" style={{ color: '#577093' }}>Coming together</span></div>
    {upcoming.length ? upcoming.map((event) => {
      const date = dateLabel(event.eventDate);
      return <div className="event-line" key={event.id} data-testid={`row-kiosk-event-${event.id}`}>
        <div className="event-date"><small>{date.month}</small>{date.day}</div>
        <div><strong>{event.title}</strong><span>{event.timeLabel}{event.subtitle ? ` · ${event.subtitle}` : ''}</span></div>
      </div>;
    }) : <p className="empty-state">No upcoming dates on the board just yet.</p>}
  </section>;
}

function WeeklyCalendar({ classes, compact = false }: { classes: GymClass[]; compact?: boolean }) {
  const mondayFirst = [1, 2, 3, 4, 5, 6, 0];
  return <section className={`kiosk-board ${compact ? 'tv-week-board' : 'weekly-calendar-board'}`} aria-label="Weekly class calendar">
    <div className="board-title"><h2>Weekly class calendar</h2><span className="badge">Monday — Sunday</span></div>
    <div className={`week-grid${compact ? ' tv-week-grid' : ''}`}>{mondayFirst.map((day) => {
      const sessions = classes.filter((item) => item.isActive && item.dayOfWeek === day).sort((a, b) => a.sortOrder - b.sortOrder);
      return <section className="week-day" key={day}><h3>{days[day]}</h3>{sessions.length ? sessions.map((item) => <div className="week-class" key={item.id}>
        <time>{item.startTime} — {item.endTime}</time><strong>{item.name}</strong><span>{item.level} · {item.program.replace('-', ' ')}</span>
      </div>) : <p style={{ color: '#78869a', fontSize: 13 }}>No classes listed</p>}</section>;
    })}</div>
  </section>;
}

function MonthCalendar({ events, now }: { events: GymEvent[]; now: Date }) {
  const { year, month, day } = getPacificParts(now);
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = Array.from({ length: 42 }, (_, i) => i - first + 1);
  const eventsByDay = useMemo(() => events.filter((event) => event.isPublished).reduce<Record<string, GymEvent[]>>((acc, event) => {
    const key = event.eventDate.slice(0, 10);
    acc[key] = [...(acc[key] || []), event];
    return acc;
  }, {}), [events]);
  return <>
    <div className="board-title"><h2>{new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, month: 'long', year: 'numeric' }).format(now)} · Community calendar</h2><span className="badge">Upcoming dates</span></div>
    <div className="month-grid">
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((name) => <div key={name} className="month-cell" style={{ minHeight: 34, background: '#e9edf4' }}><b>{name}</b></div>)}
      {cells.map((number, index) => {
        const inMonth = number > 0 && number <= count;
        const key = `${year}-${String(month).padStart(2, '0')}-${String(number).padStart(2, '0')}`;
        return <div className={`month-cell${!inMonth ? ' dim' : ''}${number === day && inMonth ? ' today' : ''}`} key={index}>
          <b>{inMonth ? number : number <= 0 ? new Date(Date.UTC(year, month - 1, number)).getUTCDate() : number - count}</b>
          {inMonth && (eventsByDay[key] || []).map((event) => <span key={event.id} className="month-event-dot" title={`${event.title} · ${event.timeLabel}`}>{event.title}</span>)}
        </div>;
      })}
    </div>
    <div className="kiosk-lower" style={{ flex: 'none', gridTemplateColumns: '1fr' }}><KeyEvents events={events} /></div>
  </>;
}

function MonthGlance({ events, now }: { events: GymEvent[]; now: Date }) {
  const { year, month, day } = getPacificParts(now);
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const calendarWeeks = Math.ceil((first + count) / 7);
  const cells = Array.from({ length: calendarWeeks * 7 }, (_, index) => index - first + 1);
  const eventsByDay = useMemo(() => events
    .filter((event) => event.isPublished)
    .reduce<Record<string, GymEvent[]>>((acc, event) => {
      const key = event.eventDate.slice(0, 10);
      acc[key] = [...(acc[key] || []), event];
      return acc;
    }, {}), [events]);

  return <section className="kiosk-board tv-month-board" aria-label="Monthly calendar">
    <div className="board-title">
      <h2>{new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, month: 'long' }).format(now)}</h2>
      <span className="badge">Month view</span>
    </div>
    <div className="tv-month-grid" style={{ gridTemplateRows: `repeat(${calendarWeeks + 1}, minmax(0, 1fr))` }}>
      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => <b className="tv-month-weekday" key={`${label}${index}`}>{label}</b>)}
      {cells.map((number, index) => {
        const inMonth = number > 0 && number <= count;
        const key = `${year}-${String(month).padStart(2, '0')}-${String(number).padStart(2, '0')}`;
        const marked = inMonth && Boolean(eventsByDay[key]?.length);
        return <span
          key={index}
          className={`tv-month-day${!inMonth ? ' dim' : ''}${number === day && inMonth ? ' today' : ''}${marked ? ' has-event' : ''}`}
          title={inMonth ? eventsByDay[key]?.map((event) => event.title).join(', ') : undefined}
        >{inMonth ? number : ''}</span>;
      })}
    </div>
  </section>;
}

export default function KioskPage() {
  const { isLoaded: authLoaded, isSignedIn } = useUser();
  const { data: feed, isLoading, isError, refetch } = useGetPublicKioskFeed({ query: { refetchInterval: 30_000 } });
  const [now, setNow] = useState(() => new Date());
  const [slide, setSlide] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const settings = feed?.settings;
  const autoRotate = settings?.autoRotate ?? true;
  const interval = Math.max(5, settings?.slideIntervalSeconds ?? 18) * 1000;
  const photos: KioskPhoto[] = feed?.photos?.filter((photo) => photo.isActive) || [];
  const events = feed?.events || [];
  const classes = feed?.classes || [];
  const carouselPhotos = photos.length ? photos : [{ id: 0, title: 'Good rounds. Good people.', caption: 'Train together. Belong together.', imageUrl: fallbackPhoto } as KioskPhoto];
  const nextEvent = events.filter((event) => event.isPublished && event.eventDate >= new Date().toISOString().slice(0, 10)).sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.eventDate.localeCompare(b.eventDate))[0];
  const featureDate = dateLabel(nextEvent?.eventDate);
  const currentPhoto = carouselPhotos[photoIndex % carouselPhotos.length];

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!autoRotate || paused) return;
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % 5), interval);
    return () => window.clearInterval(timer);
  }, [autoRotate, paused, interval]);
  useEffect(() => {
    if (!autoRotate || paused || carouselPhotos.length < 2) return;
    const timer = window.setInterval(() => setPhotoIndex((current) => (current + 1) % carouselPhotos.length), interval);
    return () => window.clearInterval(timer);
  }, [autoRotate, paused, interval, carouselPhotos.length]);
  useEffect(() => {
    setProgress(0);
    if (!autoRotate || paused) return;
    const timer = window.setInterval(() => setProgress((current) => Math.min(100, current + (10000 / interval))), 100);
    return () => window.clearInterval(timer);
  }, [slide, autoRotate, paused, interval]);

  const move = (direction: number) => setSlide((current) => (current + direction + 5) % 5);
  const selectSlide = (index: number) => { setSlide(index); setPaused(true); };
  const views = ['All on one screen', 'Marquee', 'Weekly classes', 'Month calendar', 'Community'];

  return <main className="kiosk-shell">
    <div className="kiosk-frame">
      <div className="kiosk-screen">
        <div className="kiosk-topbar"><span>Union Jiu Jitsu · North Bend, Oregon</span><span><i className="live-dot" /> Welcome in</span></div>
        <header className="kiosk-head">
          <img className="kiosk-logo" src={logo} alt="Union Jiu Jitsu" />
          <div className="kiosk-tagline">{settings?.tagline || 'Train together. Belong together.'}</div>
          <PacificClock now={now} />
        </header>
        <div className="kiosk-content">
          {isLoading ? <div className="loading-state" style={{ flex: 1 }}>Loading the community board…</div> :
            isError ? <div className="error-state" style={{ flex: 1 }}><strong>The board could not refresh.</strong><p>Showing what we can. Try again in a moment.</p><button className="btn primary" onClick={() => void refetch()}>Retry connection</button></div> :
              slide === 0 ? <div className="tv-overview">
                <section className="marquee-feature tv-feature" aria-label="Featured upcoming event and community photo">
                  <div className="marquee-copy">
                    <span className="eyebrow">{nextEvent ? 'Coming up next · Save the date' : 'A place on the mat for everyone'}</span>
                    <div className="marquee-date"><div className="date-tile"><small>{featureDate.month}</small><b>{featureDate.day}</b></div><span>{nextEvent ? `${featureDate.weekday} · ${nextEvent.timeLabel}` : 'North Bend, Oregon · Union Avenue'}</span></div>
                    <h1>{nextEvent?.title || settings?.announcementTitle || 'Good rounds. Good people.'}</h1>
                    <p className="subtitle">{nextEvent?.subtitle || nextEvent?.description || settings?.announcementBody || 'Come as you are. Find your people on the mat.'}</p>
                  </div>
                  <div className="photo-stage">
                    <img src={currentPhoto.imageUrl || fallbackPhoto} alt={currentPhoto.caption || currentPhoto.title || 'Union Jiu Jitsu community training together'} />
                    <span className="photo-count">PHOTO {String(photoIndex + 1).padStart(2, '0')} / {String(carouselPhotos.length).padStart(2, '0')}</span>
                    <div className="photo-caption">{currentPhoto.caption || currentPhoto.title || 'Good rounds. Good people.'}</div>
                  </div>
                </section>
                <div className="tv-overview-lower">
                  <WeeklyCalendar classes={classes} compact />
                  <div className="tv-overview-side">
                    <MonthGlance events={events} now={now} />
                    <KeyEvents events={events} />
                  </div>
                </div>
              </div> : slide === 1 ? <>
                <section className="marquee-feature">
                  <div className="marquee-copy">
                    <span className="eyebrow">{nextEvent ? 'Coming up next · Save the date' : 'A place on the mat for everyone'}</span>
                    <div className="marquee-date"><div className="date-tile"><small>{featureDate.month}</small><b>{featureDate.day}</b></div><span>{nextEvent ? `${featureDate.weekday} · ${nextEvent.timeLabel}` : 'North Bend, Oregon · Union Avenue'}</span></div>
                    <h1>{nextEvent?.title || settings?.announcementTitle || 'Good rounds. Good people.'}</h1>
                    <p className="subtitle">{nextEvent?.subtitle || nextEvent?.description || settings?.announcementBody || 'Come as you are. Find your people on the mat.'}</p>
                  </div>
                  <div className="photo-stage">
                    <img src={currentPhoto.imageUrl || fallbackPhoto} alt={currentPhoto.caption || currentPhoto.title || 'Union Jiu Jitsu community training together'} />
                    <span className="photo-count">PHOTO {String(photoIndex + 1).padStart(2, '0')} / {String(carouselPhotos.length).padStart(2, '0')}</span>
                    <div className="photo-caption">{currentPhoto.caption || currentPhoto.title || 'Good rounds. Good people.'}</div>
                  </div>
                </section>
                <div className="kiosk-lower"><ClassListing items={classes} /><KeyEvents events={events} /></div>
              </> : slide === 2 ? <WeeklyCalendar classes={classes} /> : slide === 3 ? <MonthCalendar events={events} now={now} /> : <section className="carousel-full">
                <img src={currentPhoto.imageUrl || fallbackPhoto} alt={currentPhoto.caption || currentPhoto.title || 'Union Jiu Jitsu members on the mat'} />
                <div className="carousel-message"><span className="eyebrow">Union Jiu Jitsu · North Bend</span><h1>{currentPhoto.title || 'Good rounds. Good people.'}</h1><p>{settings?.announcementBody || currentPhoto.caption || 'Train together. Belong together.'}</p></div>
              </section>}
        </div>
        <footer className="kiosk-footer"><span>{settings?.footerNotice || 'New here? Ask a coach anything. Your first visit starts with a hello.'}</span><b>Strong people. Stronger community.</b></footer>
      </div>
      <nav className="screen-tools" aria-label="Kiosk slide controls">
        <button aria-label="Previous view" data-testid="button-previous-view" onClick={() => move(-1)}><ArrowLeft size={16} /> Previous</button>
        {views.map((view, index) => <button key={view} className={slide === index ? 'active' : ''} data-testid={`button-view-${index}`} onClick={() => selectSlide(index)}>{view}</button>)}
        <button aria-label={paused ? 'Resume rotation' : 'Pause rotation'} data-testid="button-toggle-rotation" onClick={() => setPaused((value) => !value)}>{paused ? <Play size={16} /> : <Pause size={16} />}{paused ? 'Play' : 'Pause'}</button>
        <div className="slide-progress" aria-label={`View ${slide + 1} of ${views.length}`}><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
        <button aria-label="Next view" data-testid="button-next-view" onClick={() => move(1)}>Next <ArrowRight size={16} /></button>
        <Link className="btn small" href={authLoaded && isSignedIn ? '/coach' : '/sign-in'} data-testid="link-coach-desk">Coach desk</Link>
      </nav>
    </div>
  </main>;
}
