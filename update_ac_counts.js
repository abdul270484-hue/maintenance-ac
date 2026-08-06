const { initializeApp } = require('firebase/app');
const { getFirestore, doc, updateDoc } = require('firebase/firestore');

const firebaseConfig = {
    apiKey: "AIzaSyAfkQwr2eeOyyyEDH_ztDfoTKyYo9mu3_Q",
    authDomain: "layanan-cs-samsung.firebaseapp.com",
    projectId: "layanan-cs-samsung",
    storageBucket: "layanan-cs-samsung.firebasestorage.app",
    messagingSenderId: "343694971798",
    appId: "1:343694971798:web:b6894dc8886733a3df43b7"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const branchUpdates = [
    { code: "026-DPS", alatCuci: true, totalAc: 14 },
    { code: "027-DPG", alatCuci: true, totalAc: 2 },
    { code: "028-DCW", alatCuci: true, totalAc: 1 },
    { code: "029-SGJ", alatCuci: false, totalAc: 1 },
    { code: "042-KPG", alatCuci: true, totalAc: 8 },
    { code: "009-PPG", alatCuci: true, totalAc: 4 },
    { code: "030-MKS", alatCuci: true, totalAc: 14 },
    { code: "032-KDI", alatCuci: true, totalAc: 9 },
    { code: "034-MMJ", alatCuci: true, totalAc: 4 },
    { code: "035-PLU", alatCuci: true, totalAc: 5 },
    { code: "036-LWK", alatCuci: true, totalAc: 4 },
    { code: "037-GTO", alatCuci: true, totalAc: 8 },
    { code: "038-MND", alatCuci: true, totalAc: 9 },
    { code: "033-PLP", alatCuci: true, totalAc: 6 },
    { code: "014-PMK", alatCuci: true, totalAc: 3 },
    { code: "015-KRW", alatCuci: true, totalAc: 6 },
    { code: "021-SRT", alatCuci: false, totalAc: 1 },
    { code: "022-SRP", alatCuci: true, totalAc: 7 },
    { code: "023-BJN", alatCuci: true, totalAc: 5 },
    { code: "024-SDJ", alatCuci: true, totalAc: 7 },
    { code: "025-PBO", alatCuci: true, totalAc: 4 },
    { code: "019-PTI", alatCuci: false, totalAc: 1 },
    { code: "020-SGN", alatCuci: false, totalAc: 1 },
    { code: "040-TNT", alatCuci: true, totalAc: 4 },
    { code: "041-ABN", alatCuci: true, totalAc: 9 },
    { code: "044-SRO", alatCuci: true, totalAc: 3 },
    { code: "045-JYP", alatCuci: true, totalAc: 3 },
    { code: "046-TMK", alatCuci: true, totalAc: 4 },
    { code: "002-PNK", alatCuci: true, totalAc: 7 },
    { code: "003-BJM", alatCuci: true, totalAc: 10 },
    { code: "004-PKY", alatCuci: true, totalAc: 3 },
    { code: "005-SMD", alatCuci: true, totalAc: 9 },
    { code: "012-SKW", alatCuci: false, totalAc: 2 },
    { code: "013-BTG", alatCuci: false, totalAc: 3 },
    { code: "016-SMP", alatCuci: false, totalAc: 6 },
    { code: "017-PBN", alatCuci: false, totalAc: 6 },
    { code: "049-BRU", alatCuci: true, totalAc: 3 },
    { code: "007-LPG", alatCuci: true, totalAc: 5 },
    { code: "008-BTM", alatCuci: true, totalAc: 8 },
    { code: "010-BKL", alatCuci: true, totalAc: 4 },
    { code: "011-TJP", alatCuci: true, totalAc: 5 },
    { code: "018-BDJ", alatCuci: false, totalAc: 4 }
];

async function run() {
    console.log("Memperbarui Total AC dan Alat Cuci untuk 42 Cabang...");
    const updatePromises = [];
    
    branchUpdates.forEach(br => {
        const docRef = doc(db, 'ac_branches', br.code);
        updatePromises.push(updateDoc(docRef, {
            totalAc: br.totalAc,
            alatCuci: br.alatCuci
        }));
    });
    
    try {
        await Promise.all(updatePromises);
        console.log("SUKSES! Data Total AC dan Alat Cuci berhasil diupdate.");
    } catch (err) {
        console.error("Gagal update data:", err);
    }
    process.exit(0);
}

run();
