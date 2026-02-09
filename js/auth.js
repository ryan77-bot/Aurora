// Cek status login saat halaman dimuat
function checkAuth() {
    const user = localStorage.getItem('auroraUser');
    const currentPage = window.location.pathname.split("/").pop();

    // Jika user belum login tapi ada di index.html, tendang ke login.html
    if (!user && currentPage === 'index.html') {
        window.location.href = 'login.html';
    }

    // Jika user SUDAH login tapi ada di login.html, langsung masuk ke index.html
    if (user && currentPage === 'login.html') {
        window.location.href = 'index.html';
    }
    
    // Tampilkan nama user jika ada elemennya
    const displayUser = document.getElementById('displayUser');
    if(displayUser && user) {
        displayUser.innerText = "Hi, " + user;
    }
}

// Fungsi Login
function login(username) {
    if(username.trim() !== "") {
        localStorage.setItem('auroraUser', username);
        window.location.href = 'index.html';
    } else {
        alert("Silakan masukkan nama pengguna!");
    }
}

// Fungsi Logout
function logout() {
    localStorage.removeItem('auroraUser');
    window.location.href = 'login.html';
}

// Jalankan pengecekan saat file dimuat
checkAuth();