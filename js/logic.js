import { auth, db, addDoc, collection, onAuthStateChanged, getDocs, query, where } from './firebase-config.js';

// --- VARIABLES ---
let allSongs = []; // Array kosong, akan diisi dari Database
let audio = new Audio();
let isPlaying = false;
let currentSong = null;
let currentUser = null;

// --- ELEMENT SELECTORS ---
// Player UI
const miniPlayer = document.getElementById('miniPlayer');
const fullPlayer = document.getElementById('fullPlayer');
const miniPlayBtn = document.getElementById('miniPlayBtn');
const miniTitle = document.getElementById('miniTitle');
const miniArtist = document.getElementById('miniArtist');
const miniCover = document.getElementById('miniCover');
const closePlayerBtn = document.getElementById('closePlayerBtn');
const fpCover = document.getElementById('fpCover');
const fpTitle = document.getElementById('fpTitle');
const fpArtist = document.getElementById('fpArtist');
const fpPlayBtn = document.getElementById('fpPlayBtn');
const progressBar = document.getElementById('progressBar');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volumeSlider');
const fpAddToPlaylist = document.getElementById('fpAddToPlaylist');

// Page Specific Elements
const songListArea = document.getElementById('songListArea');
const searchResultsArea = document.getElementById('searchResultsArea');
const searchInput = document.getElementById('searchInput');

// --- 1. AUTH & INIT ---
onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        const greeting = document.getElementById('greeting');
        if(greeting) greeting.innerText = "Hi, " + (user.displayName || "User");
        
        // MULA: Ambil Lagu dari Database Firestore
        await fetchSongsFromDB();
    } else {
        if (!window.location.pathname.includes('login.html') && !window.location.pathname.includes('signup.html')) {
            window.location.href = "login.html";
        }
    }
});

// --- 2. FUNGSI DATABASE (FETCH SONGS) ---
async function fetchSongsFromDB() {
    try {
        if(songListArea) songListArea.innerHTML = '<p style="text-align:center; opacity:0.6;">Sedang memuatkan lagu...</p>';
        
        // Ambil data dari koleksi "songs"
        const querySnapshot = await getDocs(collection(db, "songs"));
        
        allSongs = []; // Reset array
        querySnapshot.forEach((doc) => {
            // Masukkan data lagu + ID dokumen ke array
            allSongs.push({ id: doc.id, ...doc.data() });
        });

        // Selepas data dapat, paparkan UI
        initUI();

    } catch (error) {
        console.error("Gagal ambil lagu:", error);
        if(songListArea) songListArea.innerHTML = '<p style="text-align:center; color:red;">Gagal memuatkan lagu. Periksa internet.</p>';
    }
}

// --- 3. UI RENDERING ---
function initUI() {
    // Jika di Home Page, render semua lagu
    if (songListArea) {
        songListArea.innerHTML = "";
        allSongs.forEach(song => renderSongCard(song, songListArea));
    }
}

function renderSongCard(song, container) {
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'song-card';
    div.innerHTML = `
        <img src="${song.cover}" loading="lazy">
        <div class="song-info">
            <h4>${song.title}</h4>
            <p>${song.artist}</p>
        </div>
        <i class="fas fa-play-circle" style="color:#00ffcc"></i>
    `;
    div.addEventListener('click', () => playMusic(song));
    container.appendChild(div);
}

// --- 4. LOGIKA SEARCH ---
if (searchInput && searchResultsArea) {
    searchInput.addEventListener('keyup', (e) => {
        const keyword = e.target.value.toLowerCase();
        searchResultsArea.innerHTML = "";
        
        const filtered = allSongs.filter(s => 
            s.title.toLowerCase().includes(keyword) || 
            s.artist.toLowerCase().includes(keyword)
        );

        const statusText = document.getElementById('searchStatus');
        
        if (keyword.length > 0) {
            if(statusText) statusText.style.display = "none";
            if(filtered.length === 0) {
                searchResultsArea.innerHTML = "<p style='text-align:center; opacity:0.5;'>Lagu tidak ditemui.</p>";
            } else {
                filtered.forEach(song => renderSongCard(song, searchResultsArea));
            }
        } else {
             if(statusText) statusText.style.display = "block";
        }
    });
}

// --- 5. LOGIKA PLAYER (Sempurna) ---
function playMusic(song) {
    currentSong = song;
    audio.src = song.src;
    audio.play();
    isPlaying = true;
    
    updatePlayerUI(song);
    
    // Animasi masuk Mini Player
    if(miniPlayer) miniPlayer.classList.add('active');
    updatePlayIcons();
}

