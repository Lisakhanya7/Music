/* ============================================
   VIBE — Music Streaming Platform
   Application Logic
   ============================================ */

'use strict';

/* ===== DATA STORE ===== */
const Store = {
  get(key, fallback = null) { try { return JSON.parse(localStorage.getItem(`vibe_${key}`)) || fallback; } catch { return fallback; } },
  set(key, val) { localStorage.setItem(`vibe_${key}`, JSON.stringify(val)); },
  remove(key) { localStorage.removeItem(`vibe_${key}`); }
};

/* ===== STATE ===== */
let state = {
  currentUser: Store.get('currentUser'),
  theme: Store.get('theme', 'dark'),
  currentPage: 'home',
  pageHistory: [],
  historyIndex: -1,
  player: { track: null, queue: [], history: [], isPlaying: false, shuffle: false, repeat: 'off', volume: 80, currentTime: 0 },
  searchFilter: 'all'
};

/* ===== SAMPLE DATA ===== */
const ARTISTS = [
  { id: 'a1', name: 'Luna Nova', genre: 'Electronic', verified: true, followers: 125000, streams: 8500000, bio: 'Electronic music producer blending ambient soundscapes with pulsing beats.', avatar: '', banner: '', social: { twitter: '@lunanova', instagram: '@lunanovamusic' } },
  { id: 'a2', name: 'Marcus Reed', genre: 'Hip-Hop', verified: true, followers: 89000, streams: 12000000, bio: 'Lyricist and rapper from Atlanta, blending storytelling with modern beats.', avatar: '', banner: '', social: {} },
  { id: 'a3', name: 'Celeste', genre: 'R&B', verified: true, followers: 210000, streams: 15000000, bio: 'Soul and R&B vocalist with a voice that transcends genres.', avatar: '', banner: '', social: {} },
  { id: 'a4', name: 'The Drift', genre: 'Indie Rock', verified: true, followers: 67000, streams: 4200000, bio: 'Four-piece indie rock band from London with a sound bigger than stadiums.', avatar: '', banner: '', social: {} },
  { id: 'a5', name: 'DJ Phantom', genre: 'House', verified: true, followers: 156000, streams: 20000000, bio: 'International DJ and producer, known for high-energy festival sets.', avatar: '', banner: '', social: {} },
  { id: 'a6', name: 'Aria Keys', genre: 'Pop', verified: true, followers: 340000, streams: 45000000, bio: 'Chart-topping pop artist with infectious melodies and powerful vocals.', avatar: '', banner: '', social: {} },
  { id: 'a7', name: 'Kairo', genre: 'Afrobeats', verified: true, followers: 98000, streams: 7800000, bio: 'Bringing the rhythms of Africa to the global stage.', avatar: '', banner: '', social: {} },
  { id: 'a8', name: 'Frost', genre: 'Trap', verified: true, followers: 220000, streams: 30000000, bio: 'Pioneer of the new wave trap sound, pushing boundaries in production.', avatar: '', banner: '', social: {} },
];

const TRACKS = [
  { id: 't1', title: 'Midnight Drive', artist: 'Luna Nova', artistId: 'a1', album: 'Neon Dreams', genre: 'Electronic', duration: 234, streams: 2400000, likes: 89000, downloads: 45000, downloadable: true, released: '2026-05-15', cover: '' },
  { id: 't2', title: 'City Lights', artist: 'Marcus Reed', artistId: 'a2', album: 'Urban Tales', genre: 'Hip-Hop', duration: 198, streams: 5600000, likes: 210000, downloads: 120000, downloadable: true, released: '2026-06-01', cover: '' },
  { id: 't3', title: 'Ocean Eyes', artist: 'Celeste', artistId: 'a3', album: 'Tides', genre: 'R&B', duration: 267, streams: 3800000, likes: 156000, downloads: 78000, downloadable: true, released: '2026-04-20', cover: '' },
  { id: 't4', title: 'Electric Feel', artist: 'The Drift', artistId: 'a4', album: 'Voltage', genre: 'Indie Rock', duration: 212, streams: 1900000, likes: 67000, downloads: 34000, downloadable: true, released: '2026-06-10', cover: '' },
  { id: 't5', title: 'Sunset Protocol', artist: 'DJ Phantom', artistId: 'a5', album: 'After Hours', genre: 'House', duration: 345, streams: 8900000, likes: 320000, downloads: 200000, downloadable: true, released: '2026-03-28', cover: '' },
  { id: 't6', title: 'Golden Hour', artist: 'Aria Keys', artistId: 'a6', album: 'Radiance', genre: 'Pop', duration: 189, streams: 12000000, likes: 890000, downloads: 500000, downloadable: true, released: '2026-06-14', cover: '' },
  { id: 't7', title: 'Lagos Nights', artist: 'Kairo', artistId: 'a7', album: 'Homeland', genre: 'Afrobeats', duration: 223, streams: 3200000, likes: 145000, downloads: 89000, downloadable: true, released: '2026-05-22', cover: '' },
  { id: 't8', title: 'Frostbite', artist: 'Frost', artistId: 'a8', album: 'Sub-Zero', genre: 'Trap', duration: 178, streams: 15000000, likes: 560000, downloads: 350000, downloadable: false, released: '2026-06-08', cover: '' },
  { id: 't9', title: 'Starfall', artist: 'Luna Nova', artistId: 'a1', album: 'Neon Dreams', genre: 'Electronic', duration: 290, streams: 1800000, likes: 72000, downloads: 38000, downloadable: true, released: '2026-05-15', cover: '' },
  { id: 't10', title: 'Crown', artist: 'Marcus Reed', artistId: 'a2', album: 'Urban Tales', genre: 'Hip-Hop', duration: 205, streams: 4200000, likes: 178000, downloads: 95000, downloadable: true, released: '2026-06-01', cover: '' },
  { id: 't11', title: 'Velvet Sky', artist: 'Celeste', artistId: 'a3', album: 'Tides', genre: 'R&B', duration: 244, streams: 2900000, likes: 134000, downloads: 67000, downloadable: true, released: '2026-04-20', cover: '' },
  { id: 't12', title: 'Neon Paradise', artist: 'DJ Phantom', artistId: 'a5', album: 'After Hours', genre: 'House', duration: 312, streams: 6700000, likes: 245000, downloads: 150000, downloadable: true, released: '2026-03-28', cover: '' },
  { id: 't13', title: 'Wildfire', artist: 'Aria Keys', artistId: 'a6', album: 'Radiance', genre: 'Pop', duration: 201, streams: 9500000, likes: 670000, downloads: 380000, downloadable: true, released: '2026-06-14', cover: '' },
  { id: 't14', title: 'Tremor', artist: 'Frost', artistId: 'a8', album: 'Sub-Zero', genre: 'Trap', duration: 165, streams: 11000000, likes: 420000, downloads: 0, downloadable: false, released: '2026-06-08', cover: '' },
  { id: 't15', title: 'Echoes', artist: 'The Drift', artistId: 'a4', album: 'Voltage', genre: 'Indie Rock', duration: 256, streams: 1500000, likes: 54000, downloads: 28000, downloadable: true, released: '2026-06-10', cover: '' },
];

const ALBUMS = [
  { id: 'al1', title: 'Neon Dreams', artist: 'Luna Nova', artistId: 'a1', tracks: ['t1', 't9'], year: 2026, genre: 'Electronic', cover: '' },
  { id: 'al2', title: 'Urban Tales', artist: 'Marcus Reed', artistId: 'a2', tracks: ['t2', 't10'], year: 2026, genre: 'Hip-Hop', cover: '' },
  { id: 'al3', title: 'Tides', artist: 'Celeste', artistId: 'a3', tracks: ['t3', 't11'], year: 2026, genre: 'R&B', cover: '' },
  { id: 'al4', title: 'Voltage', artist: 'The Drift', artistId: 'a4', tracks: ['t4', 't15'], year: 2026, genre: 'Indie Rock', cover: '' },
  { id: 'al5', title: 'After Hours', artist: 'DJ Phantom', artistId: 'a5', tracks: ['t5', 't12'], year: 2026, genre: 'House', cover: '' },
  { id: 'al6', title: 'Radiance', artist: 'Aria Keys', artistId: 'a6', tracks: ['t6', 't13'], year: 2026, genre: 'Pop', cover: '' },
  { id: 'al7', title: 'Homeland', artist: 'Kairo', artistId: 'a7', tracks: ['t7'], year: 2026, genre: 'Afrobeats', cover: '' },
  { id: 'al8', title: 'Sub-Zero', artist: 'Frost', artistId: 'a8', tracks: ['t8', 't14'], year: 2026, genre: 'Trap', cover: '' },
];

