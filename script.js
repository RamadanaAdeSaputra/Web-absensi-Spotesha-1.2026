/* =========================================================
   SPOTESHA 1.2026 - LOGIKA KALENDER OTOMATIS, ABSENSI & FIREBASE
   ========================================================= */

// 1. KONFIGURASI FIREBASE PROJECT "spotesha-2026"
const firebaseConfig = {
    apiKey: "AIzaSyBXQ7kOLO2VuRRJ3n5KYGzkVSbm7aCUceA",
    authDomain: "spotesha-2026.firebaseapp.com",
    databaseURL: "https://spotesha-2026-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "spotesha-2026",
    storageBucket: "spotesha-2026.firebasestorage.app",
    messagingSenderId: "768923524322",
    appId: "1:768923524322:web:a3eba9a4b0502a3d1d12bb",
    measurementId: "G-BMLCZVTNBL"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const DB_PATH = "spotesha_2026_absensi";

// 2. KONFIGURASI KODE RAHASIA ADMIN
const ADMIN_SECRET_CODE = "SPOTESHA2580";

// Cache data real-time dari Firebase
let liveAttendanceList = [];

// 3. JADWAL LOMBA BERDASARKAN TANGGAL SPESIFIK (14 - 21 DESEMBER 2026)
const JADWAL_PER_TANGGAL = {
    "2026-12-15": {
        labelHari: "Selasa, 15 Desember 2026",
        tema: "Sprint putra, Sprint putri, Basket 3x3 Putra, Basket 3x3 Putri & PES 2026 1vs1",
        daftarLomba: [
            { id: "sprint_putra_selasa", nama: "Sprint Putra", kategori: "Lintasan Lari", ikon: "fa-person-running" },
            { id: "sprint_putri_selasa", nama: "Sprint Putri", kategori: "Lintasan Lari", ikon: "fa-person-running" },
            { id: "basket_3x3_putra_selasa", nama: "Basket 3x3 Putra", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "basket_3x3_putri_selasa", nama: "Basket 3x3 Putri", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "pes_2026_1vs1_selasa", nama: "PES 2026 1vs1", kategori: "Arena E-Sport", ikon: "fa-gamepad" }
        ]
    },
    "2026-12-16": {
        labelHari: "Rabu, 16 Desember 2026",
        tema: "Sprint putra, Sprint putri, Voli Campuran, Basket 3x3 Putra, Basket 3x3 Putri & Badminton Ganda Campuran",
        daftarLomba: [
            { id: "sprint_putra_rabu", nama: "Sprint Putra", kategori: "Lintasan Lari", ikon: "fa-person-running" },
            { id: "sprint_putri_rabu", nama: "Sprint Putri", kategori: "Lintasan Lari", ikon: "fa-person-running" },
            { id: "voli_campuran_rabu", nama: "Voli Campuran", kategori: "Lapangan Voli", ikon: "fa-volleyball" },
            { id: "badminton_ganda_campuran_rabu", nama: "Badminton Ganda Campuran", kategori: "Lapangan Badminton", ikon: "fa-feather" },
            { id: "basket_3x3_putra_rabu", nama: "Basket 3x3 Putra", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "basket_3x3_putri_rabu", nama: "Basket 3x3 Putri", kategori: "Lapangan Basket", ikon: "fa-basketball" },
        ]
    },
    "2026-12-17": {
        labelHari: "Kamis, 17 Desember 2026",
        tema: "Voli Campuran, Basket 3x3 Putra, Basket 3x3 Putri, PES 2026 1vs1 & Badminton Ganda Campuran",
        daftarLomba: [
            { id: "voli_campuran_kamis", nama: "Voli Campuran", kategori: "Lapangan Voli", ikon: "fa-volleyball" },
            { id: "basket_3x3_putra_kamis", nama: "Basket 3x3 Putra", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "basket_3x3_putri_kamis", nama: "Basket 3x3 Putri", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "pes_2026_1vs1_kamis", nama: "PES 2026 1vs1", kategori: "Arena E-Sport", ikon: "fa-gamepad" },
            { id: "badminton_ganda_campuran_kamis", nama: "Badminton Ganda Campuran", kategori: "Lapangan Badminton", ikon: "fa-feather" }
        ]
    },
    "2026-12-18": {
        labelHari: "Jumat, 18 Desember 2026",
        tema: "Voli Campuran, PES 2026 1vs1 & Badminton Ganda Campuran",
        daftarLomba: [
            { id: "voli_campuran_jumat", nama: "Voli Campuran", kategori: "Lapangan Voli", ikon: "fa-volleyball" },
            { id: "pes_2026_1vs1_jumat", nama: "PES 2026 1vs1", kategori: "Arena E-Sport", ikon: "fa-gamepad" },
            { id: "badminton_ganda_campuran_jumat", nama: "Badminton Ganda Campuran", kategori: "Lapangan Badminton", ikon: "fa-feather" }
        ]
    },
    "2026-12-21": {
        labelHari: "Senin, 21 Desember 2026",
        tema: "Ganesha Run & Spotsal",
        daftarLomba: [
            { id: "ganesha_run", nama: "Ganesha Run", kategori: "Rute Lari SPOTESHA", ikon: "fa-person-running" },
            { id: "spotsal", nama: "Spotsal", kategori: "Lapangan Utama", ikon: "fa-futbol" }
        ]
    }
};

// 4. JADWAL FALLBACK BERDASARKAN NAMA HARI
const JADWAL_LOMBA_HARIAN = {
    1: {
        namaHari: "Senin",
        tema: "Ganesha Run & Spotsal",
        daftarLomba: [
            { id: "ganesha_run", nama: "Ganesha Run", kategori: "Rute Lari SPOTESHA", ikon: "fa-person-running" },
            { id: "spotsal", nama: "Spotsal", kategori: "Lapangan Utama", ikon: "fa-futbol" }
        ]
    },
    2: {
        namaHari: "Selasa",
        tema: "Sprint, Basket 3x3 PaPi & PES 2026 1vs1",
        daftarLomba: [
            { id: "sprint_putra_selasa", nama: "Sprint putra", kategori: "Lintasan Lari", ikon: "fa-person-running" },
            { id: "sprint_putri_selasa", nama: "Sprint putri", kategori: "Lintasan Lari", ikon: "fa-person-running" },
            { id: "basket_3x3_putra_selasa", nama: "Basket 3x3 putra", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "basket_3x3_putri_selasa", nama: "Basket 3x3 putri", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "pes_2026_1vs1_selasa", nama: "PES 2026 1vs1", kategori: "Arena E-Sport", ikon: "fa-gamepad" }
        ]
    },
    3: {
        namaHari: "Rabu",
        tema: "Sprint putra, Sprint putri, Voli Campuran, Basket 3x3 Putra, Basket 3x3 Putri & Badminton Ganda Campuran",
        daftarLomba: [
            { id: "sprint_putra_rabu", nama: "Sprint Putra", kategori: "Lintasan Lari", ikon: "fa-person-running" },
            { id: "sprint_putri_rabu", nama: "Sprint Putri", kategori: "Lintasan Lari", ikon: "fa-person-running" },
            { id: "voli_campuran_rabu", nama: "Voli Campuran", kategori: "Lapangan Voli", ikon: "fa-volleyball" },
            { id: "badminton_ganda_campuran_rabu", nama: "Badminton Ganda Campuran", kategori: "Lapangan Badminton", ikon: "fa-feather" },
            { id: "basket_3x3_putra_rabu", nama: "Basket 3x3 Putra", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "basket_3x3_putri_rabu", nama: "Basket 3x3 Putri", kategori: "Lapangan Basket", ikon: "fa-basketball" },
        ]
    },
    4: {
        namaHari: "Kamis",
        tema: "Voli Campuran, Basket 3x3 Putra, Basket 3x3 Putri, PES 2026 1vs1 & Badminton Ganda Campuran",
        daftarLomba: [
            { id: "voli_campuran_kamis", nama: "Voli Campuran", kategori: "Lapangan Voli", ikon: "fa-volleyball" },
            { id: "basket_3x3_putra_kamis", nama: "Basket 3x3 Putra", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "basket_3x3_putri_kamis", nama: "Basket 3x3 Putri", kategori: "Lapangan Basket", ikon: "fa-basketball" },
            { id: "pes_2026_1vs1_kamis", nama: "PES 2026 1vs1", kategori: "Arena E-Sport", ikon: "fa-gamepad" },
            { id: "badminton_ganda_campuran_kamis", nama: "Badminton Ganda Campuran", kategori: "Lapangan Badminton", ikon: "fa-feather" }
        ]
    },
    5: {
        namaHari: "Jumat",
        tema: "Voli Campuran, PES 2026 1vs1 & Badminton Ganda Campuran",
        daftarLomba: [
            { id: "voli_campuran_jumat", nama: "Voli Campuran", kategori: "Lapangan Voli", ikon: "fa-volleyball" },
            { id: "pes_2026_1vs1_jumat", nama: "PES 2026 1vs1", kategori: "Arena E-Sport", ikon: "fa-gamepad" },
            { id: "badminton_ganda_campuran_jumat", nama: "Badminton Ganda Campuran", kategori: "Lapangan Badminton", ikon: "fa-feather" }
        ]
    },
    6: {
        namaHari: "Sabtu",
        tema: "Voli Campuran & Badminton Ganda Campuran",
        daftarLomba: [
            { id: "voli_campuran_sabtu", nama: "Voli Campuran", kategori: "Lapangan Voli", ikon: "fa-volleyball" },
            { id: "badminton_ganda_campuran_sabtu", nama: "Badminton Ganda Campuran", kategori: "Lapangan Badminton", ikon: "fa-feather" }
        ]
    },
    0: {
        namaHari: "Minggu",
        tema: "Ganesha Run & Spotsal",
        daftarLomba: [
            { id: "ganesha_run", nama: "Ganesha Run", kategori: "Rute Lari SPOTESHA", ikon: "fa-person-running" },
            { id: "spotsal", nama: "Spotsal", kategori: "Lapangan Utama", ikon: "fa-futbol" }
        ]
    }
};

// Jadwal aktif untuk form peserta (selalu ikut tanggal/hari berjalan)
let activeDayName = "Senin";
let activeScheduleLabel = "Senin";

// Jadwal aktif untuk panel admin (bisa dipilih tanggal/harinya untuk lihat lomba & input absensi)
let adminSelectedDayName = "Senin";
let adminSelectedScheduleLabel = "Senin";

document.addEventListener("DOMContentLoaded", () => {
    setupWebAccessGate();
    createFireParticles();
    initRippleButtons();
    populateKelasOptions("kelasSelect");
    populateKelasOptions("adminKelasSelect");
    populateAdminCalendarOptions();
    updateCalendarAndLomba();
    updateAdminCalendarView();
    setupEventListeners();
    listenRealtimeFirebase();
    populateKelasOptions("targetKelasSelect");
    setupTargetFeature();
    listenRealtimeTargets();

    // Listener mandiri khusus tombol mata gerbang akses
    const toggleBtn = document.getElementById("toggleGatePass");
    const gateInput = document.getElementById("accessCodeInput");
    if (toggleBtn && gateInput) {
        toggleBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isPass = gateInput.type === "password";
            gateInput.type = isPass ? "text" : "password";
            toggleBtn.innerHTML = isPass
                ? '<i class="fa-solid fa-eye-slash"></i>'
                : '<i class="fa-solid fa-eye"></i>';
        });
    }

    // Listener mandiri khusus tombol mata modal panitia
    const toggleAdminBtn = document.getElementById("toggleAdminPass");
    const adminCodeInput = document.getElementById("adminCodeInput");
    if (toggleAdminBtn && adminCodeInput) {
        toggleAdminBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isPass = adminCodeInput.type === "password";
            adminCodeInput.type = isPass ? "text" : "password";
            toggleAdminBtn.innerHTML = isPass
                ? '<i class="fa-solid fa-eye-slash"></i>'
                : '<i class="fa-solid fa-eye"></i>';
        });
    }

    setInterval(updateClockOnly, 1000);
});

