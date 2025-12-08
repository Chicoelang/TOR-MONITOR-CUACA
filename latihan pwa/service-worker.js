const CACHE_NAME = 'static-cache-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json',
    '/icon-192.png', // Pastikan ikon ada
];

// 1. Install Event: Caching Assets
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
    );
});

// 2. Fetch Event: Serving from Cache or Network
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Cache hit - return response
                if (response) {
                    return response;
                }
                // Not in cache - fetch from network
                return fetch(event.request);
            })
    );
});

// 3. Activate Event: Cleanup old caches
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});// service-worker.js (MODIFIKASI BAGIAN FETCH EVENT)

// ... (Bagian Install dan Activate tetap sama) ...

// 2. Fetch Event: Cache-First, then Network
self.addEventListener('fetch', event => {
    // Hanya tangani permintaan GET (mengabaikan POST, dll.)
    if (event.request.method !== 'GET') return;

    event.respondWith(
        caches.match(event.request)
            .then(cachedResponse => {
                // Jika ditemukan di Cache, langsung kembalikan
                if (cachedResponse) {
                    console.log('[Service Worker] Memuat dari Cache:', event.request.url);
                    return cachedResponse;
                }

                // Jika tidak ditemukan di Cache, coba ambil dari Jaringan (Network)
                console.log('[Service Worker] Mengambil dari Jaringan:', event.request.url);
                return fetch(event.request)
                    .then(response => {
                        // Kloning respons karena stream respons hanya bisa dibaca sekali
                        const responseToCache = response.clone();

                        // Caching respons baru
                        caches.open(CACHE_NAME)
                            .then(cache => {
                                cache.put(event.request, responseToCache);
                            });

                        return response;
                    })
                    // Tangani kegagalan jaringan (jika offline dan tidak ada di cache)
                    .catch(error => {
                        console.error('[Service Worker] Gagal mengambil dan tidak ada di cache:', error);
                        // Di sini Anda bisa mengembalikan halaman fallback offline khusus (misal: 'offline.html')
                    });
            })
    );
});
// service-worker.js (TAMBAHAN UNTUK NOTIFIKASI)

// ... (Kode Install, Activate, dan Fetch yang sudah ada) ...

// 4. Push Event: Menerima notifikasi dari server
self.addEventListener('push', event => {
    const data = event.data.json() || { title: 'Notifikasi PWA', body: 'Pesan baru diterima!' };

    const title = data.title;
    const options = {
        body: data.body,
        icon: '/icon-192.png',
        badge: '/icon-192.png'
    };

    // Tampilkan notifikasi
    event.waitUntil(self.registration.showNotification(title, options));
});

// 5. Notification Click Event: Mengelola saat pengguna mengklik notifikasi
self.addEventListener('notificationclick', event => {
    event.notification.close();

    // Contoh: Membuka jendela baru saat notifikasi diklik
    event.waitUntil(
        clients.openWindow(event.notification.data ? event.notification.data.url : '/')
    );
});
// service-worker.js (TAMBAHAN UNTUK BACKGROUND SYNC)

// ... (Kode Install, Activate, Fetch, dan Push yang sudah ada) ...

// 6. Sync Event: Menangani permintaan sinkronisasi latar belakang
self.addEventListener('sync', event => {
    // Periksa tag yang didaftarkan di client (app.js)
    if (event.tag === 'sync-new-post') {
        console.log('[Service Worker] Menerima event sync: sync-new-post');
        
        // Panggil fungsi untuk mengirim data yang tersimpan
        event.waitUntil(sendStoredData());
    }
});

function sendStoredData() {
    // Fungsi ini harus mengambil data dari localStorage (atau IndexedDB)
    // *PERHATIAN: Service Worker tidak memiliki akses langsung ke localStorage.
    // Untuk tujuan latihan ini, kita akan simulasikan mengambil data, 
    // tetapi dalam produksi nyata, Anda harus menggunakan IndexedDB!*

    // --- SIMULASI PENGAMBILAN DATA (Gunakan IndexedDB untuk Produksi!) ---
    // Karena keterbatasan akses, kita tidak bisa langsung memanggil localStorage di sini.
    // Kita anggap kita berhasil mengambil data dari penyimpanan SW.

    // Bayangkan ini adalah data yang berhasil diambil dari penyimpanan SW/IndexedDB
    const dummyDataToSend = [{
        message: 'Data terkirim saat online!',
        timestamp: new Date().toISOString()
    }]; 

    if (dummyDataToSend.length > 0) {
        // Kirim data satu per satu atau dalam batch ke server API
        const sendPromises = dummyDataToSend.map(data => {
            return fetch('https://your-api-endpoint.com/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
            .then(response => {
                if (response.ok) {
                    console.log('Data berhasil dikirim:', data);
                    // Hapus data ini dari penyimpanan lokal setelah berhasil dikirim
                    // (Langkah pembersihan harus ditambahkan di sini)
                    return response;
                } else {
                    console.error('Gagal mengirim data ke server:', response.status);
                    // Melempar error agar Service Worker mencoba lagi nanti
                    throw new Error('Server error'); 
                }
            })
            .catch(error => {
                console.error('Kesalahan jaringan saat mengirim data:', error);
                // Penting: Service Worker akan secara otomatis mencoba lagi (retry) 
                // jika fungsi event.waitUntil() berakhir dengan Promise yang ditolak (rejected).
                throw error; 
            });
        });

        // Tunggu semua janji (promises) pengiriman selesai
        return Promise.all(sendPromises);
    } else {
        console.log('Tidak ada data yang perlu disinkronkan.');
        return Promise.resolve();
    }
}
