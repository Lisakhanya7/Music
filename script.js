/* ===== DATA ===== */
const artists = [
  {
    name: 'Cyber Punk Fighter',
    animeAvatar: 'https://images.unsplash.com/photo-1516455207990-7a41ce80f7ee?auto=format&fit=crop&w=600&q=80',
    vibeColor: '#ff006e',
    audioStreamUrl: 'https://www.soundjay.com/music/beep-07.mp3',
    genre: 'Hip-Hop',
    albums: ['Battle Circuit'],
    songs: ['Neon Rush', 'Afterburner']
  },
  {
    name: 'Lo-fi Dreamer',
    animeAvatar: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
    vibeColor: '#00d4ff',
    audioStreamUrl: 'https://www.soundjay.com/music/beep-08b.mp3',
    genre: 'Lo-fi',
    albums: ['Midnight Study'],
    songs: ['Rainy Chalk', 'Soft Focus']
  },
  {
    name: 'Phonk Master',
    animeAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    vibeColor: '#ffea00',
    audioStreamUrl: 'https://www.soundjay.com/music/beep-11b.mp3',
    genre: 'Amapiano',
    albums: ['Sunset Pulse'],
    songs: ['Midnight Groove', 'City Lights']
  }
];

const genres = ['All', 'Hip-Hop', 'Pop', 'Amapiano', 'R&B', 'Phonk', 'Lo-fi', 'Electronic'];
const albums = [
  { title: 'Battle Circuit', artist: 'Cyber Punk Fighter' },
  { title: 'Midnight Study', artist: 'Lo-fi Dreamer' },
  { title: 'Sunset Pulse', artist: 'Phonk Master' }
];

const trending = [
  { title: 'Neon Rush', artist: 'Cyber Punk Fighter' },
  { title: 'Soft Focus', artist: 'Lo-fi Dreamer' }
];

const newReleases = [
  { title: 'City Lights', artist: 'Phonk Master' },
  { title: 'Afterburner', artist: 'Cyber Punk Fighter' }
];

const favorites = [
  { title: 'Rainy Chalk', artist: 'Lo-fi Dreamer' },
  { title: 'Midnight Groove', artist: 'Phonk Master' }
];

const playlists = [
  { title: 'Chill Vibes', subtitle: 'Wind down with ambient tunes' },
  { title: 'Battle Mode', subtitle: 'High energy rhythms' }
];

/* ===== SUPPORTED FORMATS ===== */
const SUPPORTED_AUDIO_FORMATS = [
  'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav',
  'audio/flac', 'audio/aac', 'audio/ogg', 'audio/mp4',
  'audio/x-m4a', 'audio/x-ms-wma'
];
const SUPPORTED_VIDEO_FORMATS = [
  'video/mp4', 'video/webm', 'video/x-msvideo', 'video/x-matroska',
  'video/quicktime', 'video/x-flv'
];
const AUDIO_EXTENSIONS = ['.mp3', '.wav', '.flac', '.aac', '.ogg', '.m4a', '.wma'];
const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.avi', '.mkv', '.mov', '.flv'];
const MAX_AUDIO_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_VIDEO_SIZE = 200 * 1024 * 1024; // 200MB

/* ===== STATE ===== */
let activeGenre = 'All';
let currentAudio = null;
let previewAudio = null;
let userUploads = JSON.parse(localStorage.getItem('userUploads') || '[]');
let profiles = JSON.parse(localStorage.getItem('profiles') || '{}');
let currentProfile = JSON.parse(localStorage.getItem('currentProfile') || 'null');

/* ===== DOM REFS ===== */
const artistGrid = document.getElementById('artist-grid');
const genreButtons = document.getElementById('genre-buttons');
const artistProfilePanel = document.getElementById('artist-profile-panel');
const profileContent = document.getElementById('profile-content');