function listenRealtimeFirebase() {
    db.ref(DB_PATH).on("value", (snapshot) => {
        const val = snapshot.val();
        const parsed = [];

        if (val) {
            Object.keys(val).forEach((firebaseKey) => {
                parsed.push({
                    firebaseKey,
                    ...val[firebaseKey]
                });
            });
            parsed.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        }

        liveAttendanceList = parsed;
        renderAdminTable();
        renderTargetTable();
    }, (error) => {
        console.error("Gagal membaca data Firebase:", error);
    });
}

function populateKelasOptions(selectId) {
    const kelasSelect = document.getElementById(selectId);
    if (!kelasSelect) return;

    const tingkatList = ["X", "XI", "XII"];
    tingkatList.forEach(tingkat => {
        const optGroup = document.createElement("optgroup");
        optGroup.label = `--- KELAS ${tingkat} ---`;

        for (let i = 1; i <= 10; i++) {
            const option = document.createElement("option");
            const namaKelas = `${tingkat}-${i}`;
            option.value = namaKelas;
            option.textContent = `Kelas ${namaKelas}`;
            optGroup.appendChild(option);
        }

        kelasSelect.appendChild(optGroup);
    });
}

function populateAdminCalendarOptions() {
    const simSelect = document.getElementById("adminDaySimulator");
    if (!simSelect) return;

    const tanggalSpesifik = [
        { val: "date:2026-12-15", text: "Selasa (15-12-2026)" },
        { val: "date:2026-12-16", text: "Rabu (16-12-2026)" },
        { val: "date:2026-12-17", text: "Kamis (17-12-2026)" },
        { val: "date:2026-12-18", text: "Jumat (18-12-2026)" },
        { val: "date:2026-12-21", text: "Senin (21-12-2026)" }
    ];

    const groupDates = document.createElement("optgroup");
    groupDates.label = "Jadwal Tanggal SPOTESHA";
    tanggalSpesifik.forEach(item => {
        const opt = document.createElement("option");
        opt.value = item.val;
        opt.textContent = item.text;
        groupDates.appendChild(opt);
    });
    simSelect.appendChild(groupDates);
}