const GENRES = [
  { id: 'g1', name: 'Hip-Hop', color: '#f97316', gradient: 'linear-gradient(135deg, #f97316, #ea580c)' },
  { id: 'g2', name: 'Pop', color: '#ec4899', gradient: 'linear-gradient(135deg, #ec4899, #db2777)' },
  { id: 'g3', name: 'Electronic', color: '#6366f1', gradient: 'linear-gradient(135deg, #6366f1, #4f46e5)' },
  { id: 'g4', name: 'R&B', color: '#a855f7', gradient: 'linear-gradient(135deg, #a855f7, #9333ea)' },
  { id: 'g5', name: 'Indie Rock', color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #059669)' },
  { id: 'g6', name: 'House', color: '#06b6d4', gradient: 'linear-gradient(135deg, #06b6d4, #0891b2)' },
  { id: 'g7', name: 'Afrobeats', color: '#eab308', gradient: 'linear-gradient(135deg, #eab308, #ca8a04)' },
  { id: 'g8', name: 'Trap', color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444, #dc2626)' },
  { id: 'g9', name: 'Jazz', color: '#8b5cf6', gradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' },
  { id: 'g10', name: 'Classical', color: '#64748b', gradient: 'linear-gradient(135deg, #64748b, #475569)' },
  { id: 'g11', name: 'Reggae', color: '#22c55e', gradient: 'linear-gradient(135deg, #22c55e, #16a34a)' },
  { id: 'g12', name: 'Country', color: '#d97706', gradient: 'linear-gradient(135deg, #d97706, #b45309)' },
];

const MOODS = [
  { name: 'Chill', emoji: '🌊', desc: 'Relaxing vibes', color: 'rgba(6,182,212,0.15)' },
  { name: 'Energetic', emoji: '⚡', desc: 'High energy hits', color: 'rgba(249,115,22,0.15)' },
  { name: 'Focus', emoji: '🎯', desc: 'Deep concentration', color: 'rgba(99,102,241,0.15)' },
  { name: 'Happy', emoji: '☀️', desc: 'Feel-good tunes', color: 'rgba(234,179,8,0.15)' },
  { name: 'Melancholy', emoji: '🌧️', desc: 'Emotional depth', color: 'rgba(168,85,247,0.15)' },
  { name: 'Party', emoji: '🎉', desc: 'Dance floor bangers', color: 'rgba(236,72,153,0.15)' },
];

const PLAYLISTS_DATA = [
  { id: 'p1', name: 'Top Hits 2026', description: 'The biggest songs right now', tracks: ['t6', 't2', 't8', 't5', 't3'], isPublic: true, creator: 'Vibe Editorial' },
  { id: 'p2', name: 'Chill Vibes', description: 'Relax and unwind', tracks: ['t1', 't9', 't3', 't11'], isPublic: true, creator: 'Vibe Editorial' },
  { id: 'p3', name: 'Workout Energy', description: 'Push your limits', tracks: ['t8', 't14', 't5', 't12', 't2'], isPublic: true, creator: 'Vibe Editorial' },
  { id: 'p4', name: 'Late Night Drives', description: 'Perfect for the road', tracks: ['t1', 't4', 't7', 't15'], isPublic: true, creator: 'Vibe Editorial' },
  { id: 'p5', name: 'New Music Friday', description: 'Fresh releases every week', tracks: ['t6', 't13', 't7', 't4', 't10'], isPublic: true, creator: 'Vibe Editorial' },
];

/* ===== INITIALIZATION ===== */
document.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
    initApp();
  }, 1500);
});

function initApp() {
  renderHome();
  renderSidebarPlaylists();
  renderSidebarRecent();
  updateUserMenu();
  updateNotifications();
  if (state.currentUser && state.currentUser.role === 'artist') {
    renderArtistDashboard();
  }
}

/* ===== NAVIGATION ===== */
function navigate(page, data = null) {
  if (state.currentPage === page && !data) return;
  state.pageHistory.push({ page: state.currentPage });
  state.historyIndex = state.pageHistory.length - 1;
  state.currentPage = page;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navItem = document.querySelector(`.nav-item[data-section="${page}"]`);
  if (navItem) navItem.classList.add('active');

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');

  // Render page content
  switch (page) {
    case 'home': renderHome(); break;
    case 'discover': renderDiscover(); break;
    case 'trending': renderTrending(); break;
    case 'genres': renderGenresPage(); break;
    case 'library': renderLibrary(); break;
    case 'playlists': renderPlaylists(); break;
    case 'playlist-detail': renderPlaylistDetail(data); break;
    case 'artist-profile': renderArtistProfile(data); break;
    case 'artists': renderArtistsList(); break;
    case 'new-releases': renderNewReleases(); break;
    case 'album-detail': renderAlbumDetail(data); break;
    case 'artist-register': renderArtistRegister(); break;
    case 'artist-dashboard': renderArtistDashboard(); break;
    case 'admin': renderAdminDashboard(); break;
  }

  // Scroll to top
  document.querySelector('.main-content').scrollTop = 0;
}

function historyBack() {
  if (state.historyIndex > 0) {
    state.historyIndex--;
    const prev = state.pageHistory[state.historyIndex];
    navigate(prev.page, prev.data);
  }
}

function historyForward() {
  if (state.historyIndex < state.pageHistory.length - 1) {
    state.historyIndex++;
    const next = state.pageHistory[state.historyIndex];
    navigate(next.page, next.data);
  }
}

/* ===== THEME ===== */
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  Store.set('theme', state.theme);
  applyTheme();
  showToast(`Switched to ${state.theme} mode`, 'info');
}

/* ===== SIDEBAR ===== */
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');
  sidebar.classList.toggle('collapsed');
}

function renderSidebarPlaylists() {
  const container = document.getElementById('sidebar-playlists');
  const userPlaylists = Store.get('playlists', []);
  const allPlaylists = [...PLAYLISTS_DATA.slice(0, 3), ...userPlaylists.slice(0, 3)];
  container.innerHTML = allPlaylists.map(p => `<button onclick="navigate('playlist-detail', '${p.id}')">${p.name}</button>`).join('');
}

function renderSidebarRecent() {
  const container = document.getElementById('sidebar-recent');
  const recent = Store.get('recentlyPlayed', []).slice(0, 5);
  if (recent.length === 0) {
    container.innerHTML = '<div class="recent-item" style="color:var(--text-muted);font-size:0.8rem;">No recent plays</div>';
    return;
  }
  container.innerHTML = recent.map(id => {
    const track = TRACKS.find(t => t.id === id);
    return track ? `<div class="recent-item" onclick="playTrack('${track.id}')">${track.title} — ${track.artist}</div>` : '';
  }).join('');
}

/* ===== USER MENU ===== */
function toggleUserMenu() {
  const dropdown = document.getElementById('user-menu-dropdown');
  dropdown.classList.toggle('hidden');
  document.getElementById('notification-panel').classList.add('hidden');
}

function updateUserMenu() {
  const content = document.getElementById('user-menu-content');
  if (state.currentUser) {
    const isArtist = state.currentUser.role === 'artist';
    content.innerHTML = `
      <div style="padding:12px 14px;border-bottom:1px solid var(--border);">
        <div style="font-weight:600;">${state.currentUser.name}</div>
        <div style="font-size:0.8rem;color:var(--text-muted);">${state.currentUser.email}</div>
        ${isArtist ? '<span class="badge badge-approved" style="margin-top:4px;">Verified Artist</span>' : ''}
      </div>
      <button onclick="navigate('library')">Your Library</button>
      ${isArtist ? '<button onclick="navigate(\'artist-dashboard\')">Artist Dashboard</button>' : ''}
      ${state.currentUser.role === 'admin' ? '<button onclick="navigate(\'admin\')">Admin Panel</button>' : ''}
      <button onclick="navigate('help')">Help</button>
      <div class="dropdown-divider"></div>
      <button onclick="logout()">Log Out</button>
    `;
  } else {
    content.innerHTML = `
      <button onclick="showAuthModal('listener')">Sign Up Free</button>
      <button onclick="showAuthModal('login')">Log In</button>
      <div class="dropdown-divider"></div>
      <button onclick="navigate('artist-register')">Join as Artist</button>
      <button onclick="navigate('help')">Help</button>
    `;
  }
}

/* ===== NOTIFICATIONS ===== */
function showNotifications() {
  const panel = document.getElementById('notification-panel');
  panel.classList.toggle('hidden');
  document.getElementById('user-menu-dropdown').classList.add('hidden');
}

function updateNotifications() {
  const list = document.getElementById('notif-list');
  const notifications = [
    { icon: '🎵', text: 'Aria Keys released a new track "Golden Hour"', time: '2 hours ago' },
    { icon: '👤', text: 'DJ Phantom started following you', time: '5 hours ago' },
    { icon: '📢', text: 'New playlist "Summer Hits 2026" is live', time: '1 day ago' },
  ];
  list.innerHTML = notifications.map(n => `
    <div class="notif-item">
      <div class="notif-icon">${n.icon}</div>
      <div class="notif-text"><p>${n.text}</p><div class="time">${n.time}</div></div>
    </div>
  `).join('');
}

function clearNotifications() {
  document.getElementById('notif-list').innerHTML = '<div class="empty-state"><p>No notifications</p></div>';
  document.getElementById('notif-badge').style.display = 'none';
}

/* ===== HOME PAGE ===== */
function renderHome() {
  renderFeaturedArtists();
  renderTrendingTracks();
  renderNewReleasesSection();
  renderPopularPlaylists();
  renderMoods();
}

function renderFeaturedArtists() {
  const container = document.getElementById('featured-artists');
  container.innerHTML = ARTISTS.slice(0, 6).map(a => `
    <div class="music-card artist-card" onclick="navigate('artist-profile', '${a.id}')">
      <div class="card-img">
        <div style="width:100%;height:100%;background:${getArtistGradient(a.id)};display:flex;align-items:center;justify-content:center;font-size:2rem;color:white;">${a.name[0]}</div>
        <div class="card-play-btn"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg></div>
      </div>
      <div class="card-title">${a.name}</div>
      <div class="card-subtitle">${a.genre} • ${formatNumber(a.followers)} followers</div>
    </div>
  `).join('');
}

function renderTrendingTracks() {
  const container = document.getElementById('trending-tracks');
  const sorted = [...TRACKS].sort((a, b) => b.streams - a.streams).slice(0, 5);
  container.innerHTML = sorted.map((t, i) => renderTrackItem(t, i + 1)).join('');
}

function renderNewReleasesSection() {
  const container = document.getElementById('new-releases');
  const sorted = [...TRACKS].sort((a, b) => new Date(b.released) - new Date(a.released)).slice(0, 6);
  container.innerHTML = sorted.map(t => `
    <div class="music-card" onclick="playTrack('${t.id}')">
      <div class="card-img">
        <div style="width:100%;height:100%;background:${getTrackGradient(t.id)};display:flex;align-items:center;justify-content:center;font-size:1.5rem;">🎵</div>
        <div class="card-play-btn"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg></div>
      </div>
      <div class="card-title">${t.title}</div>
      <div class="card-subtitle">${t.artist}</div>
    </div>
  `).join('');
}

function renderPopularPlaylists() {
  const container = document.getElementById('popular-playlists');
  container.innerHTML = PLAYLISTS_DATA.map(p => `
    <div class="music-card" onclick="navigate('playlist-detail', '${p.id}')">
      <div class="card-img">
        <div style="width:100%;height:100%;background:${getPlaylistGradient(p.id)};display:flex;align-items:center;justify-content:center;font-size:1.5rem;">🎶</div>
      </div>
      <div class="card-title">${p.name}</div>
      <div class="card-subtitle">${p.tracks.length} tracks • ${p.creator}</div>
    </div>
  `).join('');
}