/* ===== AUTHENTICATION (Secure Password Hashing) ===== */
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function validatePassword(password) {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password)) {
    return 'Password must contain at least one letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number.';
  }
  return null;
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/* ===== NAVIGATION ===== */
function switchSection(sectionId) {
  const sectionMap = {
    library: 'albums',
    'create-playlist': 'playlists'
  };
  const targetId = sectionMap[sectionId] || sectionId;

  let found = false;
  document.querySelectorAll('.section').forEach((section) => {
    const isActive = section.id === targetId;
    section.classList.toggle('active', isActive);
    if (isActive) found = true;
  });

  if (!found) {
    document.querySelectorAll('.section').forEach((section) => {
      section.classList.toggle('active', section.id === 'home');
    });
  }

  if (targetId === 'upload') {
    renderUploadSection();
  }
}

/* ===== AUDIO CONTROLS ===== */
function setBodyVibe(color) {
  document.documentElement.style.setProperty('--vibe-color', color);
}

function playTrack(url, color) {
  stopPreview();
  if (currentAudio) currentAudio.pause();
  currentAudio = new Audio(url);
  currentAudio.volume = 0.7;
  currentAudio.play();
  setBodyVibe(color);
}

function previewTrack(url) {
  if (previewAudio) previewAudio.pause();
  previewAudio = new Audio(url);
  previewAudio.volume = 0.2;
  previewAudio.play();
}

function stopPreview() {
  if (previewAudio) {
    previewAudio.pause();
    previewAudio = null;
  }
}

/* ===== PROFILE MANAGEMENT ===== */
function getCurrentProfile() {
  return currentProfile;
}

function saveCurrentProfile(profile) {
  currentProfile = profile;
  localStorage.setItem('currentProfile', JSON.stringify(profile));
}

function saveProfiles() {
  localStorage.setItem('profiles', JSON.stringify(profiles));
}

function logout() {
  currentProfile = null;
  localStorage.removeItem('currentProfile');
  renderProfilePanel();
  renderUploadSection();
}

/* ===== ARTIST CARDS ===== */
function createArtistCard(artist) {
  const card = document.createElement('div');
  card.className = 'artist-card';
  card.innerHTML = `
    <img src="${artist.animeAvatar}" alt="${artist.name}" />
    <div class="artist-card-content">
      <h3>${artist.name}</h3>
      <p>${artist.genre}</p>
      <span class="genre-badge">Preview</span>
    </div>
  `;

  card.addEventListener('mouseenter', () => previewTrack(artist.audioStreamUrl));
  card.addEventListener('mouseleave', stopPreview);
  card.addEventListener('click', () => showArtistDetail(artist));
  return card;
}

function filterArtists() {
  const filtered = activeGenre === 'All'
    ? artists
    : artists.filter((artist) => artist.genre === activeGenre);
  artistGrid.innerHTML = '';
  filtered.forEach((artist) => artistGrid.appendChild(createArtistCard(artist)));
}

/* ===== GENRE RENDERING ===== */
function renderGenres() {
  genreButtons.innerHTML = '';
  genres.forEach((genre) => {
    const button = document.createElement('button');
    button.textContent = genre;
    button.className = genre === activeGenre ? 'active' : '';
    button.addEventListener('click', () => {
      activeGenre = genre;
      filterArtists();
    });
    genreButtons.appendChild(button);
  });
}

/* ===== DISCOVER ===== */
function renderDiscover() {
  const container = document.getElementById('discover-list');
  if (!container) return;
  container.innerHTML = '';
  artists.forEach((artist) => {
    const item = document.createElement('div');
    item.className = 'song-card';
    item.innerHTML = `<strong>${artist.name}</strong><br /><small>${artist.genre}</small>`;
    item.addEventListener('click', () => showArtistDetail(artist));
    container.appendChild(item);
  });
}

function prepareGenre(genre) {
  activeGenre = genre;
  filterArtists();
  switchSection('discover');
}

/* ===== ARTISTS LIST ===== */
function renderArtistsList() {
  const list = document.getElementById('artists-list');
  if (!list) return;
  list.innerHTML = '';
  artists.forEach((artist) => list.appendChild(createArtistCard(artist)));
}

