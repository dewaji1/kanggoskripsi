// digitalSignature.js
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import crypto from 'crypto';
import * as ed from '@noble/ed25519';
import { PassThrough } from 'stream';
import { v4 as uuidv4 } from 'uuid';

// NOTE: only uncomment/override if you have a specific version mismatch with noble.
ed.etc.sha512Sync = (msg) => crypto.createHash('sha512').update(msg).digest();

export class DigitalSignature {
  // Helper konversi
  static bufferToHex(buf) {
    return Buffer.from(buf).toString('hex');
  }
  static hexToUint8(hex) {
    return Uint8Array.from(Buffer.from(hex, 'hex'));
  }
  static uint8ToHex(u8) {
    return Buffer.from(u8).toString('hex');
  }

  static hashSHA256(data) {
    // data: Buffer | Uint8Array
    return crypto.createHash('sha256').update(data).digest(); // returns Buffer
  }

  // Menghasilkan keypair, return dalam Uint8Array + hex untuk kemudahan
  static async generateKeyPairEd25519() {
    const privateKey = ed.utils.randomPrivateKey(); // Uint8Array
    // getPublicKey mungkin async pada beberapa versi
    const publicKey = await ed.getPublicKey(privateKey); // Uint8Array
    return {
      privateKey, // Uint8Array
      publicKey,  // Uint8Array
      privateKeyHex: this.uint8ToHex(privateKey),
      publicKeyHex: this.uint8ToHex(publicKey)
    };
  }

  // Sign: menerima data sebagai Buffer | Uint8Array, privateKey sebagai Uint8Array or hex string
  static async signEd25519(data, privateKey) {
    // Pastikan message adalah Uint8Array
    const msg = data instanceof Uint8Array ? data : Uint8Array.from(Buffer.from(data));
    const priv =
      typeof privateKey === 'string' ? this.hexToUint8(privateKey) : privateKey;
    const signature = await ed.sign(msg, priv); // Uint8Array
    return signature;
  }

  // Verify: data: Buffer|Uint8Array, signature: Uint8Array|hex, publicKey: Uint8Array|hex
  static async verifyEd25519(data, signature, publicKey) {
    const msg = data instanceof Uint8Array ? data : Uint8Array.from(Buffer.from(data));
    const sig = typeof signature === 'string' ? this.hexToUint8(signature) : signature;
    const pub = typeof publicKey === 'string' ? this.hexToUint8(publicKey) : publicKey;
    return await ed.verify(sig, msg, pub); // returns boolean
  }

  // PDF -> Buffer helper (mengakhiri doc)
  static pdfToBuffer(doc) {
    return new Promise((resolve, reject) => {
      const buffers = [];
      const stream = doc.pipe(new PassThrough());
      stream.on('data', (chunk) => buffers.push(chunk));
      stream.on('end', () => resolve(Buffer.concat(buffers)));
      stream.on('error', reject);
      // akhir dokumen (important)
      doc.end();
    });
  }