function formatLocalDateISO(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function resolveScheduleForSelection(simulatorVal) {
    const now = new Date();

    if (simulatorVal && simulatorVal.startsWith("date:")) {
        const isoDate = simulatorVal.replace("date:", "");
        const exact = JADWAL_PER_TANGGAL[isoDate];
        const dayIdx = new Date(`${isoDate}T00:00:00`).getDay();
        const dayName = JADWAL_LOMBA_HARIAN[dayIdx].namaHari;
        return {
            dayName,
            headingText: `${exact.labelHari} — ${exact.tema}`,
            daftarLomba: exact.daftarLomba
        };
    }

    const todayISO = formatLocalDateISO(now);
    if (JADWAL_PER_TANGGAL[todayISO]) {
        const exact = JADWAL_PER_TANGGAL[todayISO];
        const dayName = JADWAL_LOMBA_HARIAN[now.getDay()].namaHari;
        return {
            dayName,
            headingText: `${exact.labelHari} — ${exact.tema}`,
            daftarLomba: exact.daftarLomba
        };
    }

    const dayIdx = now.getDay();
    const fallback = JADWAL_LOMBA_HARIAN[dayIdx];
    return {
        dayName: fallback.namaHari,
        headingText: `Hari ${fallback.namaHari} — ${fallback.tema}`,
        daftarLomba: fallback.daftarLomba
    };
}

function updateCalendarAndLomba() {
    const schedule = resolveScheduleForSelection("auto");

    activeDayName = schedule.dayName;
    activeScheduleLabel = schedule.headingText;

    document.getElementById("currentDayDisplay").textContent = schedule.headingText;
    updateClockOnly();

    const lombaGrid = document.getElementById("lombaOptionsGrid");
    lombaGrid.innerHTML = "";

    document.getElementById("lombaHelperText").innerHTML =
        `Menampilkan <strong>${schedule.daftarLomba.length} cabang lomba</strong> untuk <strong>${schedule.headingText}</strong>. Klik salah satu kartu di bawah:`;

    schedule.daftarLomba.forEach((lomba) => {
        const label = document.createElement("label");
        label.className = "lomba-option-card";
        label.innerHTML = `
            <input type="radio" name="pilihanLomba" value="${escapeHTML(lomba.nama)}">
            <div class="lomba-card-content">
                <div class="lomba-icon-circle">
                    <i class="fa-solid ${lomba.ikon}"></i>
                </div>
                <div class="lomba-info">
                    <h4>${escapeHTML(lomba.nama)}</h4>
                    <span><i class="fa-solid fa-location-dot"></i> ${escapeHTML(lomba.kategori)}</span>
                </div>
                <div class="radio-indicator"></div>
            </div>
        `;
        lombaGrid.appendChild(label);
    });
}

function updateAdminCalendarView() {
    const simSelect = document.getElementById("adminDaySimulator");
    const infoBox = document.getElementById("adminSelectedScheduleInfo");
    const lombaSelect = document.getElementById("adminLombaSelect");
    const errBox = document.getElementById("adminQuickError");

    if (!simSelect || !infoBox || !lombaSelect) return;

    const schedule = resolveScheduleForSelection(simSelect.value);
    adminSelectedDayName = schedule.dayName;
    adminSelectedScheduleLabel = schedule.headingText;

    const badgesHTML = schedule.daftarLomba
        .map(l => `<span style="display:inline-block; background:rgba(255,107,0,0.16); border:1px solid rgba(255,107,0,0.4); color:#ffd166; padding:3px 10px; border-radius:999px; font-size:12px; font-weight:600; margin:2px 4px 2px 0;">${escapeHTML(l.nama)}</span>`)
        .join("");

    infoBox.innerHTML = `
        <div style="margin-bottom:6px;"><strong style="color:#ffc700;">Jadwal Terpilih:</strong> ${escapeHTML(schedule.headingText)}</div>
        <div><strong style="color:#cbd5e1;">Cabang Lomba (${schedule.daftarLomba.length}):</strong> ${badgesHTML}</div>
    `;

    lombaSelect.innerHTML = `<option value="">-- Pilih Lomba --</option>`;
    schedule.daftarLomba.forEach(lomba => {
        const opt = document.createElement("option");
        opt.value = lomba.nama;
        opt.textContent = lomba.nama;
        lombaSelect.appendChild(opt);
    });

    if (errBox) errBox.textContent = "";
    renderAdminTable();
}

function updateClockOnly() {
    const now = new Date();
    const opsiTanggal = { day: 'numeric', month: 'long', year: 'numeric' };
    const tanggalStr = now.toLocaleDateString('id-ID', opsiTanggal);
    const jamStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    document.getElementById("currentDateDisplay").textContent =
        `${tanggalStr} • Pukul ${jamStr} WIB`;
}

function setupEventListeners() {
    document.getElementById("btnStartAbsensi").addEventListener("click", () => {
        document.getElementById("welcomeModal").classList.remove("active");
    });

    const adminSim = document.getElementById("adminDaySimulator");
    if (adminSim) {
        adminSim.addEventListener("change", updateAdminCalendarView);
    }

    const adminQuickForm = document.getElementById("adminQuickAttendanceForm");
    if (adminQuickForm) {
        adminQuickForm.addEventListener("submit", (e) => {
            e.preventDefault();
            handleAdminQuickSubmit();
        });
    }

    document.getElementById("attendanceForm").addEventListener("submit", (e) => {
        e.preventDefault();
        handleFormSubmit();
    });

    document.getElementById("btnCloseSuccess").addEventListener("click", () => {
        document.getElementById("successModal").classList.remove("active");
    });

    document.getElementById("btnOpenAdminModal").addEventListener("click", () => {
        document.getElementById("adminLoginError").textContent = "";
        document.getElementById("adminCodeInput").value = "";
        document.getElementById("adminLoginModal").classList.add("active");
        setTimeout(() => document.getElementById("adminCodeInput").focus(), 150);
    });

    document.getElementById("closeAdminLogin").addEventListener("click", () => {
        document.getElementById("adminLoginModal").classList.remove("active");
    });

    document.getElementById("adminLoginForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const inputCode = document.getElementById("adminCodeInput").value.trim();

        if (inputCode === ADMIN_SECRET_CODE) {
            document.getElementById("adminLoginModal").classList.remove("active");
            openAdminDashboard();
        } else {
            document.getElementById("adminLoginError").textContent =
                "Kode Admin salah! Silakan cek kembali kode panitia.";
        }
    });

    document.getElementById("btnLogoutAdmin").addEventListener("click", () => {
        document.getElementById("adminSection").classList.add("hidden");
        document.getElementById("participantSection").classList.remove("hidden");
    });

    document.getElementById("adminSearchInput").addEventListener("input", renderAdminTable);
    document.getElementById("adminFilterHari").addEventListener("change", renderAdminTable);
    document.getElementById("adminFilterKelas").addEventListener("change", renderAdminTable);

    document.getElementById("btnExportCSV").addEventListener("click", exportToCSV);

    document.getElementById("btnResetData").addEventListener("click", async () => {
        if (confirm("Yakin ingin menghapus SEMUA data responden absensi di Firebase? Tindakan ini tidak bisa dibatalkan.")) {
            try {
                await db.ref(DB_PATH).remove();
            } catch (err) {
                alert("Gagal menghapus data: " + err.message);
            }
        }
    });
}