/* ===== ALBUM LIST ===== */
function renderAlbumList() {
  const container = document.getElementById('album-list');
  if (!container) return;
  container.innerHTML = '';
  albums.forEach((album) => {
    const card = document.createElement('div');
    card.className = 'album-card';
    card.innerHTML = `
      <strong>${album.title}</strong><br />
      <small>${album.artist}</small>`;
    container.appendChild(card);
  });
}

/* ===== LIST RENDERING ===== */
function renderList(listId, items, isDownload = false) {
  const container = document.getElementById(listId);
  if (!container) return;
  container.innerHTML = '';
  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = isDownload ? 'download-item' : 'song-card';
    if (isDownload) {
      card.innerHTML = `
        <span>${item.title} &bull; ${item.artist}</span>
        <a href="${item.url}" download>Download</a>`;
    } else {
      card.innerHTML = `
        <strong>${item.title}</strong><br />
        <small>${item.artist}</small>`;
    }
    container.appendChild(card);
  });
}

function renderTrending() { renderList('trending-list', trending); }
function renderNewReleases() { renderList('releases-list', newReleases); }
function renderFavorites() { renderList('favorite-list', favorites); }

function renderPlaylists() {
  const container = document.getElementById('playlist-list');
  if (!container) return;
  container.innerHTML = '';
  playlists.forEach((playlist) => {
    const card = document.createElement('div');
    card.className = 'playlist-card';
    card.innerHTML = `
      <strong>${playlist.title}</strong>
      <p>${playlist.subtitle}</p>`;
    container.appendChild(card);
  });
}

/* ===== ARTIST DETAIL ===== */
function showArtistDetail(artist) {
  const detailTitle = document.getElementById('detail-title');
  const tabs = document.getElementById('artist-tabs');
  const content = document.getElementById('artist-tab-content');

  if (!detailTitle || !tabs || !content) return;
  detailTitle.textContent = artist.name;
  tabs.innerHTML = '';

  const tabConfig = [
    { id: 'overview', label: 'Overview' },
    { id: 'songs', label: 'Songs' },
    { id: 'albums', label: 'Albums' },
    { id: 'playlists', label: 'Playlists' },
    { id: 'about', label: 'About' }
  ];

  tabConfig.forEach((tab, index) => {
    const button = document.createElement('button');
    button.textContent = tab.label;
    if (index === 0) button.classList.add('active');
    button.addEventListener('click', () => {
      tabs.querySelectorAll('button').forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');
      renderArtistTab(artist, tab.id);
    });
    tabs.appendChild(button);
  });

  renderArtistTab(artist, 'overview');
  switchSection('artist-detail');
}

function renderArtistTab(artist, tabId) {
  const content = document.getElementById('artist-tab-content');
  if (!content) return;
  content.innerHTML = '';

  if (tabId === 'overview') {
    content.innerHTML = `
      <p><strong>Genre:</strong> ${artist.genre}</p>
      <p><strong>Top tracks:</strong> ${artist.songs.join(', ')}</p>
      <p>Preview this artist below or navigate to their albums and playlists.</p>`;
  }

  if (tabId === 'songs') {
    artist.songs.forEach((song) => {
      const card = document.createElement('div');
      card.className = 'song-card';
      card.innerHTML = `<strong>${song}</strong><br /><small>${artist.name}</small>`;
      card.addEventListener('click', () => playTrack(artist.audioStreamUrl, artist.vibeColor));
      content.appendChild(card);
    });
  }

  if (tabId === 'albums') {
    artist.albums.forEach((album) => {
      const card = document.createElement('div');
      card.className = 'album-card';
      card.innerHTML = `<strong>${album}</strong><br /><small>${artist.name}</small>`;
      content.appendChild(card);
    });
  }

  if (tabId === 'playlists') {
    playlists.forEach((playlist) => {
      const card = document.createElement('div');
      card.className = 'playlist-card';
      card.innerHTML = `<strong>${playlist.title}</strong><p>${playlist.subtitle}</p>`;
      content.appendChild(card);
    });
  }

  if (tabId === 'about') {
    content.innerHTML = `
      <p>${artist.name} is an innovative music creator blending genre and atmosphere into immersive productions.</p>
      <p>This page includes overview, songs, albums, playlists, and artist details.</p>`;
  }
}

