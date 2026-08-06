// ======== KONFIGURASI FIREBASE ========
const firebaseConfig = {
    apiKey: "AIzaSyAfkQwr2eeOyyyEDH_ztDfoTKyYo9mu3_Q",
    authDomain: "layanan-cs-samsung.firebaseapp.com",
    projectId: "layanan-cs-samsung",
    storageBucket: "layanan-cs-samsung.firebasestorage.app",
    messagingSenderId: "343694971798",
    appId: "1:343694971798:web:b6894dc8886733a3df43b7"
};

// Inisialisasi Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const storage = firebase.storage();

// ======== DATA CABANG (DARI FIRESTORE) ========
let branchData = [];

const initialMockBranches = [
    { code: "002-PNK", asmen: "Riris Siagian", alatCuci: true, totalAc: 5, email: "riris@samsung.com", wa: "628111" },
    { code: "003-BJM", asmen: "Riris Siagian", alatCuci: true, totalAc: 4, email: "riris@samsung.com", wa: "628111" },
    { code: "007-LPG", asmen: "Sadarwani", alatCuci: false, totalAc: 3, email: "sadarwani@samsung.com", wa: "628222" },
    { code: "008-BTM", asmen: "Sadarwani", alatCuci: true, totalAc: 6, email: "sadarwani@samsung.com", wa: "628222" },
    { code: "026-DPS", asmen: "Abdul Khoir", alatCuci: true, totalAc: 14, email: "abdul@samsung.com", wa: "628333" },
    { code: "014-PMK", asmen: "Erik Prastyawan", alatCuci: false, totalAc: 2, email: "erik.p@samsung.com", wa: "628444" },
    { code: "040-TNT", asmen: "Ivan Budianto", alatCuci: false, totalAc: 3, email: "ivan@samsung.com", wa: "628555" },
    { code: "009-PPG", asmen: "Susan", alatCuci: true, totalAc: 8, email: "susan@samsung.com", wa: "628666" }
];

async function fetchBranches() {
    try {
        const snapshot = await db.collection('ac_branches').get();
        if (snapshot.empty) {
            console.log("Migrasi awal data cabang ke Firestore...");
            const batch = db.batch();
            initialMockBranches.forEach(br => {
                const docRef = db.collection('ac_branches').doc(br.code);
                batch.set(docRef, br);
            });
            await batch.commit();
            branchData = [...initialMockBranches];
        } else {
            branchData = [];
            snapshot.forEach(doc => {
                branchData.push(doc.data());
            });
        }
        branchData.sort((a,b) => a.code.localeCompare(b.code));
    } catch(err) {
        showToast('Gagal memuat data cabang', 'error');
        console.error(err);
    }
}

// State Aplikasi
let currentUserRole = null; // 'admin' atau 'branch'
let selectedBranch = null;
let evidenceData = {}; // Menyimpan URL gambar yang sudah diupload per unit AC

// ======== DOM ELEMENTS ========
const views = {
    login: document.getElementById('login-view'),
    branch: document.getElementById('branch-view'),
    admin: document.getElementById('admin-view')
};

// Date Formatter
const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const currentDate = new Date();
const currentMonthStr = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
document.getElementById('report-month').value = currentMonthStr;
document.getElementById('admin-month').textContent = currentMonthStr;

// ======== FUNGSI UTILITY ========
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i> <span>${message}</span>`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

function switchView(viewName) {
    Object.values(views).forEach(v => v.classList.add('hidden'));
    views[viewName].classList.remove('hidden');
}

// ======== LOGIC LOGIN ========
let selectedRole = null;

document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        selectedRole = btn.dataset.role;
        const pinContainer = document.getElementById('pin-container');
        const pinInput = document.getElementById('pin-input');
        
        pinContainer.classList.remove('hidden');
        pinInput.value = '';
        pinInput.focus();
        
        if (selectedRole === 'admin') {
            pinInput.placeholder = "Masukkan PIN Admin / Asmen";
        } else {
            pinInput.placeholder = "Masukkan PIN Cabang";
        }
    });
});

document.getElementById('btn-submit-pin').addEventListener('click', () => {
    const pin = document.getElementById('pin-input').value;
    
    if (!selectedRole) return showToast('Pilih peran terlebih dahulu', 'error');
    
    if (selectedRole === 'admin') {
        // PIN GLOBAL ADMIN
        if (pin === 'infra123') { 
            loginAs('admin');
        } else {
            showToast('PIN Admin Salah!', 'error');
        }
    } else if (selectedRole === 'branch') {
        // PIN GLOBAL CABANG
        if (pin === 'unicom123') { 
            loginAs('branch');
        } else {
            showToast('PIN Cabang Salah!', 'error');
        }
    }
});

document.getElementById('pin-input').addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('btn-submit-pin').click();
    }
});

document.getElementById('btn-logout').addEventListener('click', () => {
    currentUserRole = null;
    document.getElementById('user-role-badge').classList.add('hidden');
    document.getElementById('btn-logout').classList.add('hidden');
    switchView('login');
});

async function loginAs(role) {
    currentUserRole = role;
    const badge = document.getElementById('user-role-badge');
    badge.classList.remove('hidden');
    document.getElementById('btn-logout').classList.remove('hidden');
    
    // Fetch branches from DB before showing anything
    const btnText = document.querySelector('.role-btn.active').innerHTML;
    document.querySelector('.role-btn.active').innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memuat Data...';
    await fetchBranches();
    document.querySelector('.role-btn.active').innerHTML = btnText;
    
    if (role === 'admin') {
        badge.textContent = 'Mode: Admin Infra';
        badge.className = 'badge badge-admin';
        switchView('admin');
        initAdminDashboard();
    } else {
        badge.textContent = 'Mode: Cabang ASC';
        badge.className = 'badge badge-branch';
        switchView('branch');
        initBranchPortal();
    }
}

let existingReportData = null;

async function loadExistingReport(code) {
    existingReportData = null;
    const docRef = db.collection('ac_maintenance_reports').doc(`${code}_${currentMonthStr}`);
    try {
        const docSnap = await docRef.get();
        if (docSnap.exists) {
            existingReportData = docSnap.data();
        }
    } catch (e) {
        console.error("Error checking draft", e);
    }
}

// ======== LOGIC PORTAL CABANG ========
function initBranchPortal() {
    const select = document.getElementById('branch-select');
    select.innerHTML = '<option value="" disabled selected>-- Pilih Cabang --</option>';
    
    branchData.forEach(br => {
        const opt = document.createElement('option');
        opt.value = br.code;
        opt.textContent = br.code;
        select.appendChild(opt);
    });

    select.addEventListener('change', async (e) => {
        selectedBranch = branchData.find(b => b.code === e.target.value);
        if (selectedBranch) {
            document.getElementById('branch-info').innerHTML = '<div style="padding:10px; color:#666;"><i class="fa-solid fa-spinner fa-spin"></i> Memeriksa data...</div>';
            document.getElementById('branch-info').classList.remove('hidden');
            document.getElementById('ac-condition-form').classList.add('hidden');
            document.getElementById('ac-cards-container').classList.add('hidden');
            
            await loadExistingReport(selectedBranch.code);
            renderBranchForm();
        }
    });
}

function renderBranchForm() {
    const infoBox = document.getElementById('branch-info');
    infoBox.classList.remove('hidden');
    infoBox.innerHTML = `
        <div class="info-item"><span class="info-label">Asmen</span><span class="info-val">${selectedBranch.asmen}</span></div>
        <div class="info-item"><span class="info-label">Total AC</span><span class="info-val">${selectedBranch.totalAc} Unit</span></div>
        <div class="info-item"><span class="info-label">Alat Cuci</span><span class="info-val">${selectedBranch.alatCuci ? 'Tersedia' : 'Tidak Ada'}</span></div>
        <div class="info-item"><span class="info-label">Siklus Cuci</span><span class="info-val">${selectedBranch.alatCuci ? '1 Bulan' : '4 Bulan'}</span></div>
    `;

    document.getElementById('ac-cards-container').classList.add('hidden');
    document.getElementById('btn-submit-evidence').classList.add('hidden');
    
    // Tampilkan form kondisi
    const conditionForm = document.getElementById('ac-condition-form');
    conditionForm.classList.remove('hidden');
    
    if (existingReportData) {
        document.getElementById('input-ac-normal').value = existingReportData.acNormal || 0;
        document.getElementById('input-ac-rusak').value = existingReportData.acRusak || 0;
        document.getElementById('input-ac-remark').value = existingReportData.remark || '';
        showToast('Mode Revisi: Lanjutkan upload foto yang kosong', 'warning');
        // Auto generate cards if there are normal ACs
        if (existingReportData.acNormal > 0) {
            generateAcCards(existingReportData.acNormal);
        }
    } else {
        document.getElementById('input-ac-normal').value = '';
        document.getElementById('input-ac-rusak').value = '';
        document.getElementById('input-ac-remark').value = '';
    }
}

// Logic Input Kondisi AC
document.getElementById('input-ac-normal').addEventListener('input', (e) => {
    if (!selectedBranch) return;
    let normal = parseInt(e.target.value) || 0;
    if (normal > selectedBranch.totalAc) {
        normal = selectedBranch.totalAc;
        e.target.value = normal;
    }
    const rusak = selectedBranch.totalAc - normal;
    document.getElementById('input-ac-rusak').value = rusak;
});

document.getElementById('btn-generate-cards').addEventListener('click', () => {
    if (!selectedBranch) return;
    const normal = document.getElementById('input-ac-normal').value;
    const rusak = parseInt(document.getElementById('input-ac-rusak').value) || 0;
    const remark = document.getElementById('input-ac-remark').value.trim();
    
    if (normal === '') return showToast('Masukkan Total AC Normal', 'error');
    if (rusak > 0 && remark === '') return showToast('Harap isi keterangan AC yang rusak', 'error');
    
    generateAcCards(parseInt(normal));
});

function generateAcCards(totalNormal) {
    const container = document.getElementById('ac-cards-container');
    container.innerHTML = '';
    evidenceData = {}; // Reset data
    
    if (totalNormal === 0) {
        container.innerHTML = '<div style="padding:20px; text-align:center; color:#666;">Semua AC dilaporkan rusak. Anda bisa langsung Submit.</div>';
        container.classList.remove('hidden');
        document.getElementById('btn-submit-evidence').classList.remove('hidden');
        return;
    }
    
    container.classList.remove('hidden');
    
    for (let i = 1; i <= totalNormal; i++) {
        evidenceData[i] = { indoor: null, outdoor: null, freon: null };
        const card = document.createElement('div');
        card.className = 'ac-card';
        
        let html = `
            <div class="ac-card-header">
                <span class="ac-title">AC Unit ${i}</span>
                <span class="ac-status" id="status-ac-${i}"></span>
            </div>
            <div class="ac-card-body">
        `;
        
        ['indoor', 'outdoor', 'freon'].forEach(type => {
            let existingPhoto = existingReportData?.evidence?.[i]?.[type];
            
            if (existingPhoto) {
                evidenceData[i][type] = existingPhoto; // Pre-fill with locked photo
                html += `
                    <div class="upload-group">
                        <span class="upload-label" style="text-transform: capitalize;">${type}</span>
                        <div style="width: 50px; height: 50px; border-radius: 6px; overflow: hidden; border: 1px solid var(--success); position: relative;">
                            <img src="${existingPhoto}" style="width:100%; height:100%; object-fit:cover;">
                            <div style="position:absolute; bottom:0; width:100%; background:var(--success); color:#fff; font-size:8px; text-align:center; font-weight:bold;">LENGKAP</div>
                        </div>
                    </div>
                `;
            } else {
                html += `
                    <div class="upload-group">
                        <span class="upload-label" style="text-transform: capitalize;">${type}</span>
                        <label class="upload-btn" id="lbl-${i}-${type}">
                            <input type="file" accept="image/*" class="hidden" onchange="handleUpload(this, ${i}, '${type}')">
                            <i class="fa-solid fa-camera"></i>
                        </label>
                    </div>
                `;
            }
        });
        
        html += `</div>`;
        card.innerHTML = html;
        container.appendChild(card);
        checkCardStatus(i); // Initial check if pre-filled
    }
    
    document.getElementById('btn-submit-evidence').classList.remove('hidden');
}

// Handle File Selection (Hanya preview lokal, upload saat submit)
window.handleUpload = function(input, acNum, type) {
    const file = input.files[0];
    if (!file) return;

    // Display local preview
    const label = document.getElementById(`lbl-${acNum}-${type}`);
    if (!label) return;
    
    // Check if img exists, if not create
    let img = label.querySelector('img');
    if (!img) {
        img = document.createElement('img');
        label.appendChild(img);
    }
    img.src = URL.createObjectURL(file);
    img.classList.remove('hidden');
    
    // Remove camera icon
    const icon = label.querySelector('i');
    if (icon) icon.style.display = 'none';

    // Store file in evidenceData
    evidenceData[acNum][type] = file;

    checkCardStatus(acNum);
};

window.checkCardStatus = function(acNum) {
    const data = evidenceData[acNum];
    if (data.indoor && data.outdoor && data.freon) {
        document.getElementById(`status-ac-${acNum}`).classList.add('completed');
    } else {
        document.getElementById(`status-ac-${acNum}`).classList.remove('completed');
    }
};

// Submit Data ke Firestore
document.getElementById('btn-submit-evidence').addEventListener('click', async () => {
    if (!selectedBranch) return;
    
    const acNormal = parseInt(document.getElementById('input-ac-normal').value) || 0;
    const acRusak = parseInt(document.getElementById('input-ac-rusak').value) || 0;
    const acRemark = document.getElementById('input-ac-remark').value.trim();
    
    // Validasi apakah minimal ada 1 foto (jika ada AC normal)
    if (acNormal > 0) {
        let hasAnyPhoto = false;
        for (const ac in evidenceData) {
            if (evidenceData[ac].indoor || evidenceData[ac].outdoor || evidenceData[ac].freon) {
                hasAnyPhoto = true; break;
            }
        }
        if (!hasAnyPhoto) {
            return showToast('Belum ada foto yang dipilih. Silakan isi form.', 'error');
        }
    }
    
    const btn = document.getElementById('btn-submit-evidence');
    const oriText = btn.innerHTML;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Mengunggah Foto & Menyimpan...`;
    btn.disabled = true;
    
    try {
        // 1. Upload semua foto ke Firebase Storage terlebih dahulu
        const uploadedUrls = {};
        const timestamp = new Date().getTime();
        
        let totalFiles = 0;
        let processedFiles = 0;
        
        // Hitung total file
        for (const ac in evidenceData) {
            for (const type of ['indoor', 'outdoor', 'freon']) {
                if (evidenceData[ac][type] instanceof File) totalFiles++;
            }
        }
        
        // Objek untuk menyimpan base64 string
        const base64Images = {};
        
        for (const ac in evidenceData) {
            base64Images[ac] = { indoor: null, outdoor: null, freon: null };
            for (const type of ['indoor', 'outdoor', 'freon']) {
                const file = evidenceData[ac][type];
                if (file instanceof File) {
                    processedFiles++;
                    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Memproses AC ${ac} ${type} (${processedFiles}/${totalFiles})...`;
                    
                    try {
                        // Kompresi ekstrim ke Base64 (mengabaikan Firebase Storage)
                        const base64Str = await compressToBase64(file);
                        base64Images[ac][type] = base64Str;
                    } catch (err) {
                        throw new Error(`Gagal memproses AC ${ac} ${type}: ${err.message}`);
                    }
                } else if (typeof file === 'string') {
                    base64Images[ac][type] = file; // Jika sudah Base64
                }
            }
        }
        
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan Data ke Server...`;
        
        // 2. Simpan URL/Base64 ke Firestore langsung
        const docData = {
            branchCode: selectedBranch.code,
            asmen: selectedBranch.asmen,
            month: currentMonthStr,
            totalAc: selectedBranch.totalAc,
            acNormal: acNormal,
            acRusak: acRusak,
            acRemark: acRemark,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            evidence: base64Images
        };
        
        await db.collection('ac_maintenance_reports').doc(`${selectedBranch.code}_${currentMonthStr}`).set(docData);
        showToast('Evidence berhasil di-submit!', 'success');
        setTimeout(() => location.reload(), 2000);
        
    } catch (err) {
        showToast(`Gagal: ${err.message}`, 'error');
        console.error(err);
        btn.innerHTML = oriText;
        btn.disabled = false;
    }
});

// ======== LOGIC ADMIN DASHBOARD ========
// Utility Kompresi Gambar ke Base64 langsung
function compressToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = event => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 600; // Ukuran kecil agar Base64 muat di Firestore (max 1MB per doc)
                const MAX_HEIGHT = 600;
                let width = img.width;
                let height = img.height;
                
                if (width > height) {
                    if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
                } else {
                    if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
                }
                
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                // Kualitas 0.5 akan menghasilkan ukuran string Base64 yang sangat kecil (~30-50KB)
                const base64 = canvas.toDataURL('image/jpeg', 0.5);
                resolve(base64);
            };
            img.onerror = error => reject(error);
        };
        reader.onerror = error => reject(error);
    });
}

