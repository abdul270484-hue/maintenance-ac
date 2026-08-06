/**
 * AC Maintenance Monitor - Email Blaster
 * 
 * CARA DEPLOY:
 * 1. Buka script.google.com
 * 2. Buat Project Baru, hapus semua kode bawaan, lalu paste kode ini.
 * 3. Klik "Deploy" -> "New Deployment"
 * 4. Pilih tipe: "Web App"
 * 5. Execute as: "User accessing the web app" (PENTING!)
 * 6. Who has access: "Anyone with Google Account"
 * 7. Copy URL yang dihasilkan, lalu paste ke app.js di bagian btn-blast-email
 */

function doGet(e) {
  if (!e.parameter.action || e.parameter.action !== 'blast') {
    return HtmlService.createHtmlOutput('<h1>Permintaan tidak valid.</h1>');
  }

  const month = e.parameter.month || 'Bulan Ini';
  const branches = e.parameter.branches || '';
  const emails = e.parameter.emails || '';
  
  if (!emails) {
    return HtmlService.createHtmlOutput('<h1>Tidak ada email tujuan yang diberikan.</h1>');
  }

  const emailList = emails.split(',');
  const branchList = branches.split(',').join(', ');
  
  const subject = `[URGENT] Peringatan Maintenance AC - Laporan ${month}`;
  
  const body = `
Yth. Bapak/Ibu Asmen & PIC Cabang,

Kami dari Admin Infra / General Affairs ingin mengingatkan bahwa hingga saat ini kami belum menerima Laporan Evidence Maintenance AC untuk bulan ${month} dari cabang-cabang berikut:

Daftar Cabang Belum Lapor: ${branchList}

Mohon untuk segera menginstruksikan tim teknisi / PIC di cabang terkait untuk melakukan pelaporan melalui sistem AC Maintenance Monitor.
Keterlambatan pelaporan akan berdampak pada penilaian KPI Cabang.

Terima kasih atas kerjasamanya.

Salam,
Admin Infra
  `;
  
  try {
    // Kirim email secara massal menggunakan BCC agar alamat email satu sama lain tidak saling terlihat
    MailApp.sendEmail({
      to: Session.getActiveUser().getEmail(), // Kirim ke diri sendiri sebagai arsip
      bcc: emails,
      subject: subject,
      body: body
    });
    
    return HtmlService.createHtmlOutput(`
      <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
        <h1 style="color: #34a853;">Email Berhasil Dikirim!</h1>
        <p>Email teguran telah berhasil dikirim ke <b>${emailList.length}</b> alamat email Asmen/PIC.</p>
        <p>Anda bisa menutup tab ini dan kembali ke Dashboard.</p>
        <p style="color: #666; font-size: 12px; margin-top: 30px;">Terkirim atas nama: ${Session.getActiveUser().getEmail()}</p>
      </div>
    `);
  } catch (error) {
    return HtmlService.createHtmlOutput(`
      <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
        <h1 style="color: #ea4335;">Gagal Mengirim Email</h1>
        <p>Error: ${error.toString()}</p>
      </div>
    `);
  }
}