/* ===== PROFILE PANEL (Home Page) ===== */
function renderProfilePanel() {
  const profile = getCurrentProfile();
  if (!profile) {
    artistProfilePanel.innerHTML = `
      <div>
        <h3>Artist profile</h3>
        <p>Register or login to access your profile and upload music.</p>
      </div>
    `;
    renderAuthForms();
    return;
  }

  artistProfilePanel.innerHTML = `
    <div>
      <h3>Welcome back, ${profile.name} ${profile.surname}</h3>
      <p>Your profile is active and approved. You can upload music and videos.</p>
      <div class="profile-status" style="border-color: #22c55e; background: rgba(34, 197, 94, 0.12); color: #22c55e;">Approved</div>
    </div>
  `;
  renderProfileDetails(profile);
}

/* ===== AUTH FORMS ===== */
function renderAuthForms() {
  const formContent = `
    <div class="auth-tabs">
      <button id="register-tab" class="active">Register</button>
      <button id="login-tab">Login</button>
    </div>
    <div id="register-form" class="auth-form">
      <h4>Create Your Account</h4>
      <p class="auth-description">Join our community of artists. Your password is securely hashed for protection.</p>
      <form id="registerForm" class="profile-form">
        <label for="reg-name">Name</label>
        <input id="reg-name" type="text" placeholder="Your first name" required />
        <label for="reg-surname">Surname</label>
        <input id="reg-surname" type="text" placeholder="Your last name" required />
        <label for="reg-email">Email</label>
        <input id="reg-email" type="email" placeholder="your@email.com" required />
        <label for="reg-password">Password</label>
        <input id="reg-password" type="password" placeholder="Min 8 chars, letters + numbers" required />
        <label for="reg-confirm-password">Confirm Password</label>
        <input id="reg-confirm-password" type="password" placeholder="Re-enter your password" required />
        <button type="submit">Create Account</button>
      </form>
      <div id="register-status" class="status-message"></div>
    </div>
    <div id="login-form" class="auth-form hidden">
      <h4>Welcome Back</h4>
      <p class="auth-description">Sign in with your email and password to access your uploads.</p>
      <form id="loginForm" class="profile-form">
        <label for="login-email">Email</label>
        <input id="login-email" type="email" placeholder="your@email.com" required />
        <label for="login-password">Password</label>
        <input id="login-password" type="password" placeholder="Enter your password" required />
        <button type="submit">Sign In</button>
      </form>
      <div id="login-status" class="status-message"></div>
    </div>
  `;
  profileContent.innerHTML = formContent;

  document.getElementById('register-tab').addEventListener('click', () => {
    document.getElementById('register-form').classList.remove('hidden');
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-tab').classList.add('active');
    document.getElementById('login-tab').classList.remove('active');
  });
  document.getElementById('login-tab').addEventListener('click', () => {
    document.getElementById('login-form').classList.remove('hidden');
    document.getElementById('register-form').classList.add('hidden');
    document.getElementById('login-tab').classList.add('active');
    document.getElementById('register-tab').classList.remove('active');
  });

  document.getElementById('registerForm').addEventListener('submit', handleRegister);
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
}

/* ===== PROFILE DETAILS ===== */
function renderProfileDetails(profile) {
  let content = `
    <p><strong>Name:</strong> ${profile.name}</p>
    <p><strong>Surname:</strong> ${profile.surname}</p>
    <p><strong>Email:</strong> ${profile.email}</p>
    <p><strong>Status:</strong> <span style="color: #22c55e;">Approved</span></p>
    <button onclick="logout()">Logout</button>
    <button onclick="switchSection('upload')" class="upload-cta-btn">Go to Upload</button>
  `;
  profileContent.innerHTML = content;
}