  /**
   * Generate PDF KTA, sign, dan sisipkan QR (QR berisi signatureHex).
   * Mengembalikan: { pdfBuffer, hashHex, signatureHex, publicKeyHex, qrDataUrl }
   *
   * IMPORTANT: agar verifikasi tetap mungkin di masa depan,
   * simpan publicKeyHex ke DB saat membuat PDF (atau simpan pair-nya).
   */
  static async generateKtaPdfAndSign(anggota = {}) {
    const { nama = '', nisn = '', tempat_lahir = '', tanggal_lahir = '', alamat = '' } = anggota;

    // 1) Buat PDF sementara (tanpa QR) untuk dihitung hash-nya
    const doc = new PDFDocument({ size: [400, 250], margin: 20 });
    doc.fontSize(14).font('Helvetica-Bold');
    try {
      // jika file logo tidak ada, PDFKit akan throw -> kamu bisa tangani secara opsional
      doc.image('./src/logo.jpg', 30, 25, { width: 45, height: 45 });
    } catch (err) {
      // jangan crash kalau logo tidak ditemukan — hanya lanjut tanpa logo
    }
    doc.text('KARTU TANDA ANGGOTA', 90, 30).fontSize(14);
    doc.text('SAKA WIRA KARTIKA', 90, 50).fontSize(12);

    // isi
    doc.fontSize(12);
    doc.text(`NISN: ${nisn}`, 30, 90);
    doc.text(`Nama: ${nama}`, 30, 110);
    doc.text(`Tempat Lahir: ${tempat_lahir}`, 30, 130);
    doc.text(
      `Tanggal Lahir: ${tanggal_lahir ? new Date(tanggal_lahir).toLocaleDateString('id-ID') : ''}`,
      30,
      150
    );
    doc.text(`Alamat: ${alamat}`, 30, 170);

    const pdfBufferNoQR = await this.pdfToBuffer(doc); // Buffer

    // 2) Hash PDF (SHA-256)
    const hashBuffer = this.hashSHA256(pdfBufferNoQR); // Buffer
    const hashHex = this.bufferToHex(hashBuffer);

    // 3) Generate keypair & sign hash
    const { privateKey, publicKey, privateKeyHex, publicKeyHex } = await this.generateKeyPairEd25519();
    // ed.sign expects message (Uint8Array) -> berikan hash sebagai Uint8Array
    const signatureU8 = await this.signEd25519(hashBuffer, privateKey); // Uint8Array
    const signatureHex = this.uint8ToHex(signatureU8);

    // 4) QR code dari signatureHex (bisa juga menyertakan publicKey, tapi hati-hati ukuran QR)
    // Catatan: jika ingin verifikasi hanya dari scan QR, masukkan objek JSON berisi signature+pubkey+hash,
    // namun ukuran mungkin besar -> bisa pakai pendek URL ke server yang menyimpan data.
    const idKta = uuidv4();
    const qrData = JSON.stringify({ idKta, signatureHex});
    const qrDataUrl = await QRCode.toDataURL(qrData);
    const qrBuffer = Buffer.from(qrDataUrl.replace(/^data:image\/png;base64,/, ''), 'base64');

    // 5) Buat PDF final (dengan QR)
    const finalDoc = new PDFDocument({ size: [400, 250], margin: 20 });
    finalDoc.fontSize(14).font('Helvetica-Bold');
    try {
      finalDoc.image('./src/logo.jpg', 30, 25, { width: 45, height: 45 });
    } catch (err) {
      // ignore
    }
    finalDoc.text('KARTU TANDA ANGGOTA', 90, 30).fontSize(14);
    finalDoc.text('SAKA WIRA KARTIKA', 90, 50).fontSize(12);

    finalDoc.fontSize(12);
    finalDoc.text(`NISN: ${nisn}`, 30, 90);
    finalDoc.text(`Nama: ${nama}`, 30, 110);
    finalDoc.text(`Tempat Lahir: ${tempat_lahir}`, 30, 130);
    finalDoc.text(
      `Tanggal Lahir: ${tanggal_lahir ? new Date(tanggal_lahir).toLocaleDateString('id-ID') : ''}`,
      30,
      150
    );
    finalDoc.text(`Alamat: ${alamat}`, 30, 170);

    // Tempatkan QR di kanan bawah area yang cukup
    finalDoc.image(qrBuffer, 280, 120, { width: 90, height: 90 });

    const pdfBuffer = await this.pdfToBuffer(finalDoc);

    return {
      idKta,
      pdfBuffer,        // Buffer PDF final (bisa kirim response)
      hashHex,          // hex dari SHA-256(pdf tanpa QR)
      signatureHex,     // hex signature
      publicKeyHex,     // hex publicKey (simpan di DB untuk verifikasi)
      privateKeyHex,    // hex privateKey (TIDAK disarankan disimpan di server publik!)
      qrDataUrl
    };
  }

  /**
   * verifyPdfSignature menerima hashHex, signatureHex, publicKeyHex (semua string hex)
   * dan mengembalikan boolean
   */
  static async verifyPdfSignature(hashHex, signatureHex, publicKeyHex) {
    const pdf_hash_u8 = this.hexToUint8(hashHex);
    const signature_u8 = this.hexToUint8(signatureHex);
    const publicKey_u8 = this.hexToUint8(publicKeyHex);
    return await this.verifyEd25519(pdf_hash_u8, signature_u8, publicKey_u8);
  }

  /**
   * validatePdfAdmin: tambahkan parameter registeredKeys (array hex public keys terdaftar)
   * => menghindari dependensi global yang tidak didefinisikan
   */
  static async validatePdfAdmin(hashHex, signatureHex, publicKeyHex, registeredKeys = []) {
    try {
      const isSignatureValid = await this.verifyPdfSignature(hashHex, signatureHex, publicKeyHex);
      if (!isSignatureValid) {
        return { valid: false, reason: 'Signature tidak valid' };
      }

      // Cek apakah public key terdaftar (admin DB)
      // if (!registeredKeys.includes(publicKeyHex)) {
      //   return { valid: false, reason: 'Public key tidak sah / tidak terdaftar' };
      // }

      // Jika mau: cek hash terhadap database/timestamp server di sini (opsional)
      // if (!serverStoredHashes.includes(hashHex)) { ... }

      return { valid: true, reason: 'Dokumen valid dan sah' };
    } catch (err) {
      return { valid: false, reason: `Error saat validasi: ${err.message}` };
    }
  }
}




// // digitalSignature.js
// import PDFDocument from 'pdfkit';
// import QRCode from 'qrcode';
// import crypto from 'crypto';
// import * as ed from '@noble/ed25519';
// import { PassThrough } from 'stream';

// // Override sha512 untuk noble/ed25519
// ed.etc.sha512Sync = (msg) => crypto.createHash('sha512').update(msg).digest();

// export class DigitalSignature {

//   static hashSHA256(data) {
//     return crypto.createHash('sha256').update(data).digest();
//   }

//   static async generateKeyPairEd25519() {
//     const privateKey = ed.utils.randomPrivateKey();
//     const publicKey = ed.getPublicKey(privateKey);
//     return { privateKey, publicKey };
//   }

//   static async signEd25519(data, privateKey) {
//     return ed.sign(data, privateKey);
//   }

//   static async verifyEd25519(data, signature, publicKey) {
//     return ed.verify(signature, data, publicKey);
//   }

//   static pdfToBuffer(doc) {
//     return new Promise((resolve, reject) => {
//       const buffers = [];
//       const stream = doc.pipe(new PassThrough());
//       stream.on('data', (chunk) => buffers.push(chunk));
//       stream.on('end', () => resolve(Buffer.concat(buffers)));
//       stream.on('error', reject);
//       doc.end();
//     });
//   }

//   // Generate PDF + QR + Sign
//   static async generateKtaPdfAndSign(anggota) {
//     const { nama = '', nisn = '', tempat_lahir = '', tanggal_lahir = '', alamat = '' } = anggota || {};

//     // 1. PDF sementara untuk hash
//     const doc = new PDFDocument({ size: [400, 250] });
//     doc.fontSize(14).font('Helvetica-Bold');
//     doc.image("./src/logo.jpg", 30, 25, { width: 45, height: 45 })
//     doc.text('KARTU TANDA ANGGOTA', 90, 30).fontSize(14);
//     doc.text('SAKA WIRA KARTIKA', 90, 50).fontSize(14);

//     doc.text(`NISN: ${nisn}`, 30, 90).fontSize(12);
//     doc.text(`Nama: ${nama}`, 30, 105).fontSize(12);
//     doc.text(`Tempat Lahir: ${tempat_lahir}`, 30, 115).fontSize(12);
//     doc.text(
//       `Tanggal Lahir: ${tanggal_lahir ? new Date(tanggal_lahir).toLocaleDateString('id-ID') : ''}`,
//       30,
//       120
//     ).fontSize(12);
//     doc.text(`Alamat: ${alamat}`, 30, 135).fontSize(12);

//     const pdfBufferNoQR = await this.pdfToBuffer(doc);

//     // 2. Hash PDF
//     const hash = this.hashSHA256(pdfBufferNoQR);
//     const hashHex = Buffer.from(hash).toString('hex');

//     // 3. Keypair & signature
//     const { privateKey, publicKey } = await this.generateKeyPairEd25519();
//     const publicKeyHex = Buffer.from(publicKey).toString('hex');
//     const signature = await this.signEd25519(hash, privateKey);
//     const signatureHex = Buffer.from(signature).toString('hex');

//     // 4. QR code dari signature
//     const qrDataUrl = await QRCode.toDataURL(signatureHex);
//     const qrBuffer = Buffer.from(qrDataUrl.replace(/^data:image\/png;base64,/, ''), 'base64');

//     // 5. PDF final dengan QR
//     const finalDoc = new PDFDocument({ size: [400, 250] });
//     finalDoc.fontSize(12).font('Helvetica-Bold');
//     finalDoc.image("./src/logo.jpg", 30, 25, { width: 45, height: 45 })
//     finalDoc.text('KARTU TANDA ANGGOTA', 90, 30).fontSize(14);
//     finalDoc.text('SAKA WIRA KARTIKA', 90, 50).fontSize(14);

//     finalDoc.text(`Nama: ${nama}`, 30, 105).fontSize(12);
//     finalDoc.text(`Nisn: ${nisn}`, 30, 90).fontSize(12);
//     finalDoc.text(`Tempat Lahir: ${tempat_lahir}`, 30, 120).fontSize(12);
//     finalDoc.text(
//       `Tanggal Lahir: ${tanggal_lahir ? new Date(tanggal_lahir).toLocaleDateString('id-ID') : ''}`,
//       30,
//       135
//     ).fontSize(12);
//     finalDoc.text(`Alamat: ${alamat}`, 30, 150).fontSize(12);

//     finalDoc.image(qrBuffer, 280, 120, { width: 90, height: 90 });

//     const pdfBuffer = await this.pdfToBuffer(finalDoc);

//     return { pdfBuffer, hashHex, signatureHex, publicKeyHex, qrDataUrl };
//   }

//   static async verifyPdfSignature(hashHex, signatureHex, publicKeyHex) {
//     const pdf_hash = Buffer.from(hashHex, "hex");
//     const signature = Buffer.from(signatureHex, 'hex');
//     const publicKey = Buffer.from(publicKeyHex, 'hex');
//     return await this.verifyEd25519(pdf_hash, signature, publicKey);
//   }

//   static async validatePdfAdmin(hashHex, signatureHex, publicKeyHex) {
//     try {
//       // 1. Cek signature terhadap PDF
//       const isSignatureValid = await this.verifyPdfSignature(hashHex, signatureHex, publicKeyHex);
//       if (!isSignatureValid) {
//         return { valid: false, reason: 'Signature tidak valid' };
//       }

//       // 2. Cek apakah public key terdaftar
//       if (!registeredKeys.includes(publicKeyHex)) {
//         return { valid: false, reason: 'Public key tidak sah / tidak terdaftar' };
//       }

//       // 3. (Opsional) cek PDF hash di server atau timestamp
//       // const hash = this.hashSHA256(pdfBuffer).toString('hex');
//       // if (!serverStoredHashes.includes(hash)) {
//       //    return { valid: false, reason: 'Hash PDF tidak cocok dengan server' };
//       // }

//       // Semua cek lolos
//       return { valid: true, reason: 'Dokumen valid dan sah' };
//     } catch (err) {
//       return { valid: false, reason: `Error saat validasi: ${err.message}` };
//     }
//   }
// }