function renderMoods() {
  const container = document.getElementById('mood-cards');
  container.innerHTML = MOODS.map(m => `
    <div class="mood-card" style="background:${m.color}" onclick="filterByMood('${m.name}')">
      <div class="mood-emoji">${m.emoji}</div>
      <div class="mood-name">${m.name}</div>
      <div class="mood-desc">${m.desc}</div>
    </div>
  `).join('');
}

/* ===== DISCOVER PAGE ===== */
function renderDiscover() {
  renderRecommended();
  renderGenreGrid();
}

function renderRecommended() {
  const container = document.getElementById('recommended-tracks');
  const shuffled = [...TRACKS].sort(() => Math.random() - 0.5).slice(0, 8);
  container.innerHTML = shuffled.map((t, i) => renderTrackItem(t, i + 1)).join('');
}

function renderGenreGrid() {
  const container = document.getElementById('genre-grid');
  container.innerHTML = GENRES.slice(0, 8).map(g => `
    <div class="genre-card" style="background:${g.gradient}" onclick="filterByGenre('${g.name}')">
      <span>${g.name}</span>
    </div>
  `).join('');
}

/* ===== SEARCH ===== */
function handleSearch(query) {
  if (!query || query.length < 2) {
    document.getElementById('search-results').innerHTML = '';
    document.getElementById('discover-content').style.display = '';
    return;
  }
  document.getElementById('discover-content').style.display = 'none';
  const q = query.toLowerCase();
  let results = [];

  if (state.searchFilter === 'all' || state.searchFilter === 'songs') {
    const tracks = TRACKS.filter(t => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q));
    results.push(...tracks.map(t => ({ type: 'track', data: t })));
  }
  if (state.searchFilter === 'all' || state.searchFilter === 'artists') {
    const artists = ARTISTS.filter(a => a.name.toLowerCase().includes(q));
    results.push(...artists.map(a => ({ type: 'artist', data: a })));
  }
  if (state.searchFilter === 'all' || state.searchFilter === 'albums') {
    const albums = ALBUMS.filter(a => a.title.toLowerCase().includes(q));
    results.push(...albums.map(a => ({ type: 'album', data: a })));
  }

  const container = document.getElementById('search-results');
  if (results.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">🔍</div><h3>No results found</h3><p>Try different keywords</p></div>';
    return;
  }

  container.innerHTML = results.slice(0, 20).map(r => {
    if (r.type === 'track') return renderTrackItem(r.data);
    if (r.type === 'artist') return `<div class="track-item" onclick="navigate('artist-profile', '${r.data.id}')"><div class="track-info"><div class="track-thumb"><div style="width:100%;height:100%;background:${getArtistGradient(r.data.id)};border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;">${r.data.name[0]}</div></div><div class="track-meta"><div class="track-title">${r.data.name}</div><div class="track-artist">Artist • ${r.data.genre}</div></div></div></div>`;
    if (r.type === 'album') return `<div class="track-item" onclick="navigate('album-detail', '${r.data.id}')"><div class="track-info"><div class="track-thumb"><div style="width:100%;height:100%;background:${getTrackGradient(r.data.id)};display:flex;align-items:center;justify-content:center;">💿</div></div><div class="track-meta"><div class="track-title">${r.data.title}</div><div class="track-artist">Album • ${r.data.artist}</div></div></div></div>`;
    return '';
  }).join('');
}

function setFilter(filter) {
  state.searchFilter = filter;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.toggle('active', c.dataset.filter === filter));
  const query = document.getElementById('global-search').value;
  if (query) handleSearch(query);
}

function filterByGenre(genre) {
  navigate('discover');
  document.getElementById('global-search').value = genre;
  handleSearch(genre);
}

function filterByMood(mood) {
  navigate('discover');
  showToast(`Showing ${mood} music`, 'info');
  const container = document.getElementById('search-results');
  document.getElementById('discover-content').style.display = 'none';
  const shuffled = [...TRACKS].sort(() => Math.random() - 0.5).slice(0, 8);
  container.innerHTML = `<div class="section-header"><h2>${mood} Music</h2></div>` + shuffled.map((t, i) => renderTrackItem(t, i + 1)).join('');
}

/* ===== TRENDING PAGE ===== */
function renderTrending() {
  switchChart('global');
}

function switchChart(type) {
  document.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.chart-tab[onclick*="${type}"]`).classList.add('active');

  const container = document.getElementById('chart-list');
  let tracks;
  switch (type) {
    case 'global': tracks = [...TRACKS].sort((a, b) => b.streams - a.streams); break;
    case 'weekly': tracks = [...TRACKS].sort((a, b) => b.likes - a.likes); break;
    case 'viral': tracks = [...TRACKS].sort(() => Math.random() - 0.5); break;
    default: tracks = TRACKS;
  }

  container.innerHTML = tracks.map((t, i) => `
    <div class="track-item ${state.player.track?.id === t.id ? 'playing' : ''}" onclick="playTrack('${t.id}')">
      <div class="chart-rank ${i < 3 ? 'top3' : ''}">${i + 1}</div>
      <div class="track-info">
        <div class="track-thumb"><div style="width:100%;height:100%;background:${getTrackGradient(t.id)};display:flex;align-items:center;justify-content:center;">🎵</div></div>
        <div class="track-meta">
          <div class="track-title">${t.title}</div>
          <div class="track-artist">${t.artist}</div>
        </div>
      </div>
      <div class="track-actions">
        <span class="track-duration">${formatDuration(t.duration)}</span>
        <span class="track-downloads">${formatNumber(t.streams)} streams</span>
      </div>
    </div>
  `).join('');
}

/* ===== GENRES PAGE ===== */
function renderGenresPage() {
  const container = document.getElementById('genres-grid');
  container.innerHTML = GENRES.map(g => `
    <div class="genre-card" style="background:${g.gradient}" onclick="filterByGenre('${g.name}')">
      <span>${g.name}</span>
    </div>
  `).join('');
}

/* ===== LIBRARY ===== */
function renderLibrary() { switchLibTab('playlists'); }

function switchLibTab(tab) {
  document.querySelectorAll('.lib-tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.lib-tab[onclick*="${tab}"]`).classList.add('active');

  const container = document.getElementById('library-content');
  switch (tab) {
    case 'playlists': renderLibraryPlaylists(container); break;
    case 'liked': renderLibraryLiked(container); break;
    case 'downloads': renderLibraryDownloads(container); break;
    case 'following': renderLibraryFollowing(container); break;
    case 'history': renderLibraryHistory(container); break;
  }
}

function renderLibraryPlaylists(container) {
  const userPlaylists = Store.get('playlists', []);
  const all = [...PLAYLISTS_DATA, ...userPlaylists];
  if (all.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📋</div><h3>No playlists yet</h3><p>Create your first playlist</p><button class="btn btn-primary" onclick="createPlaylist()">Create Playlist</button></div>';
    return;
  }
  container.innerHTML = `<div class="playlists-grid">${all.map(p => `
    <div class="music-card" onclick="navigate('playlist-detail', '${p.id}')">
      <div class="card-img"><div style="width:100%;height:100%;background:${getPlaylistGradient(p.id)};display:flex;align-items:center;justify-content:center;font-size:1.5rem;">🎶</div></div>
      <div class="card-title">${p.name}</div>
      <div class="card-subtitle">${p.tracks.length} tracks</div>
    </div>
  `).join('')}</div>`;
}

function renderLibraryLiked(container) {
  const liked = Store.get('likedTracks', []);
  if (liked.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">❤️</div><h3>No liked songs yet</h3><p>Like songs to build your collection</p></div>';
    return;
  }
  const tracks = liked.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
  container.innerHTML = tracks.map((t, i) => renderTrackItem(t, i + 1)).join('');
}

function renderLibraryDownloads(container) {
  const downloads = Store.get('downloads', []);
  if (downloads.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">⬇️</div><h3>No downloads yet</h3><p>Download tracks to listen offline</p></div>';
    return;
  }
  const tracks = downloads.map(d => TRACKS.find(t => t.id === d.trackId)).filter(Boolean);
  container.innerHTML = tracks.map((t, i) => renderTrackItem(t, i + 1)).join('');
}

function renderLibraryFollowing(container) {
  const following = Store.get('following', []);
  if (following.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">👤</div><h3>Not following anyone yet</h3><p>Follow artists to see their latest releases</p></div>';
    return;
  }
  const artists = following.map(id => ARTISTS.find(a => a.id === id)).filter(Boolean);
  container.innerHTML = `<div class="artists-grid">${artists.map(a => `
    <div class="music-card artist-card" onclick="navigate('artist-profile', '${a.id}')">
      <div class="card-img"><div style="width:100%;height:100%;background:${getArtistGradient(a.id)};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:2rem;color:white;">${a.name[0]}</div></div>
      <div class="card-title">${a.name}</div>
      <div class="card-subtitle">${a.genre}</div>
    </div>
  `).join('')}</div>`;
}

function renderLibraryHistory(container) {
  const history = Store.get('recentlyPlayed', []);
  if (history.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">🕐</div><h3>No listening history</h3><p>Start playing music to build your history</p></div>';
    return;
  }
  const tracks = history.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
  container.innerHTML = tracks.map((t, i) => renderTrackItem(t, i + 1)).join('');
}

/* ===== PLAYLISTS ===== */
function renderPlaylists() {
  const container = document.getElementById('playlists-grid');
  const userPlaylists = Store.get('playlists', []);
  const all = [...PLAYLISTS_DATA, ...userPlaylists];
  container.innerHTML = all.map(p => `
    <div class="music-card" onclick="navigate('playlist-detail', '${p.id}')">
      <div class="card-img"><div style="width:100%;height:100%;background:${getPlaylistGradient(p.id)};display:flex;align-items:center;justify-content:center;font-size:2rem;">🎶</div></div>
      <div class="card-title">${p.name}</div>
      <div class="card-subtitle">${p.tracks.length} tracks • ${p.creator || 'You'}</div>
    </div>
  `).join('');
}

function renderPlaylistDetail(playlistId) {
  const container = document.getElementById('playlist-detail-content');
  const all = [...PLAYLISTS_DATA, ...Store.get('playlists', [])];
  const playlist = all.find(p => p.id === playlistId);
  if (!playlist) { container.innerHTML = '<div class="empty-state"><h3>Playlist not found</h3></div>'; return; }

  const tracks = playlist.tracks.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
  container.innerHTML = `
    <div style="display:flex;gap:24px;align-items:flex-end;margin-bottom:32px;flex-wrap:wrap;">
      <div style="width:200px;height:200px;border-radius:var(--radius-lg);background:${getPlaylistGradient(playlist.id)};display:flex;align-items:center;justify-content:center;font-size:4rem;">🎶</div>
      <div>
        <div style="font-size:0.8rem;text-transform:uppercase;color:var(--text-muted);margin-bottom:4px;">Playlist</div>
        <h1 style="font-size:2rem;margin-bottom:8px;">${playlist.name}</h1>
        <p style="color:var(--text-secondary);margin-bottom:12px;">${playlist.description || ''}</p>
        <p style="font-size:0.85rem;color:var(--text-muted);">${playlist.creator || 'You'} • ${tracks.length} songs</p>
        <div style="margin-top:16px;display:flex;gap:8px;">
          <button class="btn btn-primary" onclick="playPlaylist('${playlist.id}')">Play All</button>
          <button class="btn btn-secondary" onclick="shufflePlaylist('${playlist.id}')">Shuffle</button>
        </div>
      </div>
    </div>
    <div class="track-list">${tracks.map((t, i) => renderTrackItem(t, i + 1)).join('')}</div>
  `;
}

function createPlaylist() {
  const name = prompt('Playlist name:');
  if (!name) return;
  const playlists = Store.get('playlists', []);
  const newPlaylist = { id: `up_${Date.now()}`, name, description: '', tracks: [], isPublic: false, creator: state.currentUser?.name || 'You' };
  playlists.push(newPlaylist);
  Store.set('playlists', playlists);
  renderSidebarPlaylists();
  showToast(`Playlist "${name}" created`, 'success');
}

function playPlaylist(playlistId) {
  const all = [...PLAYLISTS_DATA, ...Store.get('playlists', [])];
  const playlist = all.find(p => p.id === playlistId);
  if (!playlist) return;
  state.player.queue = [...playlist.tracks];
  playTrack(state.player.queue[0]);
}

function shufflePlaylist(playlistId) {
  const all = [...PLAYLISTS_DATA, ...Store.get('playlists', [])];
  const playlist = all.find(p => p.id === playlistId);
  if (!playlist) return;
  state.player.queue = [...playlist.tracks].sort(() => Math.random() - 0.5);
  playTrack(state.player.queue[0]);
}

/* ===== ARTISTS ===== */
function renderArtistsList() {
  const container = document.getElementById('artists-grid');
  container.innerHTML = ARTISTS.map(a => `
    <div class="music-card artist-card" onclick="navigate('artist-profile', '${a.id}')">
      <div class="card-img"><div style="width:100%;height:100%;background:${getArtistGradient(a.id)};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:2.5rem;color:white;">${a.name[0]}</div></div>
      <div class="card-title">${a.name}</div>
      <div class="card-subtitle">${a.genre} • ${formatNumber(a.followers)} followers</div>
    </div>
  `).join('');
}

function renderArtistProfile(artistId) {
  const container = document.getElementById('artist-profile-content');
  const artist = ARTISTS.find(a => a.id === artistId);
  if (!artist) { container.innerHTML = '<div class="empty-state"><h3>Artist not found</h3></div>'; return; }

  const artistTracks = TRACKS.filter(t => t.artistId === artist.id);
  const artistAlbums = ALBUMS.filter(a => a.artistId === artist.id);
  const isFollowing = Store.get('following', []).includes(artist.id);

  container.innerHTML = `
    <div class="artist-banner"><div style="width:100%;height:100%;background:${getArtistGradient(artist.id)};"></div></div>
    <div class="artist-info">
      <div class="artist-avatar"><div style="width:100%;height:100%;background:${getArtistGradient(artist.id)};display:flex;align-items:center;justify-content:center;font-size:3rem;color:white;">${artist.name[0]}</div></div>
      <div class="artist-details">
        <h1>${artist.name}</h1>
        ${artist.verified ? '<span class="verified">✓ Verified Artist</span>' : ''}
        <div class="artist-meta">${formatNumber(artist.followers)} followers • ${formatNumber(artist.streams)} total streams • ${artist.genre}</div>
      </div>
      <div class="artist-actions">
        <button class="btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}" onclick="toggleFollow('${artist.id}')">${isFollowing ? 'Following' : 'Follow'}</button>
      </div>
    </div>
    <p style="color:var(--text-secondary);margin:16px 0 32px;">${artist.bio}</p>

    <div class="section-header"><h2>Popular Tracks</h2></div>
    <div class="track-list">${artistTracks.map((t, i) => renderTrackItem(t, i + 1)).join('')}</div>

    ${artistAlbums.length > 0 ? `
    <div class="section-header"><h2>Albums</h2></div>
    <div class="card-row">${artistAlbums.map(a => `
      <div class="music-card" onclick="navigate('album-detail', '${a.id}')">
        <div class="card-img"><div style="width:100%;height:100%;background:${getTrackGradient(a.id)};display:flex;align-items:center;justify-content:center;font-size:1.5rem;">💿</div></div>
        <div class="card-title">${a.title}</div>
        <div class="card-subtitle">${a.year} • ${a.tracks.length} tracks</div>
      </div>
    `).join('')}</div>` : ''}
  `;
}

function toggleFollow(artistId) {
  const following = Store.get('following', []);
  const idx = following.indexOf(artistId);
  if (idx > -1) { following.splice(idx, 1); showToast('Unfollowed artist', 'info'); }
  else { following.push(artistId); showToast('Following artist', 'success'); }
  Store.set('following', following);
  renderArtistProfile(artistId);
}

/* ===== ALBUMS ===== */
function renderNewReleases() {
  const container = document.getElementById('new-releases-page');
  container.innerHTML = ALBUMS.map(a => `
    <div class="music-card" onclick="navigate('album-detail', '${a.id}')">
      <div class="card-img"><div style="width:100%;height:100%;background:${getTrackGradient(a.id)};display:flex;align-items:center;justify-content:center;font-size:1.5rem;">💿</div></div>
      <div class="card-title">${a.title}</div>
      <div class="card-subtitle">${a.artist} • ${a.year}</div>
    </div>
  `).join('');
}