/* ===== REGISTRATION HANDLER ===== */
async function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const surname = document.getElementById('reg-surname').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;
  const confirmPassword = document.getElementById('reg-confirm-password').value;
  const statusEl = document.getElementById('register-status');

  if (!name || !surname || !email || !password || !confirmPassword) {
    statusEl.textContent = 'Please fill all fields.';
    statusEl.className = 'status-message error';
    return;
  }

  if (!validateEmail(email)) {
    statusEl.textContent = 'Please enter a valid email address.';
    statusEl.className = 'status-message error';
    return;
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    statusEl.textContent = passwordError;
    statusEl.className = 'status-message error';
    return;
  }

  if (password !== confirmPassword) {
    statusEl.textContent = 'Passwords do not match.';
    statusEl.className = 'status-message error';
    return;
  }

  if (profiles[email]) {
    statusEl.textContent = 'An account with this email already exists. Please login instead.';
    statusEl.className = 'status-message error';
    return;
  }

  const hashedPassword = await hashPassword(password);
  const profile = { name, surname, email, passwordHash: hashedPassword, status: 'approved', createdAt: new Date().toISOString() };
  profiles[email] = profile;
  saveProfiles();
  saveCurrentProfile(profile);
  renderProfilePanel();
  renderUploadSection();
  statusEl.textContent = 'Account created successfully! You are now logged in.';
  statusEl.className = 'status-message success';
}

/* ===== LOGIN HANDLER ===== */
async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const statusEl = document.getElementById('login-status');

  if (!email || !password) {
    statusEl.textContent = 'Please enter your email and password.';
    statusEl.className = 'status-message error';
    return;
  }

  if (!profiles[email]) {
    statusEl.textContent = 'No account found with this email. Please register first.';
    statusEl.className = 'status-message error';
    return;
  }

  const hashedPassword = await hashPassword(password);
  if (profiles[email].passwordHash && profiles[email].passwordHash !== hashedPassword) {
    statusEl.textContent = 'Incorrect password. Please try again.';
    statusEl.className = 'status-message error';
    return;
  }

  saveCurrentProfile(profiles[email]);
  renderProfilePanel();
  renderUploadSection();
  statusEl.textContent = 'Logged in successfully!';
  statusEl.className = 'status-message success';
}

