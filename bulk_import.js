const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, deleteDoc, doc, setDoc } = require('firebase/firestore');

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

const newBranches = [
    // Riris Siagian
    { code: "002-PNK", asmen: "Riris Siagian", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "003-BJM", asmen: "Riris Siagian", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "004-PKY", asmen: "Riris Siagian", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "005-SMD", asmen: "Riris Siagian", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "012-SKW", asmen: "Riris Siagian", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "013-BTG", asmen: "Riris Siagian", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "016-SMP", asmen: "Riris Siagian", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "017-PBN", asmen: "Riris Siagian", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "049-BRU", asmen: "Riris Siagian", totalAc: 5, alatCuci: true, email: "", wa: "" },
    // Sadarwani
    { code: "007-LPG", asmen: "Sadarwani", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "008-BTM", asmen: "Sadarwani", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "010-BKL", asmen: "Sadarwani", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "011-TJP", asmen: "Sadarwani", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "018-BDJ", asmen: "Sadarwani", totalAc: 5, alatCuci: true, email: "", wa: "" },
    // Susan
    { code: "009-PPG", asmen: "Susan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "030-MKS", asmen: "Susan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "032-KDI", asmen: "Susan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "033-PLP", asmen: "Susan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "034-MMJ", asmen: "Susan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "035-PLU", asmen: "Susan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "036-LWK", asmen: "Susan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "037-GTO", asmen: "Susan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "038-MND", asmen: "Susan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    // Abdul Khoir
    { code: "026-DPS", asmen: "Abdul Khoir", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "027-DPG", asmen: "Abdul Khoir", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "028-DCW", asmen: "Abdul Khoir", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "029-SGJ", asmen: "Abdul Khoir", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "042-KPG", asmen: "Abdul Khoir", totalAc: 5, alatCuci: true, email: "", wa: "" },
    // Erik Prastyawan
    { code: "014-PMK", asmen: "Erik Prastyawan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "015-KRW", asmen: "Erik Prastyawan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "019-PTI", asmen: "Erik Prastyawan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "020-SGN", asmen: "Erik Prastyawan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "021-SRT", asmen: "Erik Prastyawan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "022-SRP", asmen: "Erik Prastyawan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "023-BJN", asmen: "Erik Prastyawan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "024-SDJ", asmen: "Erik Prastyawan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "025-PBO", asmen: "Erik Prastyawan", totalAc: 5, alatCuci: true, email: "", wa: "" },
    // Ivan Budianto
    { code: "040-TNT", asmen: "Ivan Budianto", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "041-ABN", asmen: "Ivan Budianto", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "044-SRO", asmen: "Ivan Budianto", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "045-JYP", asmen: "Ivan Budianto", totalAc: 5, alatCuci: true, email: "", wa: "" },
    { code: "046-TMK", asmen: "Ivan Budianto", totalAc: 5, alatCuci: true, email: "", wa: "" },
];

async function run() {
    console.log("Menghapus 8 data cabang pancingan...");
    const snapshot = await getDocs(collection(db, 'ac_branches'));
    const deletePromises = [];
    snapshot.forEach(docSnap => {
        deletePromises.push(deleteDoc(doc(db, 'ac_branches', docSnap.id)));
    });
    await Promise.all(deletePromises);
    
    console.log("Menyuntikkan 42 cabang asli dari Excel...");
    const insertPromises = [];
    newBranches.forEach(br => {
        insertPromises.push(setDoc(doc(db, 'ac_branches', br.code), br));
    });
    await Promise.all(insertPromises);
    
    console.log("SUKSES! 42 cabang telah ditambahkan ke database.");
    process.exit(0);
}

run();