async function saveAttendanceEntry(entryData) {
    await db.ref(DB_PATH).push(entryData);
}

async function handleAdminQuickSubmit() {
    const kelasVal = document.getElementById("adminKelasSelect").value.trim();
    const namaVal = document.getElementById("adminNamaInput").value.trim();
    const lombaVal = document.getElementById("adminLombaSelect").value.trim();
    const errBox = document.getElementById("adminQuickError");
    const btn = document.getElementById("btnAdminSubmitAbsensi");

    errBox.textContent = "";

    if (!kelasVal) {
        errBox.textContent = "Pilih kelas peserta terlebih dahulu!";
        return;
    }
    if (namaVal.length < 3) {
        errBox.textContent = "Masukkan nama peserta minimal 3 huruf!";
        return;
    }
    if (!lombaVal) {
        errBox.textContent = "Pilih cabang lomba pada jadwal hari ini!";
        return;
    }

    const isDuplicate = liveAttendanceList.some(item =>
        item.jadwalLabel === adminSelectedScheduleLabel &&
        item.kelas === kelasVal &&
        item.nama.toLowerCase() === namaVal.toLowerCase()
    );

    if (isDuplicate) {
        errBox.textContent = `Peserta "${namaVal}" (${kelasVal}) sudah tercatat pada jadwal "${adminSelectedScheduleLabel}"!`;
        return;
    }

    const now = new Date();
    const waktuFormatted = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
        " " + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const newEntry = {
        timestamp: Date.now(),
        hari: adminSelectedDayName,
        jadwalLabel: adminSelectedScheduleLabel,
        waktu: waktuFormatted,
        kelas: kelasVal,
        nama: namaVal,
        lomba: lombaVal,
        inputByAdmin: true
    };

    try {
        btn.disabled = true;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Menyimpan...</span>`;

        await saveAttendanceEntry(newEntry);

        document.getElementById("adminNamaInput").value = "";
        document.getElementById("adminLombaSelect").value = "";
        errBox.style.color = "#4ade80";
        errBox.textContent = `Tersimpan: ${namaVal} (${kelasVal}) — ${lombaVal} [${adminSelectedDayName}].`;
        setTimeout(() => {
            errBox.style.color = "#ff6b6b";
            errBox.textContent = "";
        }, 3500);
    } catch (error) {
        errBox.style.color = "#ff6b6b";
        errBox.textContent = "Gagal menyimpan ke Firebase: " + error.message;
    } finally {
        btn.disabled = false;
        btn.innerHTML = `<i class="fa-solid fa-user-plus"></i> <span>Simpan Absen</span>`;
    }
}

async function handleFormSubmit() {
    const kelasVal = document.getElementById("kelasSelect").value.trim();
    const namaVal = document.getElementById("namaInput").value.trim();
    const selectedLombaRadio = document.querySelector('input[name="pilihanLomba"]:checked');
    const submitBtn = document.getElementById("btnSubmitAbsensi");

    document.getElementById("errorKelas").textContent = "";
    document.getElementById("errorNama").textContent = "";
    document.getElementById("errorLomba").textContent = "";

    let isValid = true;

    if (!kelasVal) {
        document.getElementById("errorKelas").textContent = "Mohon pilih kelas kamu terlebih dahulu!";
        isValid = false;
    }

    if (namaVal.length < 3) {
        document.getElementById("errorNama").textContent = "Mohon masukkan nama lengkap minimal 3 huruf!";
        isValid = false;
    }

    if (!selectedLombaRadio) {
        document.getElementById("errorLomba").textContent = "Pilih 1 cabang lomba yang kamu ikuti hari ini!";
        isValid = false;
    }

    if (!isValid) return;

    const lombaVal = selectedLombaRadio.value;

    const isDuplicate = liveAttendanceList.some(item =>
        item.jadwalLabel === activeScheduleLabel &&
        item.kelas === kelasVal &&
        item.nama.toLowerCase() === namaVal.toLowerCase()
    );

    if (isDuplicate) {
        document.getElementById("errorLomba").textContent =
            `Peserta "${namaVal}" dari kelas ${kelasVal} sudah tercatat absen pada jadwal ini! (Tidak boleh dobel)`;
        return;
    }

    const now = new Date();
    const waktuFormatted = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
        " " + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const newEntry = {
        timestamp: Date.now(),
        hari: activeDayName,
        jadwalLabel: activeScheduleLabel,
        waktu: waktuFormatted,
        kelas: kelasVal,
        nama: namaVal,
        lomba: lombaVal
    };

    try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>MENYIMPAN KE SERVER...</span>`;

        await saveAttendanceEntry(newEntry);

        document.getElementById("receiptDetails").innerHTML = `
            <div><strong>Jadwal:</strong> ${escapeHTML(newEntry.jadwalLabel)}</div>
            <div><strong>Waktu Absen:</strong> ${escapeHTML(newEntry.waktu)} WIB</div>
            <div><strong>Kelas:</strong> ${escapeHTML(newEntry.kelas)}</div>
            <div><strong>Nama Peserta:</strong> ${escapeHTML(newEntry.nama)}</div>
            <div><strong>Cabang Lomba:</strong> <span style="color:#ffc700;font-weight:700;">${escapeHTML(newEntry.lomba)}</span></div>
        `;
        document.getElementById("successModal").classList.add("active");
        document.getElementById("attendanceForm").reset();
    } catch (error) {
        alert("Gagal menyimpan absensi ke database. Pastikan koneksi internet lancar dan aturan Firebase Realtime Database sudah aktif.\nDetail: " + error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> <span>KIRIM ABSENSI LOMBA</span>`;
    }
}

function openAdminDashboard() {
    document.getElementById("participantSection").classList.add("hidden");
    document.getElementById("adminSection").classList.remove("hidden");
    updateAdminCalendarView();
    renderAdminTable();
}

function renderAdminTable() {
    const data = liveAttendanceList;
    const searchKeyword = document.getElementById("adminSearchInput").value.toLowerCase();
    const filterHari = document.getElementById("adminFilterHari").value;
    const filterKelas = document.getElementById("adminFilterKelas").value;

    document.getElementById("statTotalPeserta").textContent = data.length;
    const hariIniCount = data.filter(d => d.hari === adminSelectedDayName).length;
    document.getElementById("statHariIni").textContent = `${hariIniCount} (${adminSelectedDayName})`;

    if (data.length > 0) {
        const counts = {};
        data.forEach(d => counts[d.lomba] = (counts[d.lomba] || 0) + 1);
        const topLomba = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
        document.getElementById("statLombaTop").textContent = topLomba;
    } else {
        document.getElementById("statLombaTop").textContent = "-";
    }

    const filtered = data.filter(item => {
        const matchName = (item.nama || "").toLowerCase().includes(searchKeyword);
        const matchHari = filterHari === "ALL" || item.hari === filterHari;
        const matchKelas = filterKelas === "ALL" || (item.kelas || "").startsWith(filterKelas);
        return matchName && matchHari && matchKelas;
    });

    const tbody = document.getElementById("adminTableBody");
    tbody.innerHTML = "";

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center; padding:28px; color:#94a3b8;">
                    Belum ada data responden yang sesuai filter.
                </td>
            </tr>
        `;
        return;
    }

    filtered.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${escapeHTML(item.hari)}</strong><br><small style="color:#94a3b8;">${escapeHTML(item.waktu)}</small></td>
            <td><span class="badge-kelas">${escapeHTML(item.kelas)}</span></td>
            <td><strong>${escapeHTML(item.nama)}</strong></td>
            <td><span class="badge-lomba">${escapeHTML(item.lomba)}</span></td>
            <td>
                <button class="btn-delete-row" onclick="deleteSingleRow('${item.firebaseKey}')" title="Hapus baris ini">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

window.deleteSingleRow = async function(firebaseKey) {
    if (!confirm("Hapus data absensi peserta ini dari Firebase?")) return;
    try {
        await db.ref(`${DB_PATH}/${firebaseKey}`).remove();
    } catch (err) {
        alert("Gagal menghapus baris: " + err.message);
    }
};

function exportToCSV() {
    const data = liveAttendanceList;
    if (data.length === 0) {
        alert("Belum ada data absensi untuk diunduh!");
        return;
    }

    let csvContent = "No,Hari,Waktu Absen,Kelas,Nama Peserta,Cabang Lomba\n";
    data.forEach((item, idx) => {
        csvContent += `${idx + 1},"${item.hari}","${item.waktu}","${item.kelas}","${item.nama.replace(/"/g, '""')}","${item.lomba}"\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Rekap_Absensi_SPOTESHA_2026_${adminSelectedDayName}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function createFireParticles() {
    const container = document.getElementById("fireParticles");
    for (let i = 0; i < 24; i++) {
        const ember = document.createElement("span");
        ember.style.left = Math.random() * 100 + "vw";
        ember.style.animationDuration = (5 + Math.random() * 7) + "s";
        ember.style.animationDelay = (Math.random() * 5) + "s";
        container.appendChild(ember);
    }
}

function initRippleButtons() {
    document.addEventListener("click", function(e) {
        const btn = e.target.closest(".ripple-btn");
        if (!btn) return;

        const circle = document.createElement("span");
        const diameter = Math.max(btn.clientWidth, btn.clientHeight);
        const radius = diameter / 2;
        const rect = btn.getBoundingClientRect();

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${e.clientX - rect.left - radius}px`;
        circle.style.top = `${e.clientY - rect.top - radius}px`;
        circle.classList.add("ripple-effect");

        const existingRipple = btn.querySelector(".ripple-effect");
        if (existingRipple) existingRipple.remove();

        btn.appendChild(circle);
    });
}

const WEB_ACCESS_CODE = "ganesha1";
const ACCESS_STORAGE_KEY = "spotesha_2026_gate_unlocked";

function unlockWebGate(instant = false) {
    const form = document.getElementById("accessGateForm");
    const gateCard = document.getElementById("accessGateBox") || (form ? form.closest("#accessGateBox, .gate-box, .gate-card") : null);
    const overlay =
        document.getElementById("accessGateOverlay") ||
        document.querySelector(".gate-overlay") ||
        (gateCard ? gateCard.parentElement : null);
    const lockIcon = document.getElementById("gateLockIcon");
    const feedback = document.getElementById("gateFeedback");

    if (lockIcon) {
        lockIcon.classList.add("is-open");
        lockIcon.innerHTML = '<i class="fa-solid fa-lock-open"></i>';
    }
    if (feedback) {
        feedback.className = "gate-feedback success";
        feedback.textContent = "Kode valid! Membuka halaman...";
    }

    const finishUnlock = () => {
        if (gateCard) {
            gateCard.classList.add("unlocked");
            gateCard.classList.add("is-hidden");
            gateCard.hidden = true;
            gateCard.style.setProperty("display", "none", "important");
        }
        if (overlay && overlay !== document.body && overlay !== document.documentElement) {
            overlay.classList.add("is-hidden");
            overlay.hidden = true;
            overlay.style.setProperty("display", "none", "important");
            overlay.remove();
        }
        document.body.classList.remove("gate-locked");
        document.body.style.overflow = "";
    };

    if (instant) {
        finishUnlock();
        return;
    }

    setTimeout(finishUnlock, 550);
}

function setupWebAccessGate() {
    const form = document.getElementById("accessGateForm");
    const input = document.getElementById("accessCodeInput");
    const toggleBtn = document.getElementById("toggleGatePass");
    const gateCard = document.getElementById("accessGateBox");
    const feedback = document.getElementById("gateFeedback");
    const overlay = document.getElementById("accessGateOverlay");

    if (!form || !input) {
        console.warn("accessGateForm atau accessCodeInput tidak ditemukan di index.html");
        return;
    }

    if (sessionStorage.getItem(ACCESS_STORAGE_KEY) === "true") {
        unlockWebGate(true);
        return;
    }

    document.body.classList.add("gate-locked");
    if (overlay) overlay.classList.remove("is-hidden");

    if (toggleBtn) {
        toggleBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isPass = input.type === "password";
            input.type = isPass ? "text" : "password";
            toggleBtn.innerHTML = isPass
                ? '<i class="fa-solid fa-eye-slash"></i>'
                : '<i class="fa-solid fa-eye"></i>';
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const entered = input.value.trim();

        if (entered === WEB_ACCESS_CODE) {
            sessionStorage.setItem(ACCESS_STORAGE_KEY, "true");
            unlockWebGate(false);
        } else {
            if (feedback) {
                feedback.className = "gate-feedback error";
                feedback.textContent = "Kode akses salah. Coba periksa kembali.";
            }
            if (gateCard) {
                gateCard.classList.remove("shake");
                void gateCard.offsetWidth;
                gateCard.classList.add("shake");
            }
            input.select();
        }
    });
    
    // Mode bypass sementara: langsung buka akses tanpa menghapus logika di bawah
    unlockWebGate(true);
    return;
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupWebAccessGate);
} else {
    setupWebAccessGate();
}