function updatePlayerUI(song) {
    // Update Mini Player
    if(miniTitle) miniTitle.innerText = song.title;
    if(miniArtist) miniArtist.innerText = song.artist;
    if(miniCover) miniCover.src = song.cover;
    
    // Update Full Player
    if(fpTitle) fpTitle.innerText = song.title;
    if(fpArtist) fpArtist.innerText = song.artist;
    if(fpCover) fpCover.src = song.cover;
}

function togglePlay() {
    if(!currentSong) return;
    if (isPlaying) {
        audio.pause();
        isPlaying = false;
        if(miniCover) miniCover.classList.remove('spinning');
    } else {
        audio.play();
        isPlaying = true;
        if(miniCover) miniCover.classList.add('spinning');
    }
    updatePlayIcons();
}

function updatePlayIcons() {
    const icon = isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
    if(miniPlayBtn) miniPlayBtn.innerHTML = icon;
    if(fpPlayBtn) fpPlayBtn.innerHTML = icon;
}

// Event Listeners Player
if(miniPlayBtn) miniPlayBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
if(fpPlayBtn) fpPlayBtn.addEventListener('click', togglePlay);
if(miniPlayer) miniPlayer.addEventListener('click', () => fullPlayer.classList.add('open'));
if(closePlayerBtn) closePlayerBtn.addEventListener('click', () => fullPlayer.classList.remove('open'));

// Progress Bar & Volume
audio.addEventListener('timeupdate', () => {
    if (audio.duration && progressBar) {
        // Jangan update jika user sedang drag slider
        if(document.activeElement !== progressBar) {
            progressBar.value = (audio.currentTime / audio.duration) * 100;
        }
        if(currentTimeEl) currentTimeEl.innerText = formatTime(audio.currentTime);
        if(durationEl) durationEl.innerText = formatTime(audio.duration);
    }
});

// Seeking (Geser Lagu)
if(progressBar) {
    progressBar.addEventListener('input', () => {
        const time = (progressBar.value * audio.duration) / 100;
        if(currentTimeEl) currentTimeEl.innerText = formatTime(time);
    });
    progressBar.addEventListener('change', () => {
        audio.currentTime = (progressBar.value * audio.duration) / 100;
    });
}

if(volumeSlider) volumeSlider.addEventListener('input', (e) => audio.volume = e.target.value);

// Auto Next Song (Fitur Tambahan)
audio.addEventListener('ended', () => {
    // Cari index lagu sekarang
    const currentIndex = allSongs.findIndex(s => s.id === currentSong.id);
    if (currentIndex !== -1 && currentIndex < allSongs.length - 1) {
        playMusic(allSongs[currentIndex + 1]);
    } else {
        isPlaying = false;
        updatePlayIcons();
        if(miniCover) miniCover.classList.remove('spinning');
    }
});

// --- 6. ADD TO PLAYLIST (Cek Duplikat) ---
if(fpAddToPlaylist) {
    fpAddToPlaylist.addEventListener('click', async () => {
        if(!currentUser || !currentSong) return;
        
        fpAddToPlaylist.disabled = true; // Elak tekan banyak kali
        fpAddToPlaylist.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

        try {
            // Cek jika lagu sudah ada dalam playlist user
            const q = query(
                collection(db, "playlists"), 
                where("userId", "==", currentUser.uid),
                where("title", "==", currentSong.title)
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                alert("Lagu ini sudah ada dalam playlist anda!");
                fpAddToPlaylist.innerHTML = '<i class="fas fa-check"></i> Already Saved';
            } else {
                // Jika belum ada, baru simpan
                await addDoc(collection(db, "playlists"), {
                    userId: currentUser.uid,
                    title: currentSong.title,
                    artist: currentSong.artist,
                    cover: currentSong.cover,
                    src: currentSong.src,
                    addedAt: new Date()
                });
                fpAddToPlaylist.innerHTML = '<i class="fas fa-check"></i> Saved!';
            }
        } catch (e) {
            console.error("Error:", e);
            fpAddToPlaylist.innerHTML = 'Error';
        }

        setTimeout(() => {
            fpAddToPlaylist.disabled = false;
            fpAddToPlaylist.innerHTML = '<i class="far fa-heart"></i> Add to Playlist';
        }, 2000);
    });
}

function formatTime(time) {
    if(isNaN(time)) return "0:00";
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}