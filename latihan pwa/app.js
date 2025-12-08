// Cek apakah browser mendukung Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => {
                console.log('Service Worker terdaftar:', registration.scope);
            })
            .catch(err => {
                console.error('Pendaftaran Service Worker gagal:', err);
            });
    });
}

// Tambahan: Contoh Deteksi Offline Sederhana
const statusElement = document.getElementById('status');

function updateStatus() {
    if (navigator.onLine) {
        statusElement.textContent = 'Status Koneksi: Online';
        statusElement.style.color = 'green';
    } else {
        statusElement.textContent = 'Status Koneksi: Offline';
        statusElement.style.color = 'red';
    }
}

window.addEventListener('online', updateStatus);
window.addEventListener('offline', updateStatus);

// Panggil pertama kali untuk menentukan status awal
updateStatus();
// app.js (TAMBAHAN UNTUK NOTIFIKASI)

const installButton = document.getElementById('installButton'); // Tombol yang sudah ada di index.html

// ... (Kode PWA Registration dan Status Online/Offline yang sudah ada) ...

installButton.addEventListener('click', () => {
    requestNotificationPermission();
});

function requestNotificationPermission() {
    if ('Notification' in window) {
        Notification.requestPermission(permission => {
            if (permission === 'granted') {
                console.log('Izin Notifikasi Diberikan.');
                subscribeUserToPush();
            } else {
                console.warn('Izin Notifikasi Ditolak.');
            }
        });
    }
}

function subscribeUserToPush() {
    // Dapatkan Pendaftaran Service Worker
    navigator.serviceWorker.ready.then(registration => {
        // Opsi untuk PushManager (kosongkan untuk saat ini)
        const options = {
            userVisibleOnly: true,
            applicationServerKey: 'YOUR_PUBLIC_KEY_HERE' // Nanti diganti dengan key VAPID
        };

        return registration.pushManager.subscribe(options);
    })
    .then(subscription => {
        console.log('Langganan Berhasil:', subscription);
        // KIRIM OBJEK SUBSCRIPTION INI KE SERVER ANDA
        // (Dalam proyek latihan, Anda cukup melihat objek ini di konsol)
    })
    .catch(err => {
        console.error('Gagal Melakukan Langganan Push:', err);
    });
}

// Catatan: Untuk menguji notifikasi push yang sebenarnya, Anda memerlukan server backend dan kunci VAPID.
// app.js (TAMBAHAN UNTUK BACKGROUND SYNC)

// Anggap ini adalah fungsi yang dipanggil saat pengguna klik 'Submit'
function registerBackgroundSync(data) {
    // 1. Simpan Data Secara Lokal
    let offlineData = JSON.parse(localStorage.getItem('syncData') || '[]');
    offlineData.push(data);
    localStorage.setItem('syncData', JSON.stringify(offlineData));
    console.log('Data disimpan secara lokal untuk sinkronisasi:', data);

    // 2. Daftarkan Service Worker untuk Sync
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
        navigator.serviceWorker.ready
            .then(registration => {
                // Beri tag unik pada permintaan sync ini
                return registration.sync.register('sync-new-post');
            })
            .then(() => {
                console.log('Permintaan Sinkronisasi Latar Belakang berhasil didaftarkan.');
                alert('Pesan Anda disimpan. Akan dikirim saat online!');
            })
            .catch(err => {
                console.error('Gagal mendaftarkan Sinkronisasi Latar Belakang:', err);
                alert('Gagal menyimpan data.');
            });
    } else {
        // Fallback jika API tidak didukung
        alert('Browser Anda tidak mendukung Background Sync. Silakan coba lagi saat online.');
    }
}

// Contoh Penggunaan: Panggil fungsi ini dengan data dummy
// registerBackgroundSync({ message: 'Halo dari offline!', timestamp: new Date().toISOString() });