async function initAdminDashboard() {
    try {
        const snapshot = await db.collection('ac_maintenance_reports')
            .where('month', '==', currentMonthStr)
            .get();
            
        const reports = {};
        snapshot.forEach(doc => {
            reports[doc.data().branchCode] = doc.data();
        });
        
        let stats = { total: branchData.length, done: 0, revisi: 0, wait: 0, late: 0 };
        let asmenStats = {};
        const today = new Date().getDate();
        
        // Helper to determine status
        const getReportStatus = (report) => {
            if (!report) return (today <= 15) ? 'wait' : 'late';
            
            // Check if any required photo is null (rejected/missing)
            let isComplete = true;
            for (let i = 1; i <= (report.acNormal || 0); i++) {
                const photos = report.evidence[i];
                if (!photos || !photos.indoor || !photos.outdoor || !photos.freon) {
                    isComplete = false;
                    break;
                }
            }
            return isComplete ? 'done' : 'revisi';
        };
        
        // Cukup kalkulasi stat (Tabel digenerate di bawah)
        branchData.forEach((br) => {
            if (!asmenStats[br.asmen]) asmenStats[br.asmen] = { total: 0, done: 0, doneBranches: [] };
            asmenStats[br.asmen].total++;
            
            const rep = reports[br.code];
            const status = getReportStatus(rep);
            
            if (status === 'done') {
                stats.done++;
                asmenStats[br.asmen].done++;
                asmenStats[br.asmen].doneBranches.push(br.code);
            } else if (status === 'revisi') {
                stats.revisi++;
            } else if (status === 'wait') {
                stats.wait++;
            } else {
                stats.late++;
            }
        });
        
        // Render Tables Per Asmen
        const tablesContainer = document.getElementById('admin-tables-container');
        tablesContainer.innerHTML = '';
        
        const branchesByAsmenData = {};
        branchData.forEach(br => {
            if (!branchesByAsmenData[br.asmen]) branchesByAsmenData[br.asmen] = [];
            branchesByAsmenData[br.asmen].push(br);
        });
        
        for (const [asmen, branches] of Object.entries(branchesByAsmenData)) {
            let rowsHtml = '';
            
            branches.forEach(br => {
                const rep = reports[br.code];
                const status = getReportStatus(rep);
                
                let pctHtml = '<span style="color:#aaa; font-size:11px;">0%</span>';
                if (rep) {
                    let totalRequired = (rep.acNormal || 0) * 3;
                    if (totalRequired === 0) {
                        pctHtml = '<span style="color:#34a853; font-weight:600; font-size:12px;">100%</span>';
                    } else {
                        let completedPhotos = 0;
                        for (let i = 1; i <= rep.acNormal; i++) {
                            const photos = rep.evidence[i];
                            if (photos) {
                                if (photos.indoor) completedPhotos++;
                                if (photos.outdoor) completedPhotos++;
                                if (photos.freon) completedPhotos++;
                            }
                        }
                        let pct = Math.round((completedPhotos / totalRequired) * 100);
                        let pctColor = '#ea4335';
                        if (pct === 100) pctColor = '#34a853';
                        else if (pct >= 50) pctColor = '#b06000';
                        
                        pctHtml = `<span style="color:${pctColor}; font-weight:600; font-size:12px;">${pct}%</span>`;
                    }
                }
                
                let statusHtml = '';
                if (status === 'done') statusHtml = '<span class="status-badge status-done"><i class="fa-solid fa-check"></i> Selesai</span>';
                else if (status === 'revisi') statusHtml = '<span class="status-badge status-revisi"><i class="fa-solid fa-pen-to-square"></i> Revisi</span>';
                else if (status === 'wait') statusHtml = '<span class="status-badge status-wait"><i class="fa-solid fa-clock"></i> Nunggu</span>';
                else statusHtml = '<span class="status-badge status-late"><i class="fa-solid fa-triangle-exclamation"></i> Telat</span>';
                                  
                let kondisiText = '-';
                if (status === 'done' || status === 'revisi') {
                    const rep = reports[br.code];
                    kondisiText = `<span style="color:#34a853; font-weight:600;">${rep.acNormal || 0}N</span>`;
                    if (rep.acRusak > 0) {
                        kondisiText += ` / <span style="color:#ea4335; font-weight:600;">${rep.acRusak}R</span>`;
                    }
                }
                
                let isButtonDisabled = true;
                if ((status === 'done' || status === 'revisi') && rep && rep.acNormal > 0) {
                    isButtonDisabled = false;
                }
                
                rowsHtml += `
                    <tr>
                        <td>${statusHtml}</td>
                        <td style="font-weight: 500;">${br.code}</td>
                        <td style="text-align:center;">${pctHtml}</td>
                        <td>${kondisiText}</td>
                        <td style="text-align:right;">
                            <button class="btn btn-sm btn-outline" style="padding: 4px 8px;" ${isButtonDisabled ? 'disabled' : ''} onclick="viewEvidence('${br.code}')"><i class="fa-solid fa-eye"></i></button>
                        </td>
                    </tr>
                `;
            });
            
            tablesContainer.innerHTML += `
                <div style="background: #fff; border: 1px solid var(--border-color); border-radius: 8px; overflow: hidden; display: flex; flex-direction: column;">
                    <div style="background: #f8f9fa; padding: 12px 15px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                        <h4 style="margin: 0; font-size: 13px; color: var(--text-main);"><i class="fa-solid fa-user-tie" style="color:var(--primary); margin-right:5px;"></i> ${asmen}</h4>
                        <div style="font-size: 11px; font-weight: bold; color: var(--text-muted); background: #e0e0e0; padding: 2px 6px; border-radius: 4px;">${branches.length} Cabang</div>
                    </div>
                    <div style="max-height: 350px; overflow-y: auto;">
                        <table class="glass-table" style="margin: 0; border-top: none;">
                            <thead>
                                <tr>
                                    <th>Status</th>
                                    <th>Cabang</th>
                                    <th style="text-align:center;">Progres</th>
                                    <th>Kondisi</th>
                                    <th style="text-align:right;">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }
        
        // Update dashboard stat numbers
        document.getElementById('stat-total').textContent = stats.total;
        document.getElementById('stat-done').textContent = stats.done;
        document.getElementById('stat-revisi').textContent = stats.revisi;
        document.getElementById('stat-wait').textContent = stats.wait;
        document.getElementById('stat-late').textContent = stats.late;
        
        // Update Asmen Stats (Chart.js)
        const asmenNames = [];
        const asmenPercentages = [];
        const asmenColors = [];
        const asmenDoneList = [];
        
        for (const [asmen, data] of Object.entries(asmenStats)) {
            const pct = Math.round((data.done / data.total) * 100);
            asmenNames.push(`${asmen} (${data.done}/${data.total})`);
            asmenPercentages.push(pct);
            asmenDoneList.push(data.doneBranches);
            
            let color = pct === 100 ? '#34a853' : (pct >= 50 ? '#fbbc04' : '#ea4335');
            asmenColors.push(color);
        }
        
        if (window.asmenChartInstance) {
            window.asmenChartInstance.destroy();
        }
        
        const ctx = document.getElementById('asmen-chart').getContext('2d');
        window.asmenChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: asmenNames,
                datasets: [{
                    label: 'Progress Laporan (%)',
                    data: asmenPercentages,
                    backgroundColor: asmenColors,
                    borderWidth: 0,
                    borderRadius: 4,
                    doneBranches: asmenDoneList
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: { display: true, text: 'Persentase Penyelesaian (%)', font: { size: 12 } }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const branches = context.dataset.doneBranches[context.dataIndex];
                                let lines = [`Progress: ${context.raw}%`];
                                if (branches && branches.length > 0) {
                                    lines.push('Sudah Lapor:');
                                    branches.forEach(b => lines.push(`  - ${b}`));
                                } else {
                                    lines.push('Belum ada yang lapor');
                                }
                                return lines;
                            }
                        }
                    }
                }
            }
        });
        
        // Store globally for viewer & automations
        window.currentReports = reports;
        window.currentLateBranches = branchData.filter(br => !reports[br.code] && today > 10);
        window.currentWaitBranches = branchData.filter(br => !reports[br.code] && today <= 10);
        
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="7" style="color:red;text-align:center;">Error: ${err.message}</td></tr>`;
    }
}

// Blast Email button removed - fully automated

function viewEvidence(branchCode) {
    const report = window.currentReports[branchCode];
    if (!report) return;
    
    const modal = document.getElementById('photo-modal');
    const modalBody = document.getElementById('modal-body');
    const title = document.getElementById('modal-title');
    
    title.textContent = `Evidence: ${branchCode} - ${report.month}`;
    modalBody.innerHTML = '';
    
    for (const [acNum, photos] of Object.entries(report.evidence)) {
        modalBody.innerHTML += `
            <div style="margin-bottom: 20px;">
                <h4 style="margin-bottom: 10px; color: var(--text-main); border-bottom: 1px solid var(--border-color); padding-bottom: 5px;">AC Unit ${acNum}</h4>
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px;">
                    <div><p style="font-size: 12px; margin-bottom:5px; text-transform: capitalize;">Indoor</p>
                        ${photos.indoor ? `<img src="${photos.indoor}" style="width:100%; height:150px; object-fit:cover; border-radius:4px; border:1px solid #ccc;">
                        <button class="btn btn-sm" style="width: 100%; margin-top: 5px; font-size: 11px; padding: 4px; background: #fce8e6; color: #c5221f; border: 1px solid #fce8e6;" onclick="deleteSinglePhoto('${branchCode}', '${acNum}', 'indoor')"><i class="fa-solid fa-trash-can"></i> Tolak</button>` 
                        : `<div style="width:100%; height:150px; background:#fff0eb; display:flex; align-items:center; justify-content:center; color:#e55100; font-size:12px; font-weight:600; border:1px dashed #e55100; border-radius:4px;">Revisi</div>`}
                    </div>
                    <div><p style="font-size: 12px; margin-bottom:5px; text-transform: capitalize;">Outdoor</p>
                        ${photos.outdoor ? `<img src="${photos.outdoor}" style="width:100%; height:150px; object-fit:cover; border-radius:4px; border:1px solid #ccc;">
                        <button class="btn btn-sm" style="width: 100%; margin-top: 5px; font-size: 11px; padding: 4px; background: #fce8e6; color: #c5221f; border: 1px solid #fce8e6;" onclick="deleteSinglePhoto('${branchCode}', '${acNum}', 'outdoor')"><i class="fa-solid fa-trash-can"></i> Tolak</button>` 
                        : `<div style="width:100%; height:150px; background:#fff0eb; display:flex; align-items:center; justify-content:center; color:#e55100; font-size:12px; font-weight:600; border:1px dashed #e55100; border-radius:4px;">Revisi</div>`}
                    </div>
                    <div><p style="font-size: 12px; margin-bottom:5px; text-transform: capitalize;">Freon</p>
                        ${photos.freon ? `<img src="${photos.freon}" style="width:100%; height:150px; object-fit:cover; border-radius:4px; border:1px solid #ccc;">
                        <button class="btn btn-sm" style="width: 100%; margin-top: 5px; font-size: 11px; padding: 4px; background: #fce8e6; color: #c5221f; border: 1px solid #fce8e6;" onclick="deleteSinglePhoto('${branchCode}', '${acNum}', 'freon')"><i class="fa-solid fa-trash-can"></i> Tolak</button>` 
                        : `<div style="width:100%; height:150px; background:#fff0eb; display:flex; align-items:center; justify-content:center; color:#e55100; font-size:12px; font-weight:600; border:1px dashed #e55100; border-radius:4px;">Revisi</div>`}
                    </div>
                </div>
            </div>
        `;
    }
    
    // Add logic to show the reset button in admin mode
    const footer = document.getElementById('modal-footer');
    if (footer) {
        footer.classList.remove('hidden');
        document.getElementById('btn-reset-report').onclick = () => resetReport(branchCode);
    }
    
    modal.classList.remove('hidden');
}

window.resetReport = async function(branchCode) {
    if (confirm(`⚠️ PERINGATAN: Apakah Anda yakin ingin MENOLAK & MENGHAPUS laporan dari Cabang ${branchCode} bulan ini?\n\nStatus cabang akan kembali menjadi 'Nunggu/Telat' dan cabang harus mengupload ulang foto dari awal.`)) {
        try {
            const btn = document.getElementById('btn-reset-report');
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menghapus...';
            btn.disabled = true;
            
            const reportId = `${branchCode}_${currentMonthStr}`;
            await db.collection('ac_maintenance_reports').doc(reportId).delete();
            
            showToast(`Laporan ${branchCode} berhasil dihapus/di-reset`, 'success');
            document.getElementById('photo-modal').classList.add('hidden');
            btn.innerHTML = '<i class="fa-solid fa-trash-can"></i> Tolak & Hapus Laporan Ini';
            btn.disabled = false;
            
            // Refresh dashboard
            initAdminDashboard();
        } catch (err) {
            showToast('Gagal menghapus laporan: ' + err.message, 'error');
            document.getElementById('btn-reset-report').disabled = false;
        }
    }
};

window.deleteSinglePhoto = async function(branchCode, acNum, type) {
    if (confirm(`Tolak foto ${type} untuk AC Unit ${acNum}?\nStatus laporan cabang ini akan menjadi 'Revisi'.`)) {
        try {
            const reportId = `${branchCode}_${currentMonthStr}`;
            // Use Firestore dot notation to update nested field
            const fieldPath = `evidence.${acNum}.${type}`;
            await db.collection('ac_maintenance_reports').doc(reportId).update({
                [fieldPath]: null
            });
            
            showToast(`Foto ${type} AC ${acNum} berhasil ditolak`, 'success');
            await initAdminDashboard(); // Refresh dashboard stats
            viewEvidence(branchCode); // Re-render modal UI to show the 'Revisi' box
        } catch (err) {
            showToast('Gagal menolak foto: ' + err.message, 'error');
        }
    }
};

// Tutup Modal
document.getElementById('btn-close-modal').addEventListener('click', () => {
    document.getElementById('photo-modal').classList.add('hidden');
});

// ======== TAB ADMIN & KELOLA CABANG ========
document.getElementById('tab-laporan').addEventListener('click', () => {
    document.getElementById('admin-tab-laporan').classList.remove('hidden');
    document.getElementById('admin-tab-kelola').classList.add('hidden');
    document.getElementById('tab-laporan').className = 'btn btn-primary';
    document.getElementById('tab-kelola').className = 'btn btn-outline';
});

document.getElementById('tab-kelola').addEventListener('click', () => {
    document.getElementById('admin-tab-laporan').classList.add('hidden');
    document.getElementById('admin-tab-kelola').classList.remove('hidden');
    document.getElementById('tab-laporan').className = 'btn btn-outline';
    document.getElementById('tab-kelola').className = 'btn btn-primary';
    renderManageBranches();
});

let isEditingBranch = false;

function renderManageBranches() {
    const tbody = document.getElementById('manage-table-body');
    tbody.innerHTML = '';
    branchData.forEach(br => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 500;">${br.code}</td>
            <td>${br.asmen}<br><small style="color:#666;">${br.email || '-'}</small></td>
            <td>${br.totalAc} Unit</td>
            <td>${br.alatCuci ? 'Ya' : 'Tidak'}</td>
            <td>
                <div style="display: flex; gap: 5px;">
                    <button class="btn btn-sm btn-outline" onclick="editBranch('${br.code}')"><i class="fa-solid fa-pen"></i> Edit</button>
                    <button class="btn btn-sm btn-outline" style="color: #ea4335; border-color: #fce8e6; background-color: #fce8e6;" onclick="deleteBranch('${br.code}')"><i class="fa-solid fa-trash"></i> Hapus</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

document.getElementById('btn-save-branch').addEventListener('click', async () => {
    const code = document.getElementById('manage-code').value.trim();
    const asmen = document.getElementById('manage-asmen').value.trim();
    const totalAc = parseInt(document.getElementById('manage-total-ac').value);
    const alatCuci = document.getElementById('manage-alat-cuci').value === 'true';
    const email = document.getElementById('manage-email').value.trim();
    const wa = document.getElementById('manage-wa').value.trim();
    
    if (!code || !asmen || isNaN(totalAc) || totalAc < 1) {
        return showToast('Isi semua form dengan benar', 'error');
    }
    
    const btn = document.getElementById('btn-save-branch');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
    btn.disabled = true;
    
    try {
        await db.collection('ac_branches').doc(code).set({
            code, asmen, totalAc, alatCuci, email, wa
        });
        showToast('Data cabang berhasil disimpan', 'success');
        resetManageForm();
        await fetchBranches(); // Refresh data global
        renderManageBranches(); // Refresh tabel
    } catch (err) {
        showToast('Gagal menyimpan: ' + err.message, 'error');
    }
    
    btn.innerHTML = 'Simpan Cabang';
    btn.disabled = false;
});

document.getElementById('btn-cancel-branch').addEventListener('click', resetManageForm);

function resetManageForm() {
    document.getElementById('manage-code').value = '';
    document.getElementById('manage-code').disabled = false; // Buka kunci kode cabang
    document.getElementById('manage-asmen').value = '';
    document.getElementById('manage-total-ac').value = '';
    document.getElementById('manage-email').value = '';
    document.getElementById('manage-wa').value = '';
    document.getElementById('form-cabang-title').textContent = 'Tambah Cabang Baru';
    document.getElementById('btn-cancel-branch').classList.add('hidden');
    isEditingBranch = false;
}

window.editBranch = function(code) {
    const br = branchData.find(b => b.code === code);
    if (!br) return;
    
    document.getElementById('manage-code').value = br.code;
    document.getElementById('manage-code').disabled = true; // Jangan boleh ganti kode primary key
    document.getElementById('manage-asmen').value = br.asmen;
    document.getElementById('manage-total-ac').value = br.totalAc;
    document.getElementById('manage-alat-cuci').value = br.alatCuci ? 'true' : 'false';
    document.getElementById('manage-email').value = br.email || '';
    document.getElementById('manage-wa').value = br.wa || '';
    
    document.getElementById('form-cabang-title').textContent = `Edit Cabang: ${br.code}`;
    document.getElementById('btn-cancel-branch').classList.remove('hidden');
    isEditingBranch = true;
    window.scrollTo(0, 0);
};

window.deleteBranch = async function(code) {
    if (confirm(`⚠️ PERINGATAN: Apakah Anda yakin ingin menghapus cabang ${code} secara permanen? Data yang sudah dihapus tidak bisa dikembalikan.`)) {
        try {
            // Delete from Firestore
            await db.collection('ac_branches').doc(code).delete();
            showToast(`Cabang ${code} berhasil dihapus`, 'success');
            
            // Refresh data
            await fetchBranches();
            renderManageBranches();
            
            // If the deleted branch was being edited, reset the form
            if (isEditingBranch && document.getElementById('manage-code').value === code) {
                resetManageForm();
            }
        } catch (err) {
            showToast('Gagal menghapus: ' + err.message, 'error');
            console.error(err);
        }
    }
};