function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, match => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[match]));
}

const TARGET_DB_PATH = "spotesha_2026_target_peserta";
let liveTargetList = [];

function getAllUniqueLombaNames() {
    const setNama = new Set();

    if (typeof JADWAL_LOMBA_HARIAN !== "undefined") {
        Object.values(JADWAL_LOMBA_HARIAN).forEach(h => {
            (h.daftarLomba || []).forEach(l => setNama.add(l.nama));
        });
    }
    if (typeof JADWAL_PER_TANGGAL !== "undefined") {
        Object.values(JADWAL_PER_TANGGAL).forEach(t => {
            (t.daftarLomba || []).forEach(l => setNama.add(l.nama));
        });
    }

    return Array.from(setNama);
}

function populateTargetLombaOptions(selectedHari) {
    const select = document.getElementById("targetLombaSelect");
    if (!select) return;

    const currentVal = select.value;
    let lombaList = [];

    if (typeof JADWAL_LOMBA_HARIAN !== "undefined") {
        const hariObj = Object.values(JADWAL_LOMBA_HARIAN).find(h => h.namaHari === selectedHari);
        if (hariObj && Array.isArray(hariObj.daftarLomba)) {
            lombaList = hariObj.daftarLomba.map(l => l.nama);
        }
    }

    if (lombaList.length === 0) {
        lombaList = getAllUniqueLombaNames();
    }

    select.innerHTML = `<option value="">-- Pilih Lomba --</option>`;
    lombaList.forEach(namaLomba => {
        const opt = document.createElement("option");
        opt.value = namaLomba;
        opt.textContent = namaLomba;
        select.appendChild(opt);
    });

    if (currentVal && lombaList.includes(currentVal)) {
        select.value = currentVal;
    }
}

