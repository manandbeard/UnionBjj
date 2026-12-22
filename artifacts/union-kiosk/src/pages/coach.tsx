import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'wouter';
import { useClerk, useUser } from '@clerk/react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetCoachSummaryQueryKey, getGetPublicKioskFeedQueryKey, getGetKioskSettingsQueryKey,
  getListGymClassesQueryKey, getListGymEventsQueryKey, getListKioskPhotosQueryKey, getListSocialImportsQueryKey,
  useCreateGymClass, useUpdateGymClass, useDeleteGymClass,
  useCreateGymEvent, useUpdateGymEvent, useDeleteGymEvent,
  useCreateKioskPhoto, useUpdateKioskPhoto, useDeleteKioskPhoto,
  useGetCoachSummary, useListGymClasses, useListGymEvents, useListKioskPhotos, useGetKioskSettings,
  useUpdateKioskSettings, usePublishKioskBoard,
  useCreateSocialImport, useReviewSocialImport, useDeleteSocialImport, useListSocialImports,
  useRequestUploadUrl,
} from '@workspace/api-client-react';
import type { GymClass, GymEvent, KioskPhoto, SocialImportItem, SocialImportInput } from '@workspace/api-client-react';
import { ArrowUpRight, Check, ImagePlus, LogOut, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react';

type ModalState = { kind: 'class'; item?: GymClass } | { kind: 'event'; item?: GymEvent } | { kind: 'photo'; item?: KioskPhoto } | { kind: 'social' } | null;
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const programs = ['gi', 'nogi', 'kids', 'open-mat', 'fundamentals', 'competition'];
const categories = ['open-mat', 'seminar', 'tournament', 'community', 'belt-promotion', 'holiday'];
const invalidateKeys = [getGetPublicKioskFeedQueryKey(), getGetCoachSummaryQueryKey(), getGetKioskSettingsQueryKey(), getListGymClassesQueryKey(), getListGymEventsQueryKey(), getListKioskPhotosQueryKey(), getListSocialImportsQueryKey()];

function useRefreshBoard() {
  const queryClient = useQueryClient();
  return () => Promise.all(invalidateKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

function useToastMessage() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 3200);
    return () => window.clearTimeout(timer);
  }, [message]);
  return { message, notify: setMessage, toast: message ? <div className="toast-message" role="status">{message}</div> : null };
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="dialog" role="dialog" aria-modal="true" aria-label={title}>
      <div className="desk-card-head"><h2>{title}</h2><button className="btn small" aria-label="Close dialog" onClick={onClose}><X size={16} /></button></div>
      {children}
    </section>
  </div>;
}

function Status({ children, tone = '' }: { children: ReactNode; tone?: string }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function Field({ label, children, full = false }: { label: string; children: ReactNode; full?: boolean }) {
  return <div className={`field${full ? ' full' : ''}`}><label>{label}</label>{children}</div>;
}

export default function CoachPage() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const { notify, toast } = useToastMessage();
  const refresh = useRefreshBoard();
  const [modal, setModal] = useState<ModalState>(null);
  const [socialStatus, setSocialStatus] = useState<SocialImportItem['status'] | ''>('');
  const [socialPlatform, setSocialPlatform] = useState<SocialImportItem['platform'] | ''>('');
  const summary = useGetCoachSummary();
  const classesQuery = useListGymClasses();
  const eventsQuery = useListGymEvents();
  const photosQuery = useListKioskPhotos();
  const settingsQuery = useGetKioskSettings();
  const importsQuery = useListSocialImports({ status: socialStatus || undefined, platform: socialPlatform || undefined }, { query: { queryKey: getListSocialImportsQueryKey({ status: socialStatus || undefined, platform: socialPlatform || undefined }) } });
  const classes = classesQuery.data || [];
  const events = eventsQuery.data || [];
  const photos = photosQuery.data || [];
  const imports = importsQuery.data || [];
  const [settingsForm, setSettingsForm] = useState({ gymName: 'Union Jiu Jitsu', tagline: '', announcementTitle: '', announcementBody: '', footerNotice: '', slideIntervalSeconds: 18, autoRotate: true });

  useEffect(() => {
    if (!settingsQuery.data) return;
    const s = settingsQuery.data;
    setSettingsForm({ gymName: s.gymName, tagline: s.tagline, announcementTitle: s.announcementTitle, announcementBody: s.announcementBody, footerNotice: s.footerNotice, slideIntervalSeconds: s.slideIntervalSeconds, autoRotate: s.autoRotate });
  }, [settingsQuery.data]);

  const savePhoto = useCreateKioskPhoto();
  const createClass = useCreateGymClass();
  const updateClass = useUpdateGymClass();
  const deleteClass = useDeleteGymClass();
  const createEvent = useCreateGymEvent();
  const updateEvent = useUpdateGymEvent();
  const deleteEvent = useDeleteGymEvent();
  const updatePhoto = useUpdateKioskPhoto();
  const deletePhoto = useDeleteKioskPhoto();
  const updateSettings = useUpdateKioskSettings();
  const publish = usePublishKioskBoard();
  const createSocial = useCreateSocialImport();
  const reviewSocial = useReviewSocialImport();
  const deleteSocial = useDeleteSocialImport();
  const requestUploadUrl = useRequestUploadUrl();

  const run = async (operation: () => Promise<unknown>, done: string) => {
    try { await operation(); await refresh(); notify(done); }
    catch (error) { notify(error instanceof Error ? error.message : 'That update did not save. Please try again.'); }
  };
  const busy = createClass.isPending || updateClass.isPending || deleteClass.isPending || createEvent.isPending || updateEvent.isPending || deleteEvent.isPending || savePhoto.isPending || updatePhoto.isPending || deletePhoto.isPending || updateSettings.isPending || publish.isPending || createSocial.isPending || reviewSocial.isPending || deleteSocial.isPending;
  const isLoading = summary.isLoading || classesQuery.isLoading || eventsQuery.isLoading || photosQuery.isLoading || settingsQuery.isLoading || importsQuery.isLoading;
  const summaryData = summary.data;
  const publishBoard = () => run(() => publish.mutateAsync(), 'The live kiosk board is published.');
  const displayName = user?.fullName || user?.primaryEmailAddress?.emailAddress || 'Coach';

  const uploadImage = async (file: File) => {
    const result = await requestUploadUrl.mutateAsync({ data: { name: file.name, size: file.size, contentType: file.type || 'application/octet-stream' } });
    const response = await fetch(result.uploadURL, { method: 'PUT', headers: { 'Content-Type': file.type || 'application/octet-stream' }, body: file });
    if (!response.ok) throw new Error('The image upload did not complete.');
    return { imageUrl: `/api/storage${result.objectPath}`, objectPath: result.objectPath };
  };

  const submitClass = async (form: HTMLFormElement, item?: GymClass) => {
    const data = new FormData(form);
    const payload = {
      dayOfWeek: Number(data.get('dayOfWeek')), startTime: String(data.get('startTime')), endTime: String(data.get('endTime')),
      name: String(data.get('name')), level: String(data.get('level')), program: String(data.get('program')) as GymClass['program'],
      instructor: String(data.get('instructor') || ''), notes: String(data.get('notes') || ''), isActive: data.get('isActive') === 'on',
      sortOrder: item?.sortOrder ?? 0,
    };
    await run(async () => {
      if (item) await updateClass.mutateAsync({ id: item.id, data: payload });
      else await createClass.mutateAsync({ data: payload });
      setModal(null);
    }, item ? 'Class updated.' : 'Class added to the schedule.');
  };

  const submitEvent = async (form: HTMLFormElement, item?: GymEvent) => {
    const data = new FormData(form);
    const payload = {
      title: String(data.get('title')), eventDate: String(data.get('eventDate')), timeLabel: String(data.get('timeLabel')),
      subtitle: String(data.get('subtitle') || ''), description: String(data.get('description') || ''),
      category: String(data.get('category')) as GymEvent['category'], isFeatured: data.get('isFeatured') === 'on',
      isPublished: data.get('isPublished') === 'on', sortOrder: item?.sortOrder ?? 0,
    };
    await run(async () => {
      if (item) await updateEvent.mutateAsync({ id: item.id, data: payload });
      else await createEvent.mutateAsync({ data: payload });
      setModal(null);
    }, item ? 'Event updated.' : 'Date added to the board.');
  };

  const submitPhoto = async (form: HTMLFormElement, item?: KioskPhoto) => {
    const data = new FormData(form);
    const file = (data.get('imageFile') as File | null);
    const title = String(data.get('title'));
    const imageUrlInput = String(data.get('imageUrl') || '');
    await run(async () => {
      let uploaded: { imageUrl: string; objectPath: string } | undefined;
      if (file?.size) uploaded = await uploadImage(file);
      const payload = { title, caption: String(data.get('caption') || ''), imageUrl: uploaded?.imageUrl || imageUrlInput || item?.imageUrl || '', objectPath: uploaded?.objectPath || item?.objectPath || null, source: 'upload' as const, sourceUrl: null, isActive: data.get('isActive') === 'on', sortOrder: Number(data.get('sortOrder') || 0) };
      if (item) await updatePhoto.mutateAsync({ id: item.id, data: payload });
      else await savePhoto.mutateAsync({ data: payload });
      setModal(null);
    }, item ? 'Photo updated.' : 'Photo added to the carousel.');
  };

  const submitSocial = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const file = data.get('imageFile') as File | null;
    await run(async () => {
      const uploaded = file?.size ? await uploadImage(file) : undefined;
      const payload: SocialImportInput = {
        platform: String(data.get('platform')) as SocialImportInput['platform'],
        title: String(data.get('title')), caption: String(data.get('caption') || ''),
        authorHandle: String(data.get('authorHandle') || '') || null, postUrl: String(data.get('postUrl') || '') || null,
        imageUrl: uploaded?.imageUrl || String(data.get('imageUrl') || '') || null, objectPath: uploaded?.objectPath || null,
        targetType: String(data.get('targetType')) as SocialImportInput['targetType'],
      };
      await createSocial.mutateAsync({ data: payload });
      setModal(null);
    }, 'Post added to the coach review queue.');
  };

  const photoCount = useMemo(() => photos.filter((photo) => photo.isActive).length, [photos]);
  const socialReview = (item: SocialImportItem, decision: 'approve' | 'reject') => run(
    () => reviewSocial.mutateAsync({ id: item.id, data: { decision, targetType: item.targetType } }),
    decision === 'approve' ? 'Post approved for the kiosk.' : 'Post rejected.',
  );

  return <main className="desk">
    <header className="desk-header"><div className="desk-header-inner">
      <div className="desk-brand"><img src={`${import.meta.env.BASE_URL}images/union-logo.png`} alt="" /><strong>Coach desk</strong></div>
      <nav className="desk-nav" aria-label="Coach tools navigation">
        <a href="#overview" className="active">Overview</a><a href="#classes">Weekly classes</a><a href="#events">Dates & events</a><a href="#photos">Photo carousel</a><a href="#settings">Board settings</a><a href="#social">Social review</a>
      </nav>
      <span style={{ color: '#d8e4fa', fontSize: 12, fontWeight: 700 }}>{displayName}</span>
      <button className="btn small" onClick={() => void signOut({ redirectUrl: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })} data-testid="button-logout"><LogOut size={14} /> Sign out</button>
    </div></header>
    <div className="desk-main" id="overview">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
        <div><span className="section-kicker">Union Jiu Jitsu · North Bend, Oregon</span><h1 className="desk-title">The board studio</h1></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="btn" href="/"><ArrowUpRight size={15} /> Preview live kiosk</Link>
          <button className="btn primary" disabled={publish.isPending || !summaryData?.hasUnpublishedChanges} onClick={publishBoard} data-testid="button-publish-board"><Check size={15} /> {publish.isPending ? 'Publishing…' : 'Publish board'}{summaryData?.hasUnpublishedChanges ? ' · Changes' : ''}</button>
        </div>
      </div>
      {summary.isError && <div className="error-state">Coach summary is unavailable. <button className="btn small" onClick={() => void summary.refetch()}><RefreshCw size={14} /> Retry</button></div>}
      {isLoading ? <div className="desk-grid">{[1, 2, 3, 4].map((n) => <div className="metric" key={n}><div className="loading-state">Loading board…</div></div>)}</div> :
        <div className="desk-grid" data-testid="summary-metrics">
          <div className="metric"><span>Active classes</span><strong>{summaryData?.activeClassesCount ?? 0}</strong></div>
          <div className="metric"><span>Upcoming dates</span><strong>{summaryData?.upcomingEventsCount ?? 0}</strong></div>
          <div className="metric"><span>Carousel photos</span><strong>{summaryData?.activePhotosCount ?? photoCount}</strong></div>
          <div className="metric"><span>Posts to review</span><strong>{summaryData?.pendingSocialCount ?? 0}</strong></div>
        </div>}
      {summaryData?.hasUnpublishedChanges && <div className="notice warn" style={{ marginTop: 14 }}><strong>Unpublished edits.</strong> Changes stay in Coach Desk until you publish them to the lobby display.</div>}

      <section className="desk-card" id="classes">
        <div className="desk-card-head"><div><span className="section-kicker">Weekly rhythm</span><h2>Weekly classes</h2></div><button className="btn primary" onClick={() => setModal({ kind: 'class' })} data-testid="button-add-class"><Plus size={16} /> Add class</button></div>
        {classesQuery.isError ? <div className="error-state">Could not load classes. <button className="btn small" onClick={() => void classesQuery.refetch()}>Retry</button></div> : classes.length ? <div style={{ overflowX: 'auto' }}><table className="desk-table"><thead><tr><th>Day & time</th><th>Class</th><th>Program</th><th>Instructor</th><th>Status</th><th></th></tr></thead><tbody>{classes.slice().sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.sortOrder - b.sortOrder).map((item) => <tr key={item.id} data-testid={`row-class-${item.id}`}>
          <td><strong>{weekdays[item.dayOfWeek]}</strong><br />{item.startTime} — {item.endTime}</td><td><strong>{item.name}</strong><br /><small>{item.level}</small></td><td>{item.program.replace('-', ' ')}</td><td>{item.instructor || '—'}</td><td><Status tone={item.isActive ? 'active' : ''}>{item.isActive ? 'Active' : 'Paused'}</Status></td>
          <td><div className="row-actions"><button className="btn small" onClick={() => setModal({ kind: 'class', item })}>Edit</button><button className="btn small" onClick={() => void run(() => updateClass.mutateAsync({ id: item.id, data: { isActive: !item.isActive } }), item.isActive ? 'Class paused.' : 'Class is active.')}>{item.isActive ? 'Pause' : 'Activate'}</button><button className="btn small danger" aria-label={`Delete ${item.name}`} onClick={() => window.confirm(`Delete "${item.name}" from the schedule?`) && void run(() => deleteClass.mutateAsync({ id: item.id }), 'Class deleted.')}><Trash2 size={14} /></button></div></td>
        </tr>)}</tbody></table></div> : <div className="empty-state">No weekly classes yet. Add your first time on the mat.</div>}
      </section>

      <section className="desk-card" id="events">
        <div className="desk-card-head"><div><span className="section-kicker">Make a date</span><h2>Upcoming dates & events</h2></div><button className="btn primary" onClick={() => setModal({ kind: 'event' })} data-testid="button-add-event"><Plus size={16} /> Add date</button></div>
        {eventsQuery.isError ? <div className="error-state">Could not load events. <button className="btn small" onClick={() => void eventsQuery.refetch()}>Retry</button></div> : events.length ? <div style={{ overflowX: 'auto' }}><table className="desk-table"><thead><tr><th>Date</th><th>Event</th><th>Category</th><th>Board status</th><th></th></tr></thead><tbody>{events.map((item) => <tr key={item.id} data-testid={`row-event-${item.id}`}><td>{item.eventDate}<br /><small>{item.timeLabel}</small></td><td><strong>{item.title}</strong><br /><small>{item.subtitle}</small></td><td>{item.category.replace('-', ' ')}</td><td><Status tone={item.isPublished ? 'active' : ''}>{item.isPublished ? 'Published' : 'Draft'}{item.isFeatured ? ' · Featured' : ''}</Status></td><td><div className="row-actions"><button className="btn small" onClick={() => setModal({ kind: 'event', item })}>Edit</button><button className="btn small" onClick={() => void run(() => updateEvent.mutateAsync({ id: item.id, data: { isPublished: !item.isPublished } }), item.isPublished ? 'Event hidden from the kiosk.' : 'Event shown on the kiosk.')}>{item.isPublished ? 'Unpublish' : 'Publish'}</button><button className="btn small" onClick={() => void run(() => updateEvent.mutateAsync({ id: item.id, data: { isFeatured: !item.isFeatured } }), item.isFeatured ? 'Event removed from feature.' : 'Event featured on the board.')}>{item.isFeatured ? 'Unfeature' : 'Feature'}</button><button className="btn small danger" onClick={() => window.confirm(`Delete "${item.title}"?`) && void run(() => deleteEvent.mutateAsync({ id: item.id }), 'Event deleted.')}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div> : <div className="empty-state">No dates on the calendar yet. Add the next gathering.</div>}
      </section>

      <section className="desk-card" id="photos">
        <div className="desk-card-head"><div><span className="section-kicker">Faces of the academy</span><h2>Photo carousel</h2></div><button className="btn primary" onClick={() => setModal({ kind: 'photo' })} data-testid="button-add-photo"><ImagePlus size={16} /> Add photo</button></div>
        <p style={{ marginTop: -8, color: '#65748a', fontSize: 13 }}>Upload an image directly to secure object storage, or use a public image URL.</p>
        {photosQuery.isError ? <div className="error-state">Could not load photos. <button className="btn small" onClick={() => void photosQuery.refetch()}>Retry</button></div> : photos.length ? photos.map((item) => <div className="photo-admin" key={item.id} data-testid={`row-photo-${item.id}`}>
          <img src={item.imageUrl} alt={item.caption || item.title} /><div><strong>{item.title}</strong><p style={{ margin: '4px 0', color: '#61718a', fontSize: 12 }}>{item.caption || 'No caption'}</p><Status tone={item.isActive ? 'active' : ''}>{item.isActive ? 'In carousel' : 'Hidden'}</Status> <span style={{ marginLeft: 8, color: '#738098', fontSize: 12 }}>Order {item.sortOrder}</span></div>
          <div className="row-actions"><button className="btn small" onClick={() => setModal({ kind: 'photo', item })}>Edit</button><button className="btn small" onClick={() => void run(() => updatePhoto.mutateAsync({ id: item.id, data: { isActive: !item.isActive } }), item.isActive ? 'Photo hidden.' : 'Photo is in the carousel.')}>{item.isActive ? 'Hide' : 'Show'}</button><button className="btn small danger" onClick={() => window.confirm(`Delete "${item.title}"?`) && void run(() => deletePhoto.mutateAsync({ id: item.id }), 'Photo deleted.')}><Trash2 size={14} /></button></div>
        </div>) : <div className="empty-state">No photos yet. Add a community moment for the lobby display.</div>}
      </section>

      <section className="desk-card" id="settings">
        <div className="desk-card-head"><div><span className="section-kicker">Voice & pace</span><h2>Announcement & display settings</h2></div></div>
        {settingsQuery.isError ? <div className="error-state">Could not load board settings. <button className="btn small" onClick={() => void settingsQuery.refetch()}>Retry</button></div> :
          <form onSubmit={(event) => { event.preventDefault(); const payload = { ...settingsForm, slideIntervalSeconds: Number(settingsForm.slideIntervalSeconds) }; void run(async () => { await updateSettings.mutateAsync({ data: payload }); }, 'Display settings saved.'); }} className="form-grid">
            <Field label="Academy name"><input value={settingsForm.gymName} onChange={(e) => setSettingsForm({ ...settingsForm, gymName: e.target.value })} required data-testid="input-gym-name" /></Field>
            <Field label="Tagline"><input value={settingsForm.tagline} onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })} data-testid="input-tagline" /></Field>
            <Field label="Marquee headline"><input value={settingsForm.announcementTitle} onChange={(e) => setSettingsForm({ ...settingsForm, announcementTitle: e.target.value })} data-testid="input-announcement-title" /></Field>
            <Field label="Rotation speed"><select value={settingsForm.slideIntervalSeconds} onChange={(e) => setSettingsForm({ ...settingsForm, slideIntervalSeconds: Number(e.target.value) })}>{[8, 12, 18, 25, 30, 45, 60].map((s) => <option key={s} value={s}>{s} seconds per view</option>)}</select></Field>
            <Field label="Announcement message" full><textarea value={settingsForm.announcementBody} onChange={(e) => setSettingsForm({ ...settingsForm, announcementBody: e.target.value })} data-testid="input-announcement-body" /></Field>
            <Field label="Footer notice" full><input value={settingsForm.footerNotice} onChange={(e) => setSettingsForm({ ...settingsForm, footerNotice: e.target.value })} data-testid="input-footer-notice" /></Field>
            <div className="field full" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="inline-check"><input type="checkbox" checked={settingsForm.autoRotate} onChange={(e) => setSettingsForm({ ...settingsForm, autoRotate: e.target.checked })} data-testid="input-auto-rotate" /> Rotate kiosk views automatically</label>
              <button className="btn primary" type="submit" disabled={updateSettings.isPending}><Save size={15} /> Save display settings</button>
            </div>
          </form>}
      </section>

      <section className="desk-card" id="social">
        <div className="desk-card-head"><div><span className="section-kicker">Human review before the wall</span><h2>Social import review queue</h2></div><button className="btn primary" onClick={() => setModal({ kind: 'social' })} data-testid="button-queue-social"><Plus size={16} /> Queue a post</button></div>
        <div className="notice warn"><strong>Live Facebook and Instagram accounts are not connected.</strong> Manually queue a post below. Every item needs a coach's approval before appearing on the public kiosk.</div>
        {summaryData && <p style={{ margin: '10px 0 0', color: '#61718a', fontSize: 12 }}>Connections: Facebook {summaryData.facebookConnected ? 'connected' : 'not connected'} · Instagram {summaryData.instagramConnected ? 'connected' : 'not connected'}</p>}
        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <Field label="Filter status"><select value={socialStatus} onChange={(e) => setSocialStatus(e.target.value as typeof socialStatus)}><option value="">All statuses</option><option value="pending">Pending review</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></Field>
          <Field label="Filter platform"><select value={socialPlatform} onChange={(e) => setSocialPlatform(e.target.value as typeof socialPlatform)}><option value="">All platforms</option><option value="facebook">Facebook</option><option value="instagram">Instagram</option></select></Field>
        </div>
        {importsQuery.isError ? <div className="error-state">Could not load the review queue. <button className="btn small" onClick={() => void importsQuery.refetch()}>Retry</button></div> : imports.length ? imports.map((item) => <article className="social-card" key={item.id} data-testid={`card-social-${item.id}`}>
          <div><div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><strong>{item.title}</strong><Status>{item.platform}</Status><Status tone={item.status === 'pending' ? 'pending' : item.status === 'rejected' ? 'rejected' : 'active'}>{item.status}</Status><Status>{item.targetType}</Status></div>
            <p style={{ color: '#53647d', fontSize: 13, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{item.caption || 'No caption supplied.'}</p>
            {item.imageUrl && <img src={item.imageUrl} alt="" style={{ maxWidth: 240, maxHeight: 130, objectFit: 'cover', borderRadius: 4 }} />}
            {item.postUrl && <p><a href={item.postUrl} target="_blank" rel="noreferrer" style={{ color: '#2164be' }}>View original post</a></p>}
          </div>
          <div className="row-actions" style={{ alignItems: 'flex-start' }}>
            {item.status === 'pending' && <><button className="btn small primary" onClick={() => void socialReview(item, 'approve')} disabled={busy}><Check size={14} /> Approve</button><button className="btn small" onClick={() => void socialReview(item, 'reject')} disabled={busy}><X size={14} /> Reject</button></>}
            <button className="btn small danger" onClick={() => window.confirm(`Delete "${item.title}" from the queue?`) && void run(() => deleteSocial.mutateAsync({ id: item.id }), 'Queue item deleted.')}><Trash2 size={14} /></button>
          </div>
        </article>) : <div className="empty-state" style={{ marginTop: 14 }}>Nothing in this view. Queue a Facebook or Instagram post for coach review.</div>}
      </section>
      <p style={{ marginTop: 22, color: '#75839a', fontSize: 12 }}>Board timezone: America/Los_Angeles · Last published {summaryData?.publishedAt ? new Date(summaryData.publishedAt).toLocaleString() : 'not yet published'}</p>
    </div>
    {toast}
    {modal?.kind === 'class' && <Modal title={modal.item ? 'Edit weekly class' : 'Add weekly class'} onClose={() => setModal(null)}><form onSubmit={(e) => { e.preventDefault(); void submitClass(e.currentTarget, modal.item); }} className="form-grid">
      <Field label="Class name"><input name="name" required defaultValue={modal.item?.name || ''} /></Field><Field label="Level"><input name="level" required defaultValue={modal.item?.level || 'All levels'} /></Field>
      <Field label="Day"><select name="dayOfWeek" defaultValue={modal.item?.dayOfWeek ?? 1}>{weekdays.map((day, i) => <option value={i} key={day}>{day}</option>)}</select></Field><Field label="Program"><select name="program" defaultValue={modal.item?.program || 'gi'}>{programs.map((program) => <option value={program} key={program}>{program.replace('-', ' ')}</option>)}</select></Field>
      <Field label="Start time"><input name="startTime" placeholder="6:00 PM" required defaultValue={modal.item?.startTime || ''} /></Field><Field label="End time"><input name="endTime" placeholder="7:00 PM" required defaultValue={modal.item?.endTime || ''} /></Field>
      <Field label="Instructor"><input name="instructor" defaultValue={modal.item?.instructor || ''} /></Field><Field label="Notes"><input name="notes" defaultValue={modal.item?.notes || ''} /></Field>
      <label className="inline-check field full"><input name="isActive" type="checkbox" defaultChecked={modal.item?.isActive ?? true} /> Active on the public schedule</label>
      <div className="dialog-actions field full"><button className="btn" type="button" onClick={() => setModal(null)}>Cancel</button><button className="btn primary" type="submit" disabled={busy}><Save size={15} /> Save class</button></div>
    </form></Modal>}
    {modal?.kind === 'event' && <Modal title={modal.item ? 'Edit date or event' : 'Add date or event'} onClose={() => setModal(null)}><form onSubmit={(e) => { e.preventDefault(); void submitEvent(e.currentTarget, modal.item); }} className="form-grid">
      <Field label="Event title"><input name="title" required defaultValue={modal.item?.title || ''} /></Field><Field label="Category"><select name="category" defaultValue={modal.item?.category || 'community'}>{categories.map((category) => <option value={category} key={category}>{category.replace('-', ' ')}</option>)}</select></Field>
      <Field label="Date"><input name="eventDate" type="date" required defaultValue={modal.item?.eventDate.slice(0, 10) || ''} /></Field><Field label="Time label"><input name="timeLabel" required placeholder="Saturday · 10:00 AM" defaultValue={modal.item?.timeLabel || ''} /></Field>
      <Field label="Short subtitle"><input name="subtitle" defaultValue={modal.item?.subtitle || ''} /></Field><Field label="Description"><input name="description" defaultValue={modal.item?.description || ''} /></Field>
      <label className="inline-check"><input name="isPublished" type="checkbox" defaultChecked={modal.item?.isPublished ?? true} /> Show on public kiosk</label><label className="inline-check"><input name="isFeatured" type="checkbox" defaultChecked={modal.item?.isFeatured ?? false} /> Feature in event marquee</label>
      <div className="dialog-actions field full"><button className="btn" type="button" onClick={() => setModal(null)}>Cancel</button><button className="btn primary" type="submit" disabled={busy}><Save size={15} /> Save event</button></div>
    </form></Modal>}
    {modal?.kind === 'photo' && <Modal title={modal.item ? 'Edit carousel photo' : 'Add carousel photo'} onClose={() => setModal(null)}><form onSubmit={(e) => { e.preventDefault(); void submitPhoto(e.currentTarget, modal.item); }} className="form-grid">
      <Field label="Title"><input name="title" required defaultValue={modal.item?.title || ''} /></Field><Field label="Order"><input name="sortOrder" type="number" defaultValue={modal.item?.sortOrder ?? photos.length} /></Field>
      <Field label="Image URL (optional)"><input name="imageUrl" type="url" placeholder="https://…" defaultValue={modal.item?.imageUrl || ''} /></Field><Field label="Upload image"><input name="imageFile" type="file" accept="image/*" /></Field>
      <Field label="Caption" full><textarea name="caption" defaultValue={modal.item?.caption || ''} /></Field><label className="inline-check field full"><input name="isActive" type="checkbox" defaultChecked={modal.item?.isActive ?? true} /> Include in public carousel</label>
      <div className="dialog-actions field full"><button className="btn" type="button" onClick={() => setModal(null)}>Cancel</button><button className="btn primary" type="submit" disabled={busy || requestUploadUrl.isPending}><Save size={15} /> Save photo</button></div>
    </form></Modal>}
    {modal?.kind === 'social' && <Modal title="Queue social post for review" onClose={() => setModal(null)}><form onSubmit={(e) => { e.preventDefault(); void submitSocial(e.currentTarget); }} className="form-grid">
      <Field label="Platform"><select name="platform" defaultValue="facebook"><option value="facebook">Facebook</option><option value="instagram">Instagram</option></select></Field><Field label="Target on kiosk"><select name="targetType" defaultValue="photo"><option value="photo">Photo carousel</option><option value="event">Event</option><option value="announcement">Announcement</option></select></Field>
      <Field label="Post title"><input name="title" required /></Field><Field label="Author handle"><input name="authorHandle" placeholder="@unionjiujitsu" /></Field>
      <Field label="Image URL (optional)"><input name="imageUrl" type="url" placeholder="https://…" /></Field><Field label="Photo upload (optional)"><input name="imageFile" type="file" accept="image/*" /></Field>
      <Field label="Original post URL (optional)" full><input name="postUrl" type="url" /></Field><Field label="Caption" full><textarea name="caption" /></Field>
      <div className="notice field full">This creates a pending review item only. It will not appear publicly until a coach approves it.</div>
      <div className="dialog-actions field full"><button className="btn" type="button" onClick={() => setModal(null)}>Cancel</button><button className="btn primary" type="submit" disabled={busy || requestUploadUrl.isPending}><Plus size={15} /> Add to review queue</button></div>
    </form></Modal>}
  </main>;
}