/* ===== UPLOAD SECTION ===== */
function renderUploadSection() {
  const container = document.getElementById('upload-section-content');
  if (!container) return;

  const profile = getCurrentProfile();
  if (!profile) {
    container.innerHTML = `
      <div class="upload-auth-prompt card">
        <div class="upload-lock-icon">🔒</div>
        <h3>Sign In Required</h3>
        <p>You need to create an account or sign in to upload your music and videos.</p>
        <p>Head to your <button class="inline-link" onclick="switchSection('profile')">Profile</button> to register or login.</p>
        <div class="upload-benefits">
          <h4>Why create an account?</h4>
          <ul>
            <li>Upload songs in MP3, WAV, FLAC, AAC, OGG, and more</li>
            <li>Share music videos in MP4, WebM, AVI, MKV, and MOV</li>
            <li>Manage your uploads from a personal dashboard</li>
            <li>Connect with your audience through free downloads</li>
          </ul>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="upload-dashboard">
      <div class="upload-welcome card">
        <h3>Welcome, ${profile.name}!</h3>
        <p>Upload your songs and music videos to share with the world. Drag and drop files or click to browse.</p>
      </div>

      <div class="upload-area-container card">
        <h3>Upload Files</h3>
        <div class="upload-type-tabs">
          <button class="upload-type-tab active" data-type="audio" onclick="switchUploadType('audio')">Songs</button>
          <button class="upload-type-tab" data-type="video" onclick="switchUploadType('video')">Music Videos</button>
        </div>

        <div id="upload-dropzone" class="upload-dropzone" ondrop="handleDrop(event)" ondragover="handleDragOver(event)" ondragleave="handleDragLeave(event)">
          <div class="dropzone-content">
            <div class="dropzone-icon" id="dropzone-icon">🎵</div>
            <p class="dropzone-title">Drag &amp; drop your files here</p>
            <p class="dropzone-subtitle" id="dropzone-subtitle">or click to browse. Supports MP3, WAV, FLAC, AAC, OGG, M4A, WMA</p>
            <p class="dropzone-limit" id="dropzone-limit">Maximum file size: 50 MB</p>
            <input type="file" id="upload-file-input" multiple accept="audio/*" onchange="handleFileSelect(event)" />
            <button class="browse-btn" onclick="document.getElementById('upload-file-input').click()">Browse Files</button>
          </div>
        </div>

        <div id="upload-metadata" class="upload-metadata hidden">
          <h4>Track Details</h4>
          <div class="metadata-form">
            <label for="upload-title">Title</label>
            <input id="upload-title" type="text" placeholder="Give your upload a title" />
            <label for="upload-genre">Genre</label>
            <select id="upload-genre">
              <option value="">Select a genre</option>
              <option value="Hip-Hop">Hip-Hop</option>
              <option value="Pop">Pop</option>
              <option value="Amapiano">Amapiano</option>
              <option value="R&B">R&B</option>
              <option value="Phonk">Phonk</option>
              <option value="Lo-fi">Lo-fi</option>
              <option value="Electronic">Electronic</option>
              <option value="Other">Other</option>
            </select>
            <label for="upload-description">Description</label>
            <textarea id="upload-description" placeholder="Tell listeners about this track or video..." rows="3"></textarea>
          </div>
        </div>

        <div id="upload-progress-area" class="upload-progress-area hidden"></div>

        <div id="upload-actions" class="upload-actions hidden">
          <button id="upload-submit-btn" class="upload-submit-btn" onclick="processUpload()">Upload Now</button>
          <button class="upload-cancel-btn" onclick="cancelUpload()">Cancel</button>
        </div>

        <div id="upload-status-msg" class="status-message"></div>
      </div>

      <div class="upload-history card">
        <h3>Your Uploads</h3>
        <div id="user-uploads-list" class="user-uploads-list"></div>
      </div>
    </div>
  `;

  renderUserUploads();
}

let currentUploadType = 'audio';
let selectedFiles = [];

function switchUploadType(type) {
  currentUploadType = type;
  document.querySelectorAll('.upload-type-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.type === type);
  });

  const icon = document.getElementById('dropzone-icon');
  const subtitle = document.getElementById('dropzone-subtitle');
  const limit = document.getElementById('dropzone-limit');
  const fileInput = document.getElementById('upload-file-input');

  if (type === 'audio') {
    if (icon) icon.textContent = '🎵';
    if (subtitle) subtitle.textContent = 'or click to browse. Supports MP3, WAV, FLAC, AAC, OGG, M4A, WMA';
    if (limit) limit.textContent = 'Maximum file size: 50 MB';
    if (fileInput) fileInput.accept = 'audio/*';
  } else {
    if (icon) icon.textContent = '🎬';
    if (subtitle) subtitle.textContent = 'or click to browse. Supports MP4, WebM, AVI, MKV, MOV, FLV';
    if (limit) limit.textContent = 'Maximum file size: 200 MB';
    if (fileInput) fileInput.accept = 'video/*';
  }

  cancelUpload();
}

/* ===== DRAG AND DROP ===== */
function handleDragOver(event) {
  event.preventDefault();
  event.stopPropagation();
  const dropzone = document.getElementById('upload-dropzone');
  if (dropzone) dropzone.classList.add('dragover');
}

function handleDragLeave(event) {
  event.preventDefault();
  event.stopPropagation();
  const dropzone = document.getElementById('upload-dropzone');
  if (dropzone) dropzone.classList.remove('dragover');
}

function handleDrop(event) {
  event.preventDefault();
  event.stopPropagation();
  const dropzone = document.getElementById('upload-dropzone');
  if (dropzone) dropzone.classList.remove('dragover');

  const files = Array.from(event.dataTransfer.files);
  processSelectedFiles(files);
}

function handleFileSelect(event) {
  const files = Array.from(event.target.files);
  processSelectedFiles(files);
}

function processSelectedFiles(files) {
  const statusEl = document.getElementById('upload-status-msg');
  if (!files.length) return;

  selectedFiles = [];
  const errors = [];

  files.forEach(file => {
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    const isAudio = AUDIO_EXTENSIONS.includes(ext) || SUPPORTED_AUDIO_FORMATS.includes(file.type);
    const isVideo = VIDEO_EXTENSIONS.includes(ext) || SUPPORTED_VIDEO_FORMATS.includes(file.type);

    if (currentUploadType === 'audio') {
      if (!isAudio) {
        errors.push(`"${file.name}" is not a supported audio format.`);
        return;
      }
      if (file.size > MAX_AUDIO_SIZE) {
        errors.push(`"${file.name}" exceeds the 50 MB audio file size limit.`);
        return;
      }
    } else {
      if (!isVideo) {
        errors.push(`"${file.name}" is not a supported video format.`);
        return;
      }
      if (file.size > MAX_VIDEO_SIZE) {
        errors.push(`"${file.name}" exceeds the 200 MB video file size limit.`);
        return;
      }
    }

    selectedFiles.push(file);
  });

  if (errors.length) {
    statusEl.textContent = errors.join(' ');
    statusEl.className = 'status-message error';
  } else {
    statusEl.textContent = '';
    statusEl.className = 'status-message';
  }

  if (selectedFiles.length > 0) {
    showFilePreview();
    document.getElementById('upload-metadata').classList.remove('hidden');
    document.getElementById('upload-actions').classList.remove('hidden');

    const titleInput = document.getElementById('upload-title');
    if (titleInput && !titleInput.value) {
      titleInput.value = selectedFiles[0].name.replace(/\.[^.]+$/, '');
    }
  }
}

function showFilePreview() {
  const progressArea = document.getElementById('upload-progress-area');
  if (!progressArea) return;
  progressArea.classList.remove('hidden');
  progressArea.innerHTML = selectedFiles.map((file, i) => `
    <div class="file-preview-item">
      <span class="file-icon">${currentUploadType === 'audio' ? '🎵' : '🎬'}</span>
      <div class="file-info">
        <span class="file-name">${file.name}</span>
        <span class="file-size">${formatFileSize(file.size)}</span>
      </div>
      <button class="file-remove-btn" onclick="removeFile(${i})">✕</button>
    </div>
  `).join('');
}

function removeFile(index) {
  selectedFiles.splice(index, 1);
  if (selectedFiles.length === 0) {
    cancelUpload();
  } else {
    showFilePreview();
  }
}

function cancelUpload() {
  selectedFiles = [];
  const progressArea = document.getElementById('upload-progress-area');
  const metadata = document.getElementById('upload-metadata');
  const actions = document.getElementById('upload-actions');
  const statusEl = document.getElementById('upload-status-msg');
  const fileInput = document.getElementById('upload-file-input');

  if (progressArea) { progressArea.classList.add('hidden'); progressArea.innerHTML = ''; }
  if (metadata) metadata.classList.add('hidden');
  if (actions) actions.classList.add('hidden');
  if (statusEl) { statusEl.textContent = ''; statusEl.className = 'status-message'; }
  if (fileInput) fileInput.value = '';
}

