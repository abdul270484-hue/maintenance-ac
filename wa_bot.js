const qrcode = require('qrcode-terminal');
const { Client, LocalAuth } = require('whatsapp-web.js');
const cron = require('node-cron');
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query, where, deleteDoc, doc } = require('firebase/firestore');

// Firebase Configuration (Sama persis dengan app.js)
const firebaseConfig = {
    apiKey: "AIzaSyAfkQwr2eeOyyyEDH_ztDfoTKyYo9mu3_Q",
    authDomain: "layanan-cs-samsung.firebaseapp.com",
    projectId: "layanan-cs-samsung",
    storageBucket: "layanan-cs-samsung.firebasestorage.app",
    messagingSenderId: "343694971798",
    appId: "1:343694971798:web:b6894dc8886733a3df43b7"
};

// Initialize Firebase SDK
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log('Menyiapkan Bot WA Lokal...');

// Cek lokasi Chrome di Windows
const fs = require('fs');
let chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
if (!fs.existsSync(chromePath)) {
    chromePath = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
}

// Initialize WA Client
const client = new Client({
    authStrategy: new LocalAuth(), // Simpan sesi login lokal, tidak perlu scan QR tiap nyala
    puppeteer: {
        headless: true,
        executablePath: chromePath,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', (qr) => {
    console.log('==============================================');
    console.log('TOLONG SCAN QR CODE DI BAWAH INI PAKAI WHATSAPP ADMIN:');
    console.log('==============================================');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('==============================================');
    console.log('✅ BOT WHATSAPP AKTIF & SIAP BERAKSI!');
    console.log('Jadwal Blast: Setiap Hari Pukul 09:30 Pagi');
    console.log('Biarkan terminal (CMD) ini tetap terbuka ya bosku.');
    console.log('==============================================');
});

// Setup Cron Job - Setiap hari jam 09:30 pagi pada tanggal 10 sampai 15
cron.schedule('30 09 10-15 * *', async () => {
    console.log('⏰ Menjalankan tugas pengiriman WA otomatis jam 09:30...');
    await blastWA();
});

// Setup Cron Job - Setiap tanggal 5 jam 02:00 pagi (Pembersihan Data Lama > 3 Bulan)
cron.schedule('0 2 5 * *', async () => {
    console.log('🧹 Menjalankan tugas pembersihan data (Auto-Delete) usia > 3 bulan...');
    await cleanupOldReports();
});

async function cleanupOldReports() {
    try {
        const d = new Date();
        d.setMonth(d.getMonth() - 3); // Mundur 3 bulan dari bulan ini
        
        console.log(`Mencari data laporan sebelum tanggal: ${d.toISOString()}`);
        
        const snapshot = await getDocs(query(
            collection(db, 'ac_maintenance_reports'),
            where('timestamp', '<', d)
        ));
        
        if (snapshot.empty) {
            console.log('✅ Aman! Tidak ada data laporan yang kedaluwarsa (> 3 bulan).');
            return;
        }
        
        let deletedCount = 0;
        for (const document of snapshot.docs) {
            await deleteDoc(doc(db, 'ac_maintenance_reports', document.id));
            deletedCount++;
        }
        
        console.log(`🎉 Pembersihan selesai. Berhasil menghapus ${deletedCount} dokumen laporan lama.`);
    } catch (err) {
        console.error("Terjadi error saat menjalankan Auto-Cleanup:", err);
    }
}

// Fungsi manual blast WA buat ngetes
async function blastWA() {
    try {
        const d = new Date();
        const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
        const currentMonthStr = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
        const today = d.getDate();
        
        console.log(`Mencari data cabang yang belum lapor untuk bulan: ${currentMonthStr}`);
        
        // Ambil daftar cabang
        const branchesSnapshot = await getDocs(collection(db, 'ac_branches'));
        const branches = [];
        branchesSnapshot.forEach(doc => {
            branches.push(doc.data());
        });
        
        // Ambil daftar laporan bulan ini
        const reportsSnapshot = await getDocs(query(collection(db, 'ac_maintenance_reports'), where('month', '==', currentMonthStr)));
        const reports = {};
        reportsSnapshot.forEach(doc => {
            reports[doc.data().branchCode] = doc.data(); // Simpan full data untuk cek completeness
        });
        
        let sentCount = 0;
        
        for (const br of branches) {
            const report = reports[br.code];
            
            // Tentukan status
            let isComplete = true;
            if (!report) {
                isComplete = false;
            } else {
                for (let i = 1; i <= (report.acNormal || 0); i++) {
                    const photos = report.evidence[i];
                    if (!photos || !photos.indoor || !photos.outdoor || !photos.freon) {
                        isComplete = false;
                        break;
                    }
                }
            }
            
            const isRevisi = report && !isComplete;
            const isNunggu = !report;

            if (isNunggu || isRevisi) {
                // Cabang belum lapor atau masih revisi
                if (br.wa) {
                    // Format nomor WA dari '0812' atau '62812' menjadi standard wa.me: '62812...@c.us'
                    let number = br.wa.replace(/\D/g, ''); // Hapus karakter non-angka
                    if (number.startsWith('0')) {
                        number = '62' + number.substring(1);
                    }
                    if (!number.startsWith('62')) {
                        number = '62' + number;
                    }
                    
                    const chatId = number + "@c.us";
                    
                    let message = `Yth. Bapak/Ibu PIC Cabang ${br.code},\n\n`;
                    
                    if (isRevisi) {
                        message += `Kami menginformasikan bahwa ada foto Laporan Evidence Maintenance AC periode ${currentMonthStr} yang *DITOLAK* oleh Asmen.\n\n`;
                        message += `⚠️ MOHON SEGERA LAKUKAN REVISI ⚠️ Silakan login kembali ke web Monitoring AC untuk melihat slot foto mana yang kosong/ditolak, dan segera upload ulang foto yang benar. Melewati tanggal 15 akan dianggap TIDAK LAPOR / FINAL\n\n`;
                    } else {
                        message += `Kami dari Tim Admin Infra mengingatkan bahwa hingga saat ini sistem belum menerima Laporan Evidence Maintenance AC untuk periode ${currentMonthStr}.\n\n`;
                        message += `⚠️ MOHON SEGERA UPLOAD LAPORAN ANDA ⚠️ Mengingat saat ini sudah memasuki periode akhir pelaporan (tanggal 10-15), mohon segera upload laporan Anda di web Monitoring AC sekarang juga. Melewati tanggal 15 akan dianggap TIDAK LAPOR / FINAL\n\n`;
                    }
                    
                    message += `Terima kasih atas kerjasamanya.`;
                    
                    try {
                        await client.sendMessage(chatId, message);
                        console.log(`✅ Pesan WA terkirim ke cabang ${br.code} (${br.wa})`);
                        sentCount++;
                        // Delay sedikit agar tidak di-flag spam oleh WA (delay 5 detik)
                        await new Promise(resolve => setTimeout(resolve, 5000));
                    } catch (err) {
                        console.error(`❌ Gagal mengirim WA ke ${br.code} (${br.wa}):`, err.message);
                    }
                } else {
                    console.log(`Lewati cabang ${br.code}: Tidak ada nomor WA tersimpan.`);
                }
            }
        }
        
        console.log(`🎉 Tugas selesai. Total pesan WA dikirim: ${sentCount}`);
        
    } catch (err) {
        console.error("Terjadi error saat menjalankan Blast WA:", err);
    }
}

client.initialize();