function listenRealtimeTargets() {
    db.ref(TARGET_DB_PATH).on("value", (snapshot) => {
        const val = snapshot.val();
        const parsed = [];

        if (val) {
            Object.keys(val).forEach((key) => {
                parsed.push({
                    targetKey: key,
                    ...val[key]
                });
            });
            parsed.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        }

        liveTargetList = parsed;
        renderTargetTable();
    }, (error) => {
        console.error("Gagal membaca target peserta Firebase:", error);
    });
}

function countMatchingAttendance(targetItem) {
    const tHari = (targetItem.hari || "").trim().toLowerCase();
    const tKelas = (targetItem.kelas || "").trim().toLowerCase();
    const tLomba = (targetItem.lomba || "").trim().toLowerCase();

    return liveAttendanceList.filter(att => {
        const aHari = (att.hari || "").trim().toLowerCase();
        const aKelas = (att.kelas || "").trim().toLowerCase();
        const aLomba = (att.lomba || "").trim().toLowerCase();
        return aHari === tHari && aKelas === tKelas && aLomba === tLomba;
    }).length;
}

function renderTargetTable() {
    const tbody = document.getElementById("adminTargetTableBody");
    if (!tbody) return;

    const filterHari = document.getElementById("targetFilterHari")?.value || "ALL";
    const filterStatus = document.getElementById("targetFilterStatus")?.value || "ALL";

    const enriched = liveTargetList.map(item => {
        const matchCount = countMatchingAttendance(item);
        return {
            ...item,
            matchCount,
            isDone: matchCount > 0
        };
    });

    const filtered = enriched.filter(item => {
        const okHari = filterHari === "ALL" || item.hari === filterHari;
        const okStatus =
            filterStatus === "ALL" ||
            (filterStatus === "SUDAH" && item.isDone) ||
            (filterStatus === "BELUM" && !item.isDone);
        return okHari && okStatus;
    });

    tbody.innerHTML = "";

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center; padding:22px; color:#94a3b8;">
                    Belum ada target kelas & lomba pada filter ini.
                </td>
            </tr>
        `;
        return;
    }

    filtered.forEach((item, idx) => {
        const statusBadge = item.isDone
            ? `<span style="background:rgba(34,197,94,0.18); border:1px solid #22c55e; color:#4ade80; padding:4px 10px; border-radius:999px; font-size:0.78rem; font-weight:700;">Sudah Absen (${item.matchCount}x)</span>`
            : `<span style="background:rgba(248,113,113,0.16); border:1px solid #ef4444; color:#fca5a5; padding:4px 10px; border-radius:999px; font-size:0.78rem; font-weight:700;">Belum Absen</span>`;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${idx + 1}</td>
            <td><strong>${escapeHTML(item.hari)}</strong></td>
            <td><span class="badge-kelas">${escapeHTML(item.kelas)}</span></td>
            <td><span class="badge-lomba">${escapeHTML(item.lomba)}</span></td>
            <td>${statusBadge}</td>
            <td>
                <button type="button" class="btn-delete-row" onclick="deleteTargetRow('${item.targetKey}')" title="Hapus target ini">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

window.deleteTargetRow = async function(targetKey) {
    if (!confirm("Hapus target kelas & lomba ini?")) return;
    try {
        await db.ref(`${TARGET_DB_PATH}/${targetKey}`).remove();
    } catch (err) {
        alert("Gagal menghapus target: " + err.message);
    }
};

function exportTargetToCSV() {
    const filterHari = document.getElementById("targetFilterHari")?.value || "ALL";
    const filterStatus = document.getElementById("targetFilterStatus")?.value || "ALL";

    const rows = liveTargetList
        .map(item => {
            const matchCount = countMatchingAttendance(item);
            return {
                ...item,
                matchCount,
                isDone: matchCount > 0
            };
        })
        .filter(item => {
            const okHari = filterHari === "ALL" || item.hari === filterHari;
            const okStatus =
                filterStatus === "ALL" ||
                (filterStatus === "SUDAH" && item.isDone) ||
                (filterStatus === "BELUM" && !item.isDone);
            return okHari && okStatus;
        });

    if (rows.length === 0) {
        alert("Belum ada data target untuk diunduh!");
        return;
    }

    let csv = "No,Hari,Kelas,Cabang Lomba,Status Absensi,Jumlah Absen Masuk\n";
    rows.forEach((item, i) => {
        const statusText = item.isDone ? "Sudah Absen" : "Belum Absen";
        csv += `${i + 1},"${item.hari}","${item.kelas}","${String(item.lomba).replace(/"/g, '""')}","${statusText}",${item.matchCount}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Target_Absensi_H1_SPOTESHA_2026_${filterHari}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function setupTargetFeature() {
    const hariSelect = document.getElementById("targetHariSelect");
    const form = document.getElementById("adminTargetForm");
    const errBox = document.getElementById("targetFormError");
    const btn = document.getElementById("btnAddTargetPeserta");

    if (hariSelect) {
        populateTargetLombaOptions(hariSelect.value);
        hariSelect.addEventListener("change", () => {
            populateTargetLombaOptions(hariSelect.value);
        });
    }

    document.getElementById("targetFilterHari")?.addEventListener("change", renderTargetTable);
    document.getElementById("targetFilterStatus")?.addEventListener("change", renderTargetTable);
    document.getElementById("btnExportTargetCSV")?.addEventListener("click", exportTargetToCSV);

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (errBox) {
                errBox.style.color = "#ff6b6b";
                errBox.textContent = "";
            }

            const hariVal = document.getElementById("targetHariSelect")?.value.trim() || "";
            const kelasVal = document.getElementById("targetKelasSelect")?.value.trim() || "";
            const lombaVal = document.getElementById("targetLombaSelect")?.value.trim() || "";

            if (!hariVal || !kelasVal || !lombaVal) {
                if (errBox) errBox.textContent = "Lengkapi Hari, Kelas Target, dan Cabang Lomba terlebih dahulu!";
                return;
            }

            const alreadyExists = liveTargetList.some(t =>
                (t.hari || "").toLowerCase() === hariVal.toLowerCase() &&
                (t.kelas || "").toLowerCase() === kelasVal.toLowerCase() &&
                (t.lomba || "").toLowerCase() === lombaVal.toLowerCase()
            );

            if (alreadyExists) {
                if (errBox) errBox.textContent = `Target ${kelasVal} — ${lombaVal} pada hari ${hariVal} sudah ada!`;
                return;
            }

            try {
                if (btn) {
                    btn.disabled = true;
                    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Menyimpan...</span>`;
                }

                await db.ref(TARGET_DB_PATH).push({
                    hari: hariVal,
                    kelas: kelasVal,
                    lomba: lombaVal,
                    createdAt: Date.now()
                });

                if (errBox) {
                    errBox.style.color = "#4ade80";
                    errBox.textContent = `Target tersimpan: ${kelasVal} — ${lombaVal} (${hariVal}).`;
                    setTimeout(() => {
                        errBox.style.color = "#ff6b6b";
                        errBox.textContent = "";
                    }, 3000);
                }
            } catch (err) {
                if (errBox) {
                    errBox.style.color = "#ff6b6b";
                    errBox.textContent = "Gagal menyimpan target ke Firebase: " + err.message;
                }
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = `<i class="fa-solid fa-plus-circle"></i> <span>Tambah Target</span>`;
                }
            }
        });
    }
}