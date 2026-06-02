import './styles.css';

type NoteKind = 'inbox' | 'idea' | 'project' | 'reference' | 'task';
type ViewFilter = 'all' | 'inbox' | 'tasks' | 'pinned' | 'archived';

interface Note {
  id: string;
  title: string;
  body: string;
  tags: string[];
  kind: NoteKind;
  pinned: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  source: string;
}

interface Activity {
  id: string;
  kind: 'capture' | 'create' | 'update' | 'pin' | 'archive' | 'delete';
  label: string;
  detail: string;
  noteId?: string;
  at: string;
}

interface WorkspaceState {
  notes: Note[];
  selectedId: string;
  activeView: ViewFilter;
  activeTag: string | null;
  query: string;
  activity: Activity[];
}

const STORAGE_KEY = 'mind-harbor:v1';
const appElement = (() => {
  const node = document.querySelector<HTMLDivElement>('#app');
  if (!node) {
    throw new Error('App root not found');
  }
  return node;
})();

const kindLabels: Record<NoteKind, string> = {
  inbox: 'Inbox',
  idea: 'Idea',
  project: 'Project',
  reference: 'Reference',
  task: 'Task',
};

const kindHints: Record<NoteKind, string> = {
  inbox: 'Loose capture',
  idea: 'A spark worth keeping',
  project: 'Something in motion',
  reference: 'Useful material',
  task: 'An open loop',
};

const viewLabels: Record<ViewFilter, string> = {
  all: 'All',
  inbox: 'Inbox',
  tasks: 'Tasks',
  pinned: 'Pinned',
  archived: 'Archived',
};

const seedNotes: Note[] = [
  {
    id: 'note-inbox-dock',
    title: 'Morning capture dock',
    body: 'A place to catch ideas before they spread everywhere.\n\n- [ ] Extract one next action from every long note\n- [ ] Archive notes that no longer deserve attention\n\nLinked ideas: [[Weekly review]] and [[Project: reading pipeline]].',
    tags: ['inbox', 'flow', 'review'],
    kind: 'inbox',
    pinned: true,
    archived: false,
    createdAt: '2026-06-01T08:20:00.000Z',
    updatedAt: '2026-06-02T01:10:00.000Z',
    source: 'seed',
  },
  {
    id: 'note-project-pipeline',
    title: 'Project: reading pipeline',
    body: 'Turn web clips, PDFs, and screenshots into one searchable vault.\n\nThis is the project that should make the app feel real on day one.\n\n- [ ] Import markdown notes\n- [ ] Attach source links\n- [ ] Add export for selected notes\n\nReferences: [[Capture dock]], [[GitHub review checklist]]',
    tags: ['project', 'local-first', 'product'],
    kind: 'project',
    pinned: true,
    archived: false,
    createdAt: '2026-06-01T11:40:00.000Z',
    updatedAt: '2026-06-02T07:45:00.000Z',
    source: 'seed',
  },
  {
    id: 'note-reference-review',
    title: 'GitHub review checklist',
    body: 'When I read a pull request, I want the summary first, then the risk list, then the test suggestions.\n\n- [ ] Scan file diffs for scope changes\n- [ ] Check for missing docs\n- [ ] Leave one concrete follow-up\n\nThis note links to [[Project: reading pipeline]].',
    tags: ['reference', 'engineering', 'workflow'],
    kind: 'reference',
    pinned: false,
    archived: false,
    createdAt: '2026-05-30T14:10:00.000Z',
    updatedAt: '2026-06-02T08:10:00.000Z',
    source: 'seed',
  },
  {
    id: 'note-idea-graph',
    title: 'Idea: map notes as a graph',
    body: 'A note becomes more valuable when it knows what it touches.\n\nMaybe the app should show backlinks, active tasks, and related notes together. That way the workspace feels alive instead of like a flat list.\n\n- [ ] Add backlink panel\n- [ ] Show linked notes in the detail view',
    tags: ['idea', 'graph', 'ux'],
    kind: 'idea',
    pinned: false,
    archived: false,
    createdAt: '2026-06-01T19:30:00.000Z',
    updatedAt: '2026-06-02T09:55:00.000Z',
    source: 'seed',
  },
  {
    id: 'note-task-weekly',
    title: 'Weekly review ritual',
    body: 'Keep the vault moving.\n\n- [ ] Clear the inbox\n- [ ] Promote one idea into a project\n- [ ] Mark stale items as archived\n- [ ] Read the last seven activity entries\n',
    tags: ['task', 'review'],
    kind: 'task',
    pinned: false,
    archived: false,
    createdAt: '2026-05-31T17:00:00.000Z',
    updatedAt: '2026-06-02T03:00:00.000Z',
    source: 'seed',
  },
  {
    id: 'note-archived-thread',
    title: 'Old experiments log',
    body: 'This used to be about experimenting with a tag taxonomy.\n\nIt stays archived because the ideas still matter, but they do not need to sit in the active queue.',
    tags: ['archive', 'taxonomy'],
    kind: 'reference',
    pinned: false,
    archived: true,
    createdAt: '2026-05-28T09:10:00.000Z',
    updatedAt: '2026-05-29T12:40:00.000Z',
    source: 'seed',
  },
];

const seedActivity: Activity[] = [
  {
    id: 'activity-1',
    kind: 'capture',
    label: 'Captured inbox note',
    detail: 'Morning capture dock was added to the workspace.',
    noteId: 'note-inbox-dock',
    at: '2026-06-02T01:10:00.000Z',
  },
  {
    id: 'activity-2',
    kind: 'update',
    label: 'Edited project note',
    detail: 'Reading pipeline now mentions import and export.',
    noteId: 'note-project-pipeline',
    at: '2026-06-02T07:45:00.000Z',
  },
  {
    id: 'activity-3',
    kind: 'pin',
    label: 'Pinned a working set',
    detail: 'Key project notes are kept at the top.',
    noteId: 'note-project-pipeline',
    at: '2026-06-02T07:46:00.000Z',
  },
];

const emptyState = (): WorkspaceState => ({
  notes: seedNotes.map((note) => ({ ...note })),
  selectedId: seedNotes[1].id,
  activeView: 'all',
  activeTag: null,
  query: '',
  activity: seedActivity.map((item) => ({ ...item })),
});

let state = loadState();
ensureSelectedNote();
render();

appElement.addEventListener('click', onClick);
appElement.addEventListener('submit', onSubmit);
appElement.addEventListener('input', onInput);

function loadState(): WorkspaceState {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyState();
  try {
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed.notes?.length) return emptyState();
    return {
      ...parsed,
      activeView: parsed.activeView ?? 'all',
      activeTag: parsed.activeTag ?? null,
      query: parsed.query ?? '',
      activity: Array.isArray(parsed.activity) ? parsed.activity : seedActivity.map((item) => ({ ...item })),
    };
  } catch {
    return emptyState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function ensureSelectedNote() {
  const selectedExists = state.notes.some((note) => note.id === state.selectedId);
  if (!selectedExists) {
    state.selectedId = state.notes[0]?.id ?? '';
  }
}

function uid(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatTime(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function timeAgo(value: string) {
  const delta = Date.now() - new Date(value).getTime();
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (delta < hour) {
    const minutes = Math.max(1, Math.round(delta / minute));
    return `${minutes}m ago`;
  }
  if (delta < day) {
    const hours = Math.round(delta / hour);
    return `${hours}h ago`;
  }
  const days = Math.round(delta / day);
  return `${days}d ago`;
}

function noteExcerpt(note: Note) {
  return note.body
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .find((line) => !line.startsWith('- [ ]') && !line.startsWith('- [x]'))?.slice(0, 140) ?? '';
}

function extractTasks(body: string) {
  const tasks: string[] = [];
  for (const line of body.split('\n')) {
    const trimmed = line.trim();
    if (/^- \[[ x]\]\s+/i.test(trimmed)) {
      tasks.push(trimmed.replace(/^- \[[ x]\]\s+/i, ''));
    } else if (/^todo:/i.test(trimmed)) {
      tasks.push(trimmed.replace(/^todo:\s*/i, ''));
    }
  }
  return tasks;
}

function extractLinks(body: string) {
  const links = new Set<string>();
  const re = /\[\[([^\]]+)\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(body))) {
    links.add(match[1].trim());
  }
  return [...links];
}

function findNoteByLink(link: string) {
  const key = slugify(link);
  return state.notes.find((note) => slugify(note.title) === key || slugify(kindLabels[note.kind]) === key);
}

function backlinkMatches(target: Note, source: Note) {
  const links = extractLinks(source.body);
  const titleKey = slugify(target.title);
  return links.some((link) => slugify(link) === titleKey || link.toLowerCase() === target.title.toLowerCase());
}

function visibleNotes() {
  const query = state.query.trim().toLowerCase();
  const filtered = state.notes.filter((note) => {
    if (state.activeView === 'inbox' && note.kind !== 'inbox') return false;
    if (state.activeView === 'tasks' && extractTasks(note.body).length === 0) return false;
    if (state.activeView === 'pinned' && !note.pinned) return false;
    if (state.activeView === 'archived' && !note.archived) return false;
    if (state.activeTag && !note.tags.includes(state.activeTag)) return false;
    if (!query) return true;
    const haystack = [note.title, note.body, note.tags.join(' '), note.kind, note.source].join(' ').toLowerCase();
    return haystack.includes(query);
  });

  return filtered.sort((a, b) => {
    if (a.pinned !== b.pinned) return Number(b.pinned) - Number(a.pinned);
    if (a.archived !== b.archived) return Number(a.archived) - Number(b.archived);
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

function selectedNote() {
  return state.notes.find((note) => note.id === state.selectedId) ?? state.notes[0] ?? null;
}

function stats() {
  const notes = state.notes.filter((note) => !note.archived);
  const openTasks = notes.reduce((count, note) => count + extractTasks(note.body).length, 0);
  const pinned = notes.filter((note) => note.pinned).length;
  const ideas = notes.filter((note) => note.kind === 'idea').length;
  const linked = notes.filter((note) => extractLinks(note.body).length > 0).length;
  return { notes: notes.length, openTasks, pinned, ideas, linked };
}

function tagCounts() {
  const counts = new Map<string, number>();
  for (const note of state.notes) {
    for (const tag of note.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function recentActivity() {
  return state.activity.slice(0, 6);
}

function upsertActivity(kind: Activity['kind'], label: string, detail: string, noteId?: string) {
  state.activity = [
    {
      id: uid('activity'),
      kind,
      label,
      detail,
      noteId,
      at: new Date().toISOString(),
    },
    ...state.activity,
  ].slice(0, 20);
}

function createNoteFromCapture(form: HTMLFormElement) {
  const formData = new FormData(form);
  const title = String(formData.get('capture-title') ?? '').trim() || 'Untitled note';
  const body = String(formData.get('capture-body') ?? '').trim();
  const tags = String(formData.get('capture-tags') ?? '')
    .split(',')
    .map((tag) => tag.trim().replace(/^#/, ''))
    .filter(Boolean);
  const kind = (String(formData.get('capture-kind') ?? 'inbox') as NoteKind) || 'inbox';

  const note: Note = {
    id: uid('note'),
    title,
    body,
    tags,
    kind,
    pinned: false,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    source: 'capture',
  };

  state.notes = [note, ...state.notes];
  state.selectedId = note.id;
  state.activeView = 'all';
  state.activeTag = null;
  upsertActivity('capture', 'Captured a new note', note.title, note.id);
  saveState();
  render();
}

function updateSelectedNote(form: HTMLFormElement) {
  const note = selectedNote();
  if (!note) return;

  const formData = new FormData(form);
  const title = String(formData.get('note-title') ?? '').trim() || 'Untitled note';
  const body = String(formData.get('note-body') ?? '').trim();
  const tags = String(formData.get('note-tags') ?? '')
    .split(',')
    .map((tag) => tag.trim().replace(/^#/, ''))
    .filter(Boolean);
  const kind = String(formData.get('note-kind') ?? note.kind) as NoteKind;
  const pinned = formData.get('note-pinned') === 'on';
  const archived = formData.get('note-archived') === 'on';

  const updatedAt = new Date().toISOString();
  state.notes = state.notes.map((item) =>
    item.id === note.id
      ? {
          ...item,
          title,
          body,
          tags,
          kind,
          pinned,
          archived,
          updatedAt,
        }
      : item,
  );
  upsertActivity('update', 'Saved note changes', title, note.id);
  saveState();
  render();
}

function togglePin(noteId: string) {
  state.notes = state.notes.map((note) =>
    note.id === noteId
      ? {
          ...note,
          pinned: !note.pinned,
          updatedAt: new Date().toISOString(),
        }
      : note,
  );
  const updated = state.notes.find((note) => note.id === noteId);
  if (updated) {
    upsertActivity('pin', updated.pinned ? 'Pinned note' : 'Unpinned note', updated.title, updated.id);
  }
  saveState();
  render();
}

function toggleArchive(noteId: string) {
  state.notes = state.notes.map((note) =>
    note.id === noteId
      ? {
          ...note,
          archived: !note.archived,
          updatedAt: new Date().toISOString(),
        }
      : note,
  );
  const updated = state.notes.find((note) => note.id === noteId);
  if (updated) {
    upsertActivity('archive', updated.archived ? 'Archived note' : 'Restored note', updated.title, updated.id);
  }
  ensureSelectedNote();
  saveState();
  render();
}

function deleteSelectedNote() {
  const note = selectedNote();
  if (!note) return;
  state.notes = state.notes.filter((item) => item.id !== note.id);
  state.selectedId = state.notes[0]?.id ?? '';
  upsertActivity('delete', 'Deleted note', note.title, note.id);
  saveState();
  render();
}

function createBlankNote() {
  const note: Note = {
    id: uid('note'),
    title: 'Untitled note',
    body: '',
    tags: [],
    kind: 'inbox',
    pinned: false,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    source: 'manual',
  };
  state.notes = [note, ...state.notes];
  state.selectedId = note.id;
  upsertActivity('create', 'Created blank note', note.title, note.id);
  saveState();
  render();
}

function onClick(event: MouseEvent) {
  const target = event.target as HTMLElement | null;
  const action = target?.closest<HTMLElement>('[data-action]')?.dataset.action;
  const noteId = target?.closest<HTMLElement>('[data-note-id]')?.dataset.noteId;
  const view = target?.closest<HTMLElement>('[data-view]')?.dataset.view as ViewFilter | undefined;
  const tag = target?.closest<HTMLElement>('[data-tag]')?.dataset.tag;

  if (view) {
    state.activeView = view;
    state.activeTag = null;
    saveState();
    render();
    return;
  }

  if (tag) {
    state.activeTag = state.activeTag === tag ? null : tag;
    state.activeView = 'all';
    saveState();
    render();
    return;
  }

  if (action === 'new-note') {
    createBlankNote();
    return;
  }

  if (action === 'focus-capture') {
    const captureTitle = document.querySelector<HTMLInputElement>('[name="capture-title"]');
    captureTitle?.focus();
    captureTitle?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  if (action === 'toggle-pin' && noteId) {
    togglePin(noteId);
    return;
  }

  if (action === 'toggle-archive' && noteId) {
    toggleArchive(noteId);
    return;
  }

  if (action === 'delete-note') {
    deleteSelectedNote();
    return;
  }

  if (noteId && target?.closest('[data-note-card]')) {
    state.selectedId = noteId;
    saveState();
    render();
  }
}

function onSubmit(event: SubmitEvent) {
  const form = event.target as HTMLFormElement;
  if (form.matches('[data-form="capture"]')) {
    event.preventDefault();
    createNoteFromCapture(form);
  }
  if (form.matches('[data-form="editor"]')) {
    event.preventDefault();
    updateSelectedNote(form);
  }
}

function onInput(event: Event) {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement | null;
  if (!target) return;
  if (target.matches('[data-search]')) {
    state.query = target.value;
    saveState();
    render();
  }
}

function render() {
  const note = selectedNote();
  const visible = visibleNotes();
  const stat = stats();
  const tags = tagCounts();

  appElement.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="brand">
          <div class="brand-mark"></div>
          <div>
            <p class="eyebrow">Local-first workspace</p>
            <h1>Mind Harbor</h1>
            <p class="lede">A second brain for notes, tasks, links, and the stray ideas that want a home.</p>
          </div>
        </div>
        <div class="topbar-actions">
          <button class="ghost" type="button" data-action="new-note">+ New note</button>
          <button class="primary" type="button" data-action="focus-capture">Capture inbox</button>
        </div>
      </header>

      <section class="metrics" aria-label="workspace summary">
        ${metricCard('Notes', stat.notes, 'Active notes in the vault')}
        ${metricCard('Open loops', stat.openTasks, 'Unchecked tasks across notes')}
        ${metricCard('Pinned', stat.pinned, 'Notes kept at the top')}
        ${metricCard('Linked', stat.linked, 'Notes with explicit backlinks')}
        ${metricCard('Ideas', stat.ideas, 'Notes tagged as ideas')}
      </section>

      <main class="workspace">
        <aside class="panel sidebar">
          <section class="surface">
            <label class="search-label" for="search">
              <span>Search</span>
              <input id="search" data-search type="search" placeholder="title, body, tags, source" value="${escapeHtml(state.query)}" />
            </label>

            <div class="filter-group">
              ${Object.entries(viewLabels)
                .map(
                  ([key, label]) => `
                    <button
                      class="filter ${state.activeView === key ? 'active' : ''}"
                      type="button"
                      data-view="${key}"
                    >${label}</button>`,
                )
                .join('')}
            </div>
          </section>

          <section class="surface">
            <div class="section-head">
              <h2>Tags</h2>
              <span>${tags.length}</span>
            </div>
            <div class="tag-cloud">
              ${tags
                .slice(0, 14)
                .map(
                  ([tag, count]) => `
                    <button
                      type="button"
                      class="tag-pill ${state.activeTag === tag ? 'active' : ''}"
                      data-tag="${tag}"
                    >
                      <span>#${tag}</span>
                      <strong>${count}</strong>
                    </button>`,
                )
                .join('')}
            </div>
          </section>

          <section class="surface activity">
            <div class="section-head">
              <h2>Recent activity</h2>
              <span>${recentActivity().length}</span>
            </div>
            <div class="activity-list">
              ${recentActivity()
                .map(
                  (item) => `
                    <article class="activity-item">
                      <p class="activity-kind">${item.kind}</p>
                      <h3>${escapeHtml(item.label)}</h3>
                      <p>${escapeHtml(item.detail)}</p>
                      <time>${timeAgo(item.at)}</time>
                    </article>`,
                )
                .join('')}
            </div>
          </section>
        </aside>

        <section class="panel center">
          <form class="surface capture-form" data-form="capture">
            <div class="section-head">
              <h2>Quick capture</h2>
              <span>Inbox first</span>
            </div>
            <div class="capture-grid">
              <label>
                <span>Title</span>
                <input name="capture-title" type="text" placeholder="What wants attention?" />
              </label>
              <label>
                <span>Type</span>
                <select name="capture-kind">
                  ${Object.entries(kindLabels)
                    .map(([value, label]) => `<option value="${value}" ${value === 'inbox' ? 'selected' : ''}>${label}</option>`)
                    .join('')}
                </select>
              </label>
            </div>
            <label>
              <span>Body</span>
              <textarea name="capture-body" rows="6" placeholder="Capture the messy version first. Use [[links]] when a note deserves a connection."></textarea>
            </label>
            <div class="capture-footer">
              <label class="inline-label">
                <span>Tags</span>
                <input name="capture-tags" type="text" placeholder="product, research, daily" />
              </label>
              <button class="primary" type="submit">Save to inbox</button>
            </div>
          </form>

          <section class="surface notes-list">
            <div class="section-head">
              <h2>Notes</h2>
              <span>${visible.length}</span>
            </div>
            <div class="notes-grid">
              ${visible
                .map(
                  (item) => `
                    <article class="note-card ${item.id === state.selectedId ? 'selected' : ''}" data-note-card data-note-id="${item.id}">
                      <div class="note-card-top">
                        <span class="kind-badge kind-${item.kind}">${kindLabels[item.kind]}</span>
                        <div class="note-card-actions">
                          <button type="button" class="icon-button" data-action="toggle-pin" data-note-id="${item.id}" title="Pin">★</button>
                          <button type="button" class="icon-button" data-action="toggle-archive" data-note-id="${item.id}" title="Archive">${item.archived ? '↩' : '↧'}</button>
                        </div>
                      </div>
                      <h3>${escapeHtml(item.title)}</h3>
                      <p>${escapeHtml(noteExcerpt(item) || 'No preview yet.')}</p>
                      <div class="note-card-meta">
                        <span>${item.tags.map((tag) => `#${escapeHtml(tag)}`).join(' ') || 'untagged'}</span>
                        <time>${timeAgo(item.updatedAt)}</time>
                      </div>
                    </article>`,
                )
                .join('')}
            </div>
          </section>
        </section>

        <aside class="panel detail">
          ${
            note
              ? `
                <form class="surface editor" data-form="editor">
                  <div class="section-head">
                    <h2>Selected note</h2>
                    <span>${kindHints[note.kind]}</span>
                  </div>
                  <label>
                    <span>Title</span>
                    <input name="note-title" type="text" value="${escapeHtml(note.title)}" />
                  </label>
                  <div class="capture-grid">
                    <label>
                      <span>Type</span>
                      <select name="note-kind">
                        ${Object.entries(kindLabels)
                          .map(
                            ([value, label]) => `
                              <option value="${value}" ${value === note.kind ? 'selected' : ''}>${label}</option>`,
                          )
                          .join('')}
                      </select>
                    </label>
                    <label>
                      <span>Source</span>
                      <input type="text" value="${escapeHtml(note.source)}" readonly />
                    </label>
                  </div>
                  <label>
                    <span>Tags</span>
                    <input name="note-tags" type="text" value="${escapeHtml(note.tags.join(', '))}" />
                  </label>
                  <div class="checkbox-row">
                    <label><input name="note-pinned" type="checkbox" ${note.pinned ? 'checked' : ''} /> Pinned</label>
                    <label><input name="note-archived" type="checkbox" ${note.archived ? 'checked' : ''} /> Archived</label>
                  </div>
                  <label>
                    <span>Body</span>
                    <textarea name="note-body" rows="14">${escapeHtml(note.body)}</textarea>
                  </label>
                  <div class="editor-actions">
                    <button class="primary" type="submit">Save note</button>
                    <button class="ghost" type="button" data-action="toggle-pin" data-note-id="${note.id}">${note.pinned ? 'Unpin' : 'Pin'}</button>
                    <button class="ghost" type="button" data-action="toggle-archive" data-note-id="${note.id}">${note.archived ? 'Restore' : 'Archive'}</button>
                    <button class="danger" type="button" data-action="delete-note">Delete</button>
                  </div>
                </form>

                <section class="surface detail-block">
                  <div class="section-head">
                    <h2>Open loops</h2>
                    <span>${extractTasks(note.body).length}</span>
                  </div>
                  <ul class="list">
                    ${extractTasks(note.body)
                      .map((task) => `<li>${escapeHtml(task)}</li>`)
                      .join('') || '<li>Nothing active in this note.</li>'}
                  </ul>
                </section>

                <section class="surface detail-block">
                  <div class="section-head">
                    <h2>Linked notes</h2>
                    <span>${extractLinks(note.body).length}</span>
                  </div>
                  <div class="mini-stack">
                    ${
                      extractLinks(note.body)
                        .map((link) => findNoteByLink(link))
                        .filter(Boolean)
                        .map(
                          (linked) => `
                            <button type="button" class="mini-card" data-note-card data-note-id="${linked!.id}">
                              <strong>${escapeHtml(linked!.title)}</strong>
                              <span>${kindLabels[linked!.kind]}</span>
                            </button>`,
                        )
                        .join('') || '<p class="muted">No explicit links yet.</p>'
                    }
                  </div>
                </section>

                <section class="surface detail-block">
                  <div class="section-head">
                    <h2>Backlinks</h2>
                    <span>${state.notes.filter((item) => item.id !== note.id && backlinkMatches(note, item)).length}</span>
                  </div>
                  <div class="mini-stack">
                    ${
                      state.notes
                        .filter((item) => item.id !== note.id && backlinkMatches(note, item))
                        .map(
                          (item) => `
                            <button type="button" class="mini-card" data-note-card data-note-id="${item.id}">
                              <strong>${escapeHtml(item.title)}</strong>
                              <span>${kindLabels[item.kind]}</span>
                            </button>`,
                        )
                        .join('') || '<p class="muted">Nothing points back here yet.</p>'
                    }
                  </div>
                </section>

                <section class="surface detail-block">
                  <div class="section-head">
                    <h2>Note metadata</h2>
                    <span>${formatTime(note.updatedAt)}</span>
                  </div>
                  <dl class="meta-grid">
                    <div><dt>Created</dt><dd>${formatTime(note.createdAt)}</dd></div>
                    <div><dt>Updated</dt><dd>${formatTime(note.updatedAt)}</dd></div>
                    <div><dt>Tags</dt><dd>${note.tags.length || 0}</dd></div>
                    <div><dt>Preview</dt><dd>${escapeHtml(noteExcerpt(note) || 'Empty')}</dd></div>
                  </dl>
                </section>
              `
              : `
                <section class="surface empty-state">
                  <p class="eyebrow">Nothing selected</p>
                  <h2>Pick a note from the list</h2>
                  <p class="muted">The detail view will show tasks, backlinks, and the editor once a note is active.</p>
                </section>
              `
          }
        </aside>
      </main>
    </div>
  `;
}

function metricCard(label: string, value: number, detail: string) {
  return `
    <article class="metric">
      <p>${label}</p>
      <strong>${value}</strong>
      <span>${detail}</span>
    </article>
  `;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