function renderAlbumDetail(albumId) {
  const container = document.getElementById('album-detail-content');
  const album = ALBUMS.find(a => a.id === albumId);
  if (!album) { container.innerHTML = '<div class="empty-state"><h3>Album not found</h3></div>'; return; }

  const tracks = album.tracks.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
  const allDownloadable = tracks.every(t => t.downloadable);

  container.innerHTML = `
    <div style="display:flex;gap:24px;align-items:flex-end;margin-bottom:32px;flex-wrap:wrap;">
      <div style="width:200px;height:200px;border-radius:var(--radius-lg);background:${getTrackGradient(album.id)};display:flex;align-items:center;justify-content:center;font-size:4rem;">💿</div>
      <div>
        <div style="font-size:0.8rem;text-transform:uppercase;color:var(--text-muted);">Album</div>
        <h1 style="font-size:2rem;margin-bottom:8px;">${album.title}</h1>
        <p style="font-size:0.9rem;color:var(--text-muted);">${album.artist} • ${album.year} • ${tracks.length} songs</p>
        <div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary" onclick="playAlbum('${album.id}')">Play</button>
          ${allDownloadable ? `<button class="btn btn-secondary download-btn" onclick="downloadAlbum('${album.id}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Download Album</button>` : ''}
        </div>
      </div>
    </div>
    <div class="track-list">${tracks.map((t, i) => renderTrackItem(t, i + 1)).join('')}</div>
  `;
}

function playAlbum(albumId) {
  const album = ALBUMS.find(a => a.id === albumId);
  if (!album) return;
  state.player.queue = [...album.tracks];
  playTrack(state.player.queue[0]);
}

/* ===== MUSIC PLAYER ===== */
const audioEl = document.getElementById('audio-element');

function playTrack(trackId) {
  const track = TRACKS.find(t => t.id === trackId);
  if (!track) return;

  state.player.track = track;
  state.player.isPlaying = true;

  // Add to recently played
  const recent = Store.get('recentlyPlayed', []);
  const idx = recent.indexOf(trackId);
  if (idx > -1) recent.splice(idx, 1);
  recent.unshift(trackId);
  Store.set('recentlyPlayed', recent.slice(0, 20));
  renderSidebarRecent();

  // Add to queue if not already there
  if (!state.player.queue.includes(trackId)) {
    state.player.queue.push(trackId);
  }

  // Simulate audio playback with timer
  state.player.currentTime = 0;
  startPlaybackTimer();
  updatePlayerUI();
  showToast(`Now playing: ${track.title}`, 'info');
}

function updatePlayerUI() {
  const track = state.player.track;
  if (!track) return;

  // Mini player
  document.getElementById('player-title').textContent = track.title;
  document.getElementById('player-artist').textContent = track.artist;
  document.getElementById('player-artwork').innerHTML = `<div style="width:100%;height:100%;background:${getTrackGradient(track.id)};display:flex;align-items:center;justify-content:center;">🎵</div>`;
  document.getElementById('time-total').textContent = formatDuration(track.duration);

  // Full player
  document.getElementById('full-player-title').textContent = track.title;
  document.getElementById('full-player-artist').textContent = track.artist;
  document.getElementById('full-player-artwork').innerHTML = `<div style="width:100%;height:100%;background:${getTrackGradient(track.id)};display:flex;align-items:center;justify-content:center;font-size:4rem;">🎵</div>`;
  document.getElementById('full-player-bg').style.background = getTrackGradient(track.id);
  document.getElementById('full-time-total').textContent = formatDuration(track.duration);

  // Play button state
  const playBtns = document.querySelectorAll('.play-btn');
  playBtns.forEach(btn => btn.classList.toggle('playing', state.player.isPlaying));

  // Like button
  const liked = Store.get('likedTracks', []);
  document.getElementById('player-like-btn').classList.toggle('liked', liked.includes(track.id));

  // Shuffle/Repeat
  document.getElementById('shuffle-btn').classList.toggle('active', state.player.shuffle);
  document.getElementById('repeat-btn').classList.toggle('active', state.player.repeat !== 'off');

  // Highlight current track in list
  document.querySelectorAll('.track-item').forEach(el => el.classList.remove('playing'));
  const playing = document.querySelector(`.track-item[data-track="${track.id}"]`);
  if (playing) playing.classList.add('playing');
}

let playbackInterval;
function startPlaybackTimer() {
  clearInterval(playbackInterval);
  playbackInterval = setInterval(() => {
    if (!state.player.isPlaying || !state.player.track) return;
    state.player.currentTime++;
    const progress = (state.player.currentTime / state.player.track.duration) * 100;
    document.getElementById('progress-fill').style.width = `${progress}%`;
    document.getElementById('full-progress-fill').style.width = `${progress}%`;
    document.getElementById('time-current').textContent = formatDuration(state.player.currentTime);
    document.getElementById('full-time-current').textContent = formatDuration(state.player.currentTime);
    document.getElementById('progress-thumb').style.left = `${progress}%`;

    if (state.player.currentTime >= state.player.track.duration) {
      handleTrackEnd();
    }
  }, 1000);
}

function handleTrackEnd() {
  if (state.player.repeat === 'one') {
    state.player.currentTime = 0;
  } else {
    playNext();
  }
}

function togglePlay() {
  if (!state.player.track) {
    playTrack(TRACKS[0].id);
    return;
  }
  state.player.isPlaying = !state.player.isPlaying;
  if (state.player.isPlaying) startPlaybackTimer();
  else clearInterval(playbackInterval);
  updatePlayerUI();
}

function playNext() {
  const queue = state.player.queue;
  const currentIdx = queue.indexOf(state.player.track?.id);
  let nextIdx;

  if (state.player.shuffle) {
    nextIdx = Math.floor(Math.random() * queue.length);
  } else {
    nextIdx = currentIdx + 1;
    if (nextIdx >= queue.length) {
      if (state.player.repeat === 'all') nextIdx = 0;
      else { state.player.isPlaying = false; clearInterval(playbackInterval); updatePlayerUI(); return; }
    }
  }

  if (queue[nextIdx]) playTrack(queue[nextIdx]);
}

function playPrev() {
  if (state.player.currentTime > 3) {
    state.player.currentTime = 0;
    updatePlayerUI();
    return;
  }
  const queue = state.player.queue;
  const currentIdx = queue.indexOf(state.player.track?.id);
  const prevIdx = currentIdx - 1;
  if (prevIdx >= 0 && queue[prevIdx]) playTrack(queue[prevIdx]);
}

function toggleShuffle() {
  state.player.shuffle = !state.player.shuffle;
  document.getElementById('shuffle-btn').classList.toggle('active', state.player.shuffle);
  showToast(state.player.shuffle ? 'Shuffle on' : 'Shuffle off', 'info');
}

function toggleRepeat() {
  const modes = ['off', 'all', 'one'];
  const currentIdx = modes.indexOf(state.player.repeat);
  state.player.repeat = modes[(currentIdx + 1) % 3];
  document.getElementById('repeat-btn').classList.toggle('active', state.player.repeat !== 'off');
  showToast(`Repeat: ${state.player.repeat}`, 'info');
}

function seekTrack(event) {
  if (!state.player.track) return;
  const bar = event.currentTarget;
  const rect = bar.getBoundingClientRect();
  const percent = (event.clientX - rect.left) / rect.width;
  state.player.currentTime = Math.floor(percent * state.player.track.duration);
  updatePlayerUI();
}

function setVolume(val) {
  state.player.volume = parseInt(val);
  audioEl.volume = val / 100;
}

function toggleMute() {
  const slider = document.getElementById('volume-slider');
  if (state.player.volume > 0) {
    state.player._prevVolume = state.player.volume;
    state.player.volume = 0;
    slider.value = 0;
  } else {
    state.player.volume = state.player._prevVolume || 80;
    slider.value = state.player.volume;
  }
}

function toggleFullPlayer() {
  document.getElementById('full-player').classList.toggle('hidden');
}

function toggleLyrics() {
  document.getElementById('lyrics-panel').classList.toggle('hidden');
  const content = document.getElementById('lyrics-content');
  if (state.player.track) {
    content.textContent = `[Lyrics for "${state.player.track.title}" by ${state.player.track.artist}]\n\nVerse 1\nThe music plays on through the night\nEvery beat a guiding light\nWe dance until the morning comes\nLost in rhythm, lost in drums\n\nChorus\nFeel the pulse, feel the sound\nLift your spirit off the ground\nIn this moment, we are free\nMusic is our destiny`;
  }
}

function toggleQueue() {
  document.getElementById('queue-panel').classList.toggle('hidden');
  renderQueueList();
}

function renderQueueList() {
  const container = document.getElementById('queue-list');
  const tracks = state.player.queue.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
  container.innerHTML = tracks.map(t => `
    <div class="track-item ${state.player.track?.id === t.id ? 'playing' : ''}" onclick="playTrack('${t.id}')">
      <div class="track-info">
        <div class="track-thumb"><div style="width:100%;height:100%;background:${getTrackGradient(t.id)};display:flex;align-items:center;justify-content:center;font-size:0.8rem;">🎵</div></div>
        <div class="track-meta"><div class="track-title">${t.title}</div><div class="track-artist">${t.artist}</div></div>
      </div>
      <span class="track-duration">${formatDuration(t.duration)}</span>
    </div>
  `).join('');
}

function clearQueue() {
  state.player.queue = state.player.track ? [state.player.track.id] : [];
  renderQueueList();
  showToast('Queue cleared', 'info');
}

function toggleLikeCurrentTrack() {
  if (!state.player.track) return;
  toggleLike(state.player.track.id);
  updatePlayerUI();
}

function toggleLike(trackId) {
  const liked = Store.get('likedTracks', []);
  const idx = liked.indexOf(trackId);
  if (idx > -1) { liked.splice(idx, 1); showToast('Removed from liked songs', 'info'); }
  else { liked.push(trackId); showToast('Added to liked songs', 'success'); }
  Store.set('likedTracks', liked);
}

/* ===== DOWNLOADS ===== */
function downloadTrack(trackId) {
  const track = TRACKS.find(t => t.id === trackId);
  if (!track) return;
  if (!track.downloadable) { showToast('This track is not available for download', 'error'); return; }

  const downloads = Store.get('downloads', []);
  if (downloads.find(d => d.trackId === trackId)) {
    showToast('Already downloaded', 'info');
    return;
  }

  downloads.push({ trackId, downloadedAt: new Date().toISOString() });
  Store.set('downloads', downloads);
  showToast(`Downloaded: ${track.title}`, 'success');
}

function downloadAlbum(albumId) {
  const album = ALBUMS.find(a => a.id === albumId);
  if (!album) return;
  const tracks = album.tracks.map(id => TRACKS.find(t => t.id === id)).filter(t => t && t.downloadable);
  tracks.forEach(t => downloadTrack(t.id));
  showToast(`Downloaded album: ${album.title}`, 'success');
}

/* ===== TRACK RENDERING ===== */
function renderTrackItem(track, num = null) {
  const liked = Store.get('likedTracks', []);
  const isLiked = liked.includes(track.id);
  return `
    <div class="track-item ${state.player.track?.id === track.id ? 'playing' : ''}" data-track="${track.id}" onclick="playTrack('${track.id}')">
      ${num ? `<div class="track-num">${num}</div>` : ''}
      <div class="track-info">
        <div class="track-thumb"><div style="width:100%;height:100%;background:${getTrackGradient(track.id)};display:flex;align-items:center;justify-content:center;font-size:0.8rem;">🎵</div></div>
        <div class="track-meta">
          <div class="track-title">${track.title}</div>
          <div class="track-artist">${track.artist} • ${formatNumber(track.streams)} plays</div>
        </div>
      </div>
      <div class="track-actions" onclick="event.stopPropagation()">
        <button class="${isLiked ? 'liked' : ''}" onclick="toggleLike('${track.id}');this.classList.toggle('liked')" title="Like">
          <svg viewBox="0 0 24 24" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        </button>
        ${track.downloadable ? `<button class="download-btn" onclick="downloadTrack('${track.id}')" title="Download">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </button>` : ''}
        <span class="track-duration">${formatDuration(track.duration)}</span>
      </div>
    </div>
  `;
}

/* ===== AUTHENTICATION ===== */
function showAuthModal(type) {
  document.getElementById('user-menu-dropdown').classList.add('hidden');
  if (type === 'login') {
    navigate('artist-register');
    setTimeout(() => {
      const form = document.getElementById('artist-register-form');
      form.innerHTML = renderLoginForm();
    }, 100);
  } else {
    navigate('artist-register');
    setTimeout(() => {
      const form = document.getElementById('artist-register-form');
      form.innerHTML = renderListenerSignupForm();
    }, 100);
  }
}

function renderListenerSignupForm() {
  return `
    <form class="auth-form" onsubmit="handleListenerSignup(event)">
      <div class="form-group"><label>Full Name</label><input type="text" id="signup-name" placeholder="Your name" required /></div>
      <div class="form-group"><label>Email</label><input type="email" id="signup-email" placeholder="your@email.com" required /></div>
      <div class="form-group"><label>Password</label><input type="password" id="signup-pass" placeholder="Min 8 characters" required /></div>
      <button type="submit" class="btn btn-primary" style="width:100%;">Create Account</button>
      <div id="signup-status" class="auth-status" style="display:none;"></div>
      <p style="text-align:center;font-size:0.85rem;color:var(--text-muted);margin-top:12px;">Already have an account? <a href="#" onclick="showAuthModal('login')">Log In</a></p>
    </form>
  `;
}

function renderLoginForm() {
  return `
    <div class="auth-header"><h1>Welcome Back</h1><p>Sign in to your account</p></div>
    <form class="auth-form" onsubmit="handleLogin(event)">
      <div class="form-group"><label>Email</label><input type="email" id="login-email" placeholder="your@email.com" required /></div>
      <div class="form-group"><label>Password</label><input type="password" id="login-pass" placeholder="Your password" required /></div>
      <button type="submit" class="btn btn-primary" style="width:100%;">Sign In</button>
      <div id="login-status" class="auth-status" style="display:none;"></div>
      <p style="text-align:center;font-size:0.85rem;color:var(--text-muted);margin-top:12px;">Don't have an account? <a href="#" onclick="showAuthModal('listener')">Sign Up</a></p>
    </form>
  `;
}

async function handleListenerSignup(event) {
  event.preventDefault();
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim().toLowerCase();
  const password = document.getElementById('signup-pass').value;
  const statusEl = document.getElementById('signup-status');

  if (password.length < 8) { showStatus(statusEl, 'Password must be at least 8 characters', 'error'); return; }

  const users = Store.get('users', {});
  if (users[email]) { showStatus(statusEl, 'Account already exists. Please login.', 'error'); return; }

  const hash = await hashPassword(password);
  users[email] = { name, email, passwordHash: hash, role: 'listener', createdAt: new Date().toISOString() };
  Store.set('users', users);

  state.currentUser = users[email];
  Store.set('currentUser', state.currentUser);
  updateUserMenu();
  navigate('home');
  showToast(`Welcome, ${name}!`, 'success');
}

async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-pass').value;
  const statusEl = document.getElementById('login-status');

  const users = Store.get('users', {});
  if (!users[email]) { showStatus(statusEl, 'No account found with this email.', 'error'); return; }

  const hash = await hashPassword(password);
  if (users[email].passwordHash !== hash) { showStatus(statusEl, 'Incorrect password.', 'error'); return; }

  state.currentUser = users[email];
  Store.set('currentUser', state.currentUser);
  updateUserMenu();
  navigate('home');
  showToast(`Welcome back, ${state.currentUser.name}!`, 'success');
}

function logout() {
  state.currentUser = null;
  Store.remove('currentUser');
  updateUserMenu();
  document.getElementById('user-menu-dropdown').classList.add('hidden');
  navigate('home');
  showToast('Logged out', 'info');
}

/* ===== ARTIST REGISTRATION (OTP) ===== */
let otpState = { step: 1, email: '', otp: '', generatedOtp: '' };

function renderArtistRegister() {
  const container = document.getElementById('artist-register-form');
  container.innerHTML = `
    <div class="auth-steps">
      <div class="auth-step ${otpState.step >= 1 ? 'active' : ''}"><div class="step-num">1</div><div class="step-label">Details</div></div>
      <div class="auth-step ${otpState.step >= 2 ? 'active' : ''}"><div class="step-num">2</div><div class="step-label">Verify</div></div>
      <div class="auth-step ${otpState.step >= 3 ? 'active' : ''}"><div class="step-num">3</div><div class="step-label">Complete</div></div>
    </div>
    ${otpState.step === 1 ? renderArtistStep1() : ''}
    ${otpState.step === 2 ? renderArtistStep2() : ''}
    ${otpState.step === 3 ? renderArtistStep3() : ''}
  `;
}

function renderArtistStep1() {
  return `
    <form class="auth-form" onsubmit="handleArtistStep1(event)">
      <div class="form-group"><label>Artist / Stage Name</label><input type="text" id="artist-name" placeholder="Your artist name" required /></div>
      <div class="form-group"><label>Email</label><input type="email" id="artist-email" placeholder="artist@email.com" required /></div>
      <div class="form-group"><label>Genre</label>
        <select id="artist-genre" required>
          <option value="">Select your primary genre</option>
          ${GENRES.map(g => `<option value="${g.name}">${g.name}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Bio</label><textarea id="artist-bio" placeholder="Tell us about your music..." rows="3"></textarea></div>
      <button type="submit" class="btn btn-primary" style="width:100%;">Send OTP Verification</button>
      <div id="artist-step1-status" class="auth-status" style="display:none;"></div>
    </form>
  `;
}

function renderArtistStep2() {
  return `
    <form class="auth-form" onsubmit="handleArtistStep2(event)">
      <p style="text-align:center;color:var(--text-secondary);margin-bottom:16px;">We've sent a 6-digit code to<br><strong>${otpState.email}</strong></p>
      <div class="otp-inputs">
        <input class="otp-input" type="text" maxlength="1" oninput="otpNext(this)" />
        <input class="otp-input" type="text" maxlength="1" oninput="otpNext(this)" />
        <input class="otp-input" type="text" maxlength="1" oninput="otpNext(this)" />
        <input class="otp-input" type="text" maxlength="1" oninput="otpNext(this)" />
        <input class="otp-input" type="text" maxlength="1" oninput="otpNext(this)" />
        <input class="otp-input" type="text" maxlength="1" oninput="otpNext(this)" />
      </div>
      <p style="text-align:center;font-size:0.8rem;color:var(--text-muted);margin:12px 0;">Demo OTP: <strong>${otpState.generatedOtp}</strong></p>
      <button type="submit" class="btn btn-primary" style="width:100%;">Verify OTP</button>
      <div id="artist-step2-status" class="auth-status" style="display:none;"></div>
      <p style="text-align:center;font-size:0.85rem;color:var(--text-muted);margin-top:12px;"><a href="#" onclick="resendOtp()">Resend OTP</a></p>
    </form>
  `;
}

function renderArtistStep3() {
  return `
    <div style="text-align:center;padding:20px 0;">
      <div style="font-size:4rem;margin-bottom:16px;">🎉</div>
      <h2>Application Submitted!</h2>
      <p style="color:var(--text-secondary);margin:12px 0;">Your artist application is under review. You'll receive access to the Artist Dashboard once approved.</p>
      <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:24px;">Typical approval time: 24-48 hours</p>
      <button class="btn btn-primary" onclick="completeArtistRegistration()">Go to Dashboard (Demo)</button>
    </div>
  `;
}

function handleArtistStep1(event) {
  event.preventDefault();
  const name = document.getElementById('artist-name').value.trim();
  const email = document.getElementById('artist-email').value.trim().toLowerCase();
  const genre = document.getElementById('artist-genre').value;
  const bio = document.getElementById('artist-bio').value.trim();

  if (!name || !email || !genre) { showStatus(document.getElementById('artist-step1-status'), 'Please fill all required fields', 'error'); return; }

  otpState.email = email;
  otpState.generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
  otpState.artistData = { name, email, genre, bio };
  otpState.step = 2;
  renderArtistRegister();
  showToast('OTP sent to your email (check demo code below)', 'success');
}

function handleArtistStep2(event) {
  event.preventDefault();
  const inputs = document.querySelectorAll('.otp-input');
  const otp = Array.from(inputs).map(i => i.value).join('');

  if (otp.length !== 6) { showStatus(document.getElementById('artist-step2-status'), 'Please enter all 6 digits', 'error'); return; }
  if (otp !== otpState.generatedOtp) { showStatus(document.getElementById('artist-step2-status'), 'Invalid OTP. Please try again.', 'error'); return; }

  otpState.step = 3;
  renderArtistRegister();
}

function otpNext(el) {
  if (el.value.length === 1 && el.nextElementSibling) el.nextElementSibling.focus();
}

function resendOtp() {
  otpState.generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
  renderArtistRegister();
  showToast('New OTP sent', 'success');
}

async function completeArtistRegistration() {
  const users = Store.get('users', {});
  const hash = await hashPassword('artist123');
  const artistUser = {
    ...otpState.artistData,
    role: 'artist',
    verified: true,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
    stats: { streams: 0, followers: 0, likes: 0, downloads: 0 }
  };
  users[otpState.email] = artistUser;
  Store.set('users', users);

  state.currentUser = artistUser;
  Store.set('currentUser', state.currentUser);
  updateUserMenu();
  otpState = { step: 1, email: '', otp: '', generatedOtp: '' };
  navigate('artist-dashboard');
  showToast('Welcome to your Artist Dashboard!', 'success');
}

/* ===== ARTIST DASHBOARD ===== */
function renderArtistDashboard() {
  const container = document.getElementById('artist-dashboard-content');
  if (!state.currentUser || state.currentUser.role !== 'artist') {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">🔒</div><h3>Artist Access Required</h3><p>Only verified artists can access the dashboard.</p><button class="btn btn-primary" onclick="navigate(\'artist-register\')">Become an Artist</button></div>';
    return;
  }

  const uploads = Store.get('artistUploads', []);
  container.innerHTML = `
    <div class="dashboard-header">
      <h1>Artist Dashboard</h1>
      <button class="btn btn-primary" onclick="showUploadModal()">Upload Music</button>
    </div>

    <div class="dashboard-stats">
      <div class="stat-card"><div class="stat-value">${formatNumber(state.currentUser.stats?.streams || 1250)}</div><div class="stat-label">Total Streams</div><div class="stat-change up">+12.5% this week</div></div>
      <div class="stat-card"><div class="stat-value">${formatNumber(state.currentUser.stats?.followers || 340)}</div><div class="stat-label">Followers</div><div class="stat-change up">+8.3% this week</div></div>
      <div class="stat-card"><div class="stat-value">${formatNumber(state.currentUser.stats?.likes || 890)}</div><div class="stat-label">Total Likes</div><div class="stat-change up">+15.2% this week</div></div>
      <div class="stat-card"><div class="stat-value">${formatNumber(state.currentUser.stats?.downloads || 156)}</div><div class="stat-label">Downloads</div><div class="stat-change up">+5.7% this week</div></div>
    </div>

    <div class="dashboard-tabs">
      <button class="dash-tab active" onclick="switchDashTab('overview')">Overview</button>
      <button class="dash-tab" onclick="switchDashTab('uploads')">My Uploads</button>
      <button class="dash-tab" onclick="switchDashTab('analytics')">Analytics</button>
      <button class="dash-tab" onclick="switchDashTab('profile')">Profile</button>
    </div>

    <div id="dashboard-tab-content" class="dashboard-content">
      ${renderDashOverview(uploads)}
    </div>
  `;
}

function switchDashTab(tab) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.dash-tab[onclick*="${tab}"]`).classList.add('active');
  const container = document.getElementById('dashboard-tab-content');
  const uploads = Store.get('artistUploads', []);
  switch (tab) {
    case 'overview': container.innerHTML = renderDashOverview(uploads); break;
    case 'uploads': container.innerHTML = renderDashUploads(uploads); break;
    case 'analytics': container.innerHTML = renderDashAnalytics(); break;
    case 'profile': container.innerHTML = renderDashProfile(); break;
  }
}

function renderDashOverview(uploads) {
  return `
    <div class="section-header"><h2>Recent Activity</h2></div>
    <div class="chart-container">
      <h4 style="margin-bottom:16px;">Streams This Week</h4>
      <div class="bar-chart">
        <div><div class="bar" style="height:60%"></div><div class="bar-label">Mon</div></div>
        <div><div class="bar" style="height:80%"></div><div class="bar-label">Tue</div></div>
        <div><div class="bar" style="height:45%"></div><div class="bar-label">Wed</div></div>
        <div><div class="bar" style="height:90%"></div><div class="bar-label">Thu</div></div>
        <div><div class="bar" style="height:70%"></div><div class="bar-label">Fri</div></div>
        <div><div class="bar" style="height:100%"></div><div class="bar-label">Sat</div></div>
        <div><div class="bar" style="height:85%"></div><div class="bar-label">Sun</div></div>
      </div>
    </div>
    <div class="section-header" style="margin-top:24px;"><h2>Your Tracks (${uploads.length})</h2></div>
    ${uploads.length === 0 ? '<div class="empty-state"><p>No uploads yet. Click "Upload Music" to get started!</p></div>' : uploads.map((u, i) => `
      <div class="track-item">
        <div class="track-num">${i + 1}</div>
        <div class="track-info"><div class="track-meta"><div class="track-title">${u.title}</div><div class="track-artist">${u.genre} • Uploaded ${new Date(u.uploadedAt).toLocaleDateString()}</div></div></div>
        <div class="track-actions"><span class="badge badge-approved">Live</span><button onclick="toggleDownloadable('${u.id}')" class="btn btn-sm btn-secondary">${u.downloadable ? 'Disable DL' : 'Enable DL'}</button></div>
      </div>
    `).join('')}
  `;
}

function renderDashUploads(uploads) {
  return `
    <div class="upload-area" onclick="document.getElementById('file-upload-input').click()" ondragover="event.preventDefault();this.classList.add('dragover')" ondragleave="this.classList.remove('dragover')" ondrop="handleFileDrop(event)">
      <div class="upload-icon">📁</div>
      <h3>Drag & Drop or Click to Upload</h3>
      <p>Supports MP3, WAV, FLAC, AAC, OGG, M4A (audio) and MP4, WebM (video)</p>
      <p style="margin-top:8px;">Max: 50MB for audio, 200MB for video</p>
      <input type="file" id="file-upload-input" accept="audio/*,video/*" style="display:none" onchange="handleFileSelect(event)" />
    </div>
    <form id="upload-form" class="upload-form" style="display:none" onsubmit="handleUploadSubmit(event)">
      <div id="file-preview-area"></div>
      <div class="form-row">
        <div class="form-group"><label>Title</label><input type="text" id="upload-title" required /></div>
        <div class="form-group"><label>Genre</label><select id="upload-genre">${GENRES.map(g => `<option value="${g.name}">${g.name}</option>`).join('')}</select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Album (optional)</label><input type="text" id="upload-album" /></div>
        <div class="form-group"><label>Release Date</label><input type="date" id="upload-date" /></div>
      </div>
      <div class="form-group"><label>Description</label><textarea id="upload-desc" rows="3" placeholder="Describe your track..."></textarea></div>
      <div class="form-group"><label><input type="checkbox" id="upload-downloadable" checked style="width:auto;margin-right:8px;" /> Allow free downloads</label></div>
      <div style="display:flex;gap:8px;">
        <button type="submit" class="btn btn-primary">Upload Track</button>
        <button type="button" class="btn btn-secondary" onclick="cancelUpload()">Cancel</button>
      </div>
    </form>
    ${uploads.length > 0 ? `<div class="section-header" style="margin-top:24px;"><h2>Your Uploads</h2></div>${uploads.map((u, i) => `
      <div class="track-item"><div class="track-num">${i + 1}</div><div class="track-info"><div class="track-meta"><div class="track-title">${u.title}</div><div class="track-artist">${u.genre} • ${u.downloadable ? 'Downloads enabled' : 'Stream only'}</div></div></div><div class="track-actions"><button class="btn btn-sm btn-danger" onclick="deleteUpload('${u.id}')">Delete</button></div></div>
    `).join('')}` : ''}
  `;
}

function renderDashAnalytics() {
  return `
    <div class="grid-2" style="margin-bottom:24px;">
      <div class="chart-container">
        <h4 style="margin-bottom:16px;">Monthly Streams</h4>
        <div class="bar-chart">
          ${['Jan','Feb','Mar','Apr','May','Jun'].map((m, i) => `<div><div class="bar" style="height:${30 + Math.random() * 70}%"></div><div class="bar-label">${m}</div></div>`).join('')}
        </div>
      </div>
      <div class="chart-container">
        <h4 style="margin-bottom:16px;">Listener Demographics</h4>
        <div style="padding:20px;">
          <p style="margin-bottom:8px;"><span style="color:var(--accent);">●</span> 18-24: 35%</p>
          <p style="margin-bottom:8px;"><span style="color:#a855f7;">●</span> 25-34: 28%</p>
          <p style="margin-bottom:8px;"><span style="color:#ec4899;">●</span> 35-44: 20%</p>
          <p><span style="color:#f97316;">●</span> 45+: 17%</p>
        </div>
      </div>
    </div>
    <div class="chart-container">
      <h4 style="margin-bottom:16px;">Top Performing Tracks</h4>
      <table class="admin-table">
        <thead><tr><th>Track</th><th>Streams</th><th>Likes</th><th>Downloads</th></tr></thead>
        <tbody>
          <tr><td>Track 1</td><td>12,450</td><td>890</td><td>234</td></tr>
          <tr><td>Track 2</td><td>8,320</td><td>654</td><td>178</td></tr>
          <tr><td>Track 3</td><td>5,100</td><td>420</td><td>98</td></tr>
        </tbody>
      </table>
    </div>
  `;
}

function renderDashProfile() {
  return `
    <form class="auth-form" onsubmit="updateArtistProfile(event)" style="max-width:600px;">
      <div class="form-group"><label>Artist Name</label><input type="text" id="profile-name" value="${state.currentUser.name || ''}" /></div>
      <div class="form-group"><label>Email</label><input type="email" value="${state.currentUser.email || ''}" disabled /></div>
      <div class="form-group"><label>Genre</label><select id="profile-genre">${GENRES.map(g => `<option value="${g.name}" ${g.name === state.currentUser.genre ? 'selected' : ''}>${g.name}</option>`).join('')}</select></div>
      <div class="form-group"><label>Bio</label><textarea id="profile-bio" rows="4">${state.currentUser.bio || ''}</textarea></div>
      <div class="form-group"><label>Twitter</label><input type="text" id="profile-twitter" placeholder="@username" /></div>
      <div class="form-group"><label>Instagram</label><input type="text" id="profile-insta" placeholder="@username" /></div>
      <button type="submit" class="btn btn-primary">Save Profile</button>
    </form>
  `;
}

function updateArtistProfile(event) {
  event.preventDefault();
  state.currentUser.name = document.getElementById('profile-name').value;
  state.currentUser.genre = document.getElementById('profile-genre').value;
  state.currentUser.bio = document.getElementById('profile-bio').value;
  Store.set('currentUser', state.currentUser);
  const users = Store.get('users', {});
  users[state.currentUser.email] = state.currentUser;
  Store.set('users', users);
  showToast('Profile updated', 'success');
}

function showUploadModal() { switchDashTab('uploads'); }

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  showFilePreview(file);
}

function handleFileDrop(event) {
  event.preventDefault();
  event.currentTarget.classList.remove('dragover');
  const file = event.dataTransfer.files[0];
  if (!file) return;
  showFilePreview(file);
}

function showFilePreview(file) {
  const isAudio = file.type.startsWith('audio/');
  const isVideo = file.type.startsWith('video/');
  const maxSize = isVideo ? 200 * 1024 * 1024 : 50 * 1024 * 1024;

  if (!isAudio && !isVideo) { showToast('Unsupported file format', 'error'); return; }
  if (file.size > maxSize) { showToast(`File too large. Max: ${isVideo ? '200' : '50'}MB`, 'error'); return; }

  document.getElementById('file-preview-area').innerHTML = `
    <div class="file-preview">
      <div class="file-icon">${isAudio ? '🎵' : '🎬'}</div>
      <div class="file-info"><div class="file-name">${file.name}</div><div class="file-size">${(file.size / (1024 * 1024)).toFixed(2)} MB</div></div>
    </div>
  `;
  document.getElementById('upload-form').style.display = 'grid';
  document.getElementById('upload-title').value = file.name.replace(/\.[^/.]+$/, '');
}

function handleUploadSubmit(event) {
  event.preventDefault();
  const uploads = Store.get('artistUploads', []);
  const newTrack = {
    id: `upload_${Date.now()}`,
    title: document.getElementById('upload-title').value,
    genre: document.getElementById('upload-genre').value,
    album: document.getElementById('upload-album').value,
    description: document.getElementById('upload-desc').value,
    downloadable: document.getElementById('upload-downloadable').checked,
    uploadedAt: new Date().toISOString(),
    artistId: state.currentUser.email,
    artistName: state.currentUser.name,
    streams: 0, likes: 0, downloads: 0
  };
  uploads.push(newTrack);
  Store.set('artistUploads', uploads);
  showToast('Track uploaded successfully!', 'success');
  switchDashTab('uploads');
}

function cancelUpload() {
  document.getElementById('upload-form').style.display = 'none';
  document.getElementById('file-preview-area').innerHTML = '';
}

function deleteUpload(uploadId) {
  if (!confirm('Delete this upload?')) return;
  let uploads = Store.get('artistUploads', []);
  uploads = uploads.filter(u => u.id !== uploadId);
  Store.set('artistUploads', uploads);
  switchDashTab('uploads');
  showToast('Track deleted', 'info');
}

function toggleDownloadable(uploadId) {
  let uploads = Store.get('artistUploads', []);
  const upload = uploads.find(u => u.id === uploadId);
  if (upload) { upload.downloadable = !upload.downloadable; Store.set('artistUploads', uploads); renderArtistDashboard(); }
}

/* ===== ADMIN DASHBOARD ===== */
function renderAdminDashboard() {
  const container = document.getElementById('admin-dashboard-content');
  if (!state.currentUser || state.currentUser.role !== 'admin') {
    container.innerHTML = `
      <div class="empty-state"><div class="empty-icon">🔒</div><h3>Admin Access Required</h3><p>Enter admin credentials to access.</p>
        <form class="auth-form" style="max-width:300px;margin:16px auto;" onsubmit="adminLogin(event)">
          <input type="password" id="admin-pass" placeholder="Admin password" required />
          <button type="submit" class="btn btn-primary" style="width:100%;">Access Admin</button>
          <div id="admin-status" class="auth-status" style="display:none;"></div>
        </form>
        <p style="font-size:0.8rem;color:var(--text-muted);">Demo password: admin123</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="dashboard-header"><h1>Admin Panel</h1></div>
    <div class="dashboard-stats">
      <div class="stat-card"><div class="stat-value">2,547</div><div class="stat-label">Total Users</div></div>
      <div class="stat-card"><div class="stat-value">128</div><div class="stat-label">Verified Artists</div></div>
      <div class="stat-card"><div class="stat-value">4,892</div><div class="stat-label">Total Tracks</div></div>
      <div class="stat-card"><div class="stat-value">12</div><div class="stat-label">Pending Reviews</div></div>
    </div>
    <div class="admin-layout">
      <div class="admin-sidebar">
        <button class="admin-nav-item active" onclick="switchAdminTab('verification')">Artist Verification</button>
        <button class="admin-nav-item" onclick="switchAdminTab('users')">User Management</button>
        <button class="admin-nav-item" onclick="switchAdminTab('content')">Content Moderation</button>
        <button class="admin-nav-item" onclick="switchAdminTab('reports')">Reports</button>
        <button class="admin-nav-item" onclick="switchAdminTab('settings')">Settings</button>
      </div>
      <div id="admin-tab-content" class="admin-content">${renderAdminVerification()}</div>
    </div>
  `;
}

function adminLogin(event) {
  event.preventDefault();
  const pass = document.getElementById('admin-pass').value;
  if (pass === 'admin123') {
    state.currentUser = { name: 'Admin', email: 'admin@vibe.music', role: 'admin' };
    Store.set('currentUser', state.currentUser);
    updateUserMenu();
    renderAdminDashboard();
    showToast('Admin access granted', 'success');
  } else {
    showStatus(document.getElementById('admin-status'), 'Invalid password', 'error');
  }
}

function switchAdminTab(tab) {
  document.querySelectorAll('.admin-nav-item').forEach(t => t.classList.remove('active'));
  document.querySelector(`.admin-nav-item[onclick*="${tab}"]`).classList.add('active');
  const container = document.getElementById('admin-tab-content');
  switch (tab) {
    case 'verification': container.innerHTML = renderAdminVerification(); break;
    case 'users': container.innerHTML = renderAdminUsers(); break;
    case 'content': container.innerHTML = renderAdminContent(); break;
    case 'reports': container.innerHTML = renderAdminReports(); break;
    case 'settings': container.innerHTML = renderAdminSettings(); break;
  }
}

function renderAdminVerification() {
  return `
    <h3 style="margin-bottom:16px;">Artist Verification Requests</h3>
    <table class="admin-table">
      <thead><tr><th>Artist</th><th>Genre</th><th>Submitted</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        <tr><td>DJ Shadow</td><td>Electronic</td><td>Jun 15, 2026</td><td><span class="badge badge-pending">Pending</span></td><td><button class="btn btn-sm btn-success" onclick="approveArtist('DJ Shadow')">Approve</button> <button class="btn btn-sm btn-danger">Reject</button></td></tr>
        <tr><td>Melody Grace</td><td>Pop</td><td>Jun 14, 2026</td><td><span class="badge badge-pending">Pending</span></td><td><button class="btn btn-sm btn-success" onclick="approveArtist('Melody Grace')">Approve</button> <button class="btn btn-sm btn-danger">Reject</button></td></tr>
        <tr><td>Bass Prophet</td><td>Trap</td><td>Jun 13, 2026</td><td><span class="badge badge-approved">Approved</span></td><td>—</td></tr>
      </tbody>
    </table>
  `;
}

function renderAdminUsers() {
  const users = Store.get('users', {});
  const userList = Object.values(users);
  return `
    <h3 style="margin-bottom:16px;">User Management (${userList.length} users)</h3>
    <table class="admin-table">
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
      <tbody>${userList.map(u => `
        <tr><td>${u.name}</td><td>${u.email}</td><td><span class="badge ${u.role === 'artist' ? 'badge-approved' : 'badge-pending'}">${u.role}</span></td><td>${new Date(u.createdAt).toLocaleDateString()}</td><td><button class="btn btn-sm btn-danger" onclick="removeUser('${u.email}')">Remove</button></td></tr>
      `).join('')}
      ${userList.length === 0 ? '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);">No users registered</td></tr>' : ''}
      </tbody>
    </table>
  `;
}

function renderAdminContent() {
  return `
    <h3 style="margin-bottom:16px;">Content Moderation</h3>
    <table class="admin-table">
      <thead><tr><th>Track</th><th>Artist</th><th>Reported</th><th>Reason</th><th>Actions</th></tr></thead>
      <tbody>
        <tr><td>Problematic Track</td><td>Unknown Artist</td><td>Jun 16, 2026</td><td>Copyright claim</td><td><button class="btn btn-sm btn-danger">Remove</button> <button class="btn btn-sm btn-secondary">Dismiss</button></td></tr>
      </tbody>
    </table>
  `;
}

function renderAdminReports() {
  return `
    <h3 style="margin-bottom:16px;">Reports & Abuse</h3>
    <div class="empty-state"><div class="empty-icon">✅</div><h3>No pending reports</h3><p>All reports have been resolved</p></div>
  `;
}

function renderAdminSettings() {
  return `
    <h3 style="margin-bottom:16px;">Platform Settings</h3>
    <form class="auth-form" style="max-width:500px;">
      <div class="form-group"><label>Platform Name</label><input type="text" value="Vibe Music" /></div>
      <div class="form-group"><label>Max Upload Size (Audio)</label><input type="text" value="50 MB" /></div>
      <div class="form-group"><label>Max Upload Size (Video)</label><input type="text" value="200 MB" /></div>
      <div class="form-group"><label><input type="checkbox" checked style="width:auto;margin-right:8px;" /> Allow free downloads</label></div>
      <div class="form-group"><label><input type="checkbox" checked style="width:auto;margin-right:8px;" /> Require OTP for artists</label></div>
      <button type="button" class="btn btn-primary" onclick="showToast('Settings saved','success')">Save Settings</button>
    </form>
  `;
}

function approveArtist(name) { showToast(`${name} has been approved`, 'success'); }
function removeUser(email) {
  if (!confirm('Remove this user?')) return;
  const users = Store.get('users', {});
  delete users[email];
  Store.set('users', users);
  switchAdminTab('users');
  showToast('User removed', 'info');
}

/* ===== CONTACT ===== */
function submitContact(event) {
  event.preventDefault();
  showToast('Message sent! We\'ll get back to you soon.', 'success');
  event.target.reset();
}

/* ===== UTILITY ===== */
function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function showStatus(el, msg, type) {
  if (!el) return;
  el.style.display = 'block';
  el.textContent = msg;
  el.className = `auth-status ${type}`;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-msg">${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}

function getArtistGradient(id) {
  const gradients = ['linear-gradient(135deg,#6366f1,#a855f7)', 'linear-gradient(135deg,#ec4899,#f97316)', 'linear-gradient(135deg,#10b981,#06b6d4)', 'linear-gradient(135deg,#f59e0b,#ef4444)', 'linear-gradient(135deg,#8b5cf6,#ec4899)', 'linear-gradient(135deg,#06b6d4,#3b82f6)', 'linear-gradient(135deg,#22c55e,#eab308)', 'linear-gradient(135deg,#ef4444,#f97316)'];
  const idx = id.charCodeAt(1) % gradients.length;
  return gradients[idx];
}

function getTrackGradient(id) {
  const gradients = ['linear-gradient(135deg,#1e1b4b,#6366f1)', 'linear-gradient(135deg,#4a1d6e,#a855f7)', 'linear-gradient(135deg,#0c4a4a,#10b981)', 'linear-gradient(135deg,#4a1d1d,#ef4444)', 'linear-gradient(135deg,#1e3a5f,#3b82f6)', 'linear-gradient(135deg,#4a3520,#f59e0b)', 'linear-gradient(135deg,#2d1b4e,#8b5cf6)', 'linear-gradient(135deg,#1a3636,#06b6d4)'];
  const idx = (id.charCodeAt(1) + id.charCodeAt(2)) % gradients.length;
  return gradients[idx];
}

function getPlaylistGradient(id) {
  const gradients = ['linear-gradient(135deg,#312e81,#6366f1)', 'linear-gradient(135deg,#701a75,#d946ef)', 'linear-gradient(135deg,#064e3b,#10b981)', 'linear-gradient(135deg,#78350f,#f59e0b)', 'linear-gradient(135deg,#1e3a5f,#0ea5e9)'];
  const idx = id.charCodeAt(1) % gradients.length;
  return gradients[idx];
}

/* ===== CLOSE MENUS ON OUTSIDE CLICK ===== */
document.addEventListener('click', (e) => {
  if (!e.target.closest('.user-menu') && !e.target.closest('.user-dropdown')) {
    document.getElementById('user-menu-dropdown').classList.add('hidden');
  }
  if (!e.target.closest('.notification-btn') && !e.target.closest('.notification-panel')) {
    document.getElementById('notification-panel').classList.add('hidden');
  }
});

/* ===== KEYBOARD SHORTCUTS ===== */
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  switch (e.code) {
    case 'Space': e.preventDefault(); togglePlay(); break;
    case 'ArrowRight': if (e.shiftKey) playNext(); break;
    case 'ArrowLeft': if (e.shiftKey) playPrev(); break;
  }
});

/* ===== SERVICE WORKER ===== */
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