/* ===== PROCESS UPLOAD ===== */
function processUpload() {
  const profile = getCurrentProfile();
  if (!profile) return;

  const statusEl = document.getElementById('upload-status-msg');
  const title = document.getElementById('upload-title').value.trim();
  const genre = document.getElementById('upload-genre').value;
  const description = document.getElementById('upload-description').value.trim();

  if (!title) {
    statusEl.textContent = 'Please provide a title for your upload.';
    statusEl.className = 'status-message error';
    return;
  }

  if (selectedFiles.length === 0) {
    statusEl.textContent = 'No files selected. Please choose files to upload.';
    statusEl.className = 'status-message error';
    return;
  }

  const submitBtn = document.getElementById('upload-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Uploading...';
  }

  const progressArea = document.getElementById('upload-progress-area');
  progressArea.innerHTML = selectedFiles.map(file => `
    <div class="file-upload-progress">
      <div class="file-info-row">
        <span>${currentUploadType === 'audio' ? '🎵' : '🎬'} ${file.name}</span>
        <span class="progress-percent">0%</span>
      </div>
      <div class="progress-bar-container">
        <div class="progress-bar" style="width: 0%"></div>
      </div>
    </div>
  `).join('');

  let completedFiles = 0;
  const totalFiles = selectedFiles.length;

  selectedFiles.forEach((file, index) => {
    simulateUploadProgress(index, () => {
      completedFiles++;
      const uploadRecord = {
        id: Date.now() + '-' + index,
        title: totalFiles > 1 ? `${title} (${index + 1})` : title,
        fileName: file.name,
        fileSize: file.size,
        type: currentUploadType,
        genre: genre,
        description: description,
        artist: `${profile.name} ${profile.surname}`,
        uploadedAt: new Date().toISOString()
      };

      userUploads.push(uploadRecord);
      localStorage.setItem('userUploads', JSON.stringify(userUploads));

      if (completedFiles === totalFiles) {
        statusEl.textContent = `Successfully uploaded ${totalFiles} file${totalFiles > 1 ? 's' : ''}! Your content is now available.`;
        statusEl.className = 'status-message success';
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Upload Now';
        }
        setTimeout(() => {
          cancelUpload();
          renderUserUploads();
        }, 2000);
      }
    });
  });
}

function simulateUploadProgress(index, onComplete) {
  const progressBars = document.querySelectorAll('.progress-bar');
  const percentLabels = document.querySelectorAll('.progress-percent');
  let progress = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 15 + 5;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      if (onComplete) onComplete();
    }
    if (progressBars[index]) progressBars[index].style.width = progress + '%';
    if (percentLabels[index]) percentLabels[index].textContent = Math.round(progress) + '%';
  }, 200);
}

/* ===== USER UPLOADS LIST ===== */
function renderUserUploads() {
  const container = document.getElementById('user-uploads-list');
  if (!container) return;

  const profile = getCurrentProfile();
  if (!profile) return;

  const myUploads = userUploads.filter(u => u.artist === `${profile.name} ${profile.surname}`);

  if (myUploads.length === 0) {
    container.innerHTML = '<p class="empty-state">No uploads yet. Start sharing your music with the world!</p>';
    return;
  }

  container.innerHTML = myUploads.map(upload => `
    <div class="upload-history-item">
      <span class="upload-type-icon">${upload.type === 'audio' ? '🎵' : '🎬'}</span>
      <div class="upload-history-info">
        <strong>${upload.title}</strong>
        <small>${upload.fileName} &bull; ${formatFileSize(upload.fileSize)} &bull; ${upload.genre || 'No genre'}</small>
        <small class="upload-date">${new Date(upload.uploadedAt).toLocaleDateString()}</small>
      </div>
      <button class="delete-upload-btn" onclick="deleteUpload('${upload.id}')">Delete</button>
    </div>
  `).join('');
}

function deleteUpload(id) {
  userUploads = userUploads.filter(u => u.id !== id);
  localStorage.setItem('userUploads', JSON.stringify(userUploads));
  renderUserUploads();
}

/* ===== UTILITIES ===== */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/* ===== SEARCH ===== */
function performSearch() {
  const query = document.getElementById('global-search').value.toLowerCase();
  const results = artists.filter((artist) =>
    artist.name.toLowerCase().includes(query) || artist.genre.toLowerCase().includes(query)
  );
  const container = document.getElementById('discover-list');
  if (!container) return;
  container.innerHTML = '';
  results.forEach((artist) => container.appendChild(createArtistCard(artist)));
  switchSection('discover');
}

function showNotification() {
  alert('You have new approval notifications and artist updates waiting in your email.');
}

/* ===== INITIALIZATION ===== */
window.addEventListener('DOMContentLoaded', () => {
  renderGenres();
  filterArtists();
  renderDiscover();
  renderArtistsList();
  renderAlbumList();
  renderTrending();
  renderNewReleases();
  renderFavorites();
  renderPlaylists();
  renderProfilePanel();
  renderUploadSection();
});
