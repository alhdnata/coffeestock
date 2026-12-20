/* Ikon antarmuka dan gambar bahan. Tanpa permintaan ke CDN. */
const ikon = (nama, ukuran = 19) => {
  const bentuk = {
    ringkas: 'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z',
    bahan: 'M3 7l9-5 9 5v10l-9 5-9-5Z M3 7l9 5 9-5 M12 12v10 M8 4.5l9 5',
    transaksi: 'M3 8h18l-5-5 M21 16H3l5 5',
    laporan: 'M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6 M9 16h6',
    kategori: 'M3 4h9l9 9-8 8-10-10Z M8 8a1 1 0 1 0 0 .1Z',
    pemasok: 'M2 17V5h12v12H8m-6 0h2m10-8h4l4 5v3h-2m-6 0h2 M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    pengguna: 'M15 20v-2c0-5-12-5-12 0v2 M9 11a4 4 0 1 1 0-8 4 4 0 1 1 0 8 M16 4c4 1 4 6 0 7 M18 14q4 1 3 6',
    logout: 'M10 3H4v18h6 M10 12h12l-5-5m5 5-5 5',
    tanggal: 'M3 5h18v16H3z M3 10h18 M7 3v4 M17 3v4',
    masuk: 'M19 5 5 19 M5 7v12h12',
    keluar: 'M5 19 19 5 M7 5h12v12',
    tambah: 'M4 12h16 M12 4v16',
    cari: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
    panah: 'M3 12h18l-6-6m6 6-6 6',
    kanan:'M9 6l6 6-6 6', kiri:'M15 6l-6 6 6 6',
    tutup: 'M5 5l14 14 M5 19 19 5',
    menu: 'M3 6h18 M3 12h18 M3 18h18',
    ubah: 'M3 21l1-6L17 2l5 5L9 20z M14 5l5 5',
    hapus: 'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
    cetak: 'M6 8V3h12v5 M6 17H2V8h20v9h-4 M6 14h12v7H6z M17 11h1',
    filter:'M2 6h5m4 0h11 M2 18h11m4 0h5 M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    total:'M12 3 21 8v8l-9 5-9-5V8Z M3 8l9 5 9-5 M12 13v8 M7.5 5.5l9 5',
    aman:'M20 11.1V12a8 8 0 1 1-4.7-7.3 M8.5 12l2.4 2.4L21 4.5',
    menipis:'M12 8v4l2.5 2 M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
    habis:'M12 3 22 20H2Z M12 9v5 M12 17v.1',
    kopi:'M4 8h13v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z M17 10h2a3 3 0 1 1 0 6h-2 M8 4c1 1 1 2 0 3 M12 4c1 1 1 2 0 3',
    grafik:'M3 20h18 M5 16v-5 M10 16V5 M15 16v-8 M20 16v-3',
    success:'M20 6 9 17l-5-5',
    error:'M18 6 6 18 M6 6l12 12',
    warning:'M12 9v4 M12 17v.1 M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z'
  };
  return '<svg aria-hidden="true" width="'+ukuran+'" height="'+ukuran+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+bentuk[nama]+'"/></svg>';
};

function gambarBahan(nama) {
  let isi;
  const biji = '<ellipse rx="8" ry="11" fill="#955134"/><path d="M0-10C-6-2 6 3 0 10" stroke="#f6c489" fill="none"/><path d="M-4 -6Q-7 -2 -5 3" fill="none" stroke="#bc8055"/>';
  if (/susu|milk|krim/i.test(nama)) {
    isi = '<path d="M13 9h18l5 7v26H11V16Z" fill="#faf5e6"/><path d="M13 5h18v5H13zM11 16h17v26H11z" fill="#aacdd5"/><path d="M28 16l3-6 5 6v26h-8z" fill="#72a1b5"/><path d="M11 33q4-3 9 0t8-1v6H11Z" stroke="none" fill="#fff8e7"/><path d="M19 20q-8 10 0 10t0-10" fill="#fff8e7"/>';
  } else if (/sirup|syrup|vanil|karamel|madu|sauce/i.test(nama)) {
    isi = '<path fill="#cd813f" d="M20 7h8v10q7 3 6 7v15q0 4-10 4t-10-4V24q0-4 6-7Z"/><path fill="#534235" d="M19 4h10v5H19z"/><path d="M14 24q10 2 20 0v12q-10 2-20 0Z" fill="#ffedc0"/><path d="M24 28q-7 2 0 6 7-3 0-6" fill="#99663d"/><path d="M22 11v6l-4 4" fill="none" stroke="#ffdda0"/>';
  } else if (/gula|aren|sugar/i.test(nama)) {
    isi = '<path d="M8 21q2-9 9-5 2-8 9-4l7 3 8 11-24 8Z" fill="#c7793c"/><path d="M14 18l7-3 3 6-8 3zM25 15l6 2-2 7-6-2z" fill="#f3b973"/><path d="M4 23q19 6 40 0-3 17-20 17T4 23Z" fill="#f4dfa9"/><path d="M8 30q16 5 32 0" stroke="#965d3b" fill="none"/>';
  } else if (/kopi|arabika|robusta|espresso|coffee|blend/i.test(nama)) {
    isi = '<g transform="translate(17 17) rotate(34)">'+biji+'</g><g transform="translate(32 26) rotate(14)">'+biji+'</g><g transform="translate(17 34) rotate(108) scale(.86)">'+biji+'</g>';
  } else if (/cok[el]*lat|matcha|bubuk|cocoa|teh|tea/i.test(nama)) {
    const warna = /matcha|teh|tea/i.test(nama)?'#91aa5c':'#99644b';
    isi = '<path d="M12 12h24v27q-1 5-12 5t-12-5Z" fill="'+warna+'"/><ellipse cx="24" cy="12" rx="12" ry="4" fill="#ead7ad"/><path d="M12 20q12 4 24 0v14q-12 4-24 0Z" fill="#f6e4c3"/><path d="M19 31q-2-7 10-6-2 9-10 6Z" fill="'+warna+'"/>';
  } else if (/cup|gelas/i.test(nama)) {
    isi='<path d="M11 12h26l-4 30H15Z" fill="#fff7e6"/><path d="M12 18h24l-2 15H14Z" fill="#ae764b"/><path d="M8 12l3-5h26l3 5Z" fill="#5a4d40"/>';
  } else {
    isi='<path d="M12 6h24l-2 9 4 26H10l4-26Z" fill="#d7ae78"/><path d="M12 10h24M14 15h20"/><path d="M16 21h16v13H16Z" fill="#fcf5db"/><path d="M20 26h8m-7 4h6"/>';
  }
  return '<svg class="gambar" aria-hidden="true" viewBox="0 0 48 48" stroke="#513b2a" stroke-width="1.35" stroke-linejoin="round">'+isi+'</svg>';
}
