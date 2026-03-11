// AVARA Smart Band Simulator
// Interactive JavaScript for AVARA Website

// State Management
const state = {
  networkConnected: false,
  whatsappRegistered: false,
  whatsappNumber: "",
  isWorn: false,
  comfortLevel: 0,
  batteryLevel: 75,
  heartRate: 0,
  isGeneratingEnergy: false,
  usageStartTime: null,
  isSOSActive: false,
  fallDetected: false,
};

// Initialize
document.addEventListener("DOMContentLoaded", function () {
  startHeartRateMonitor();
  startUsageTimer();
  startBatteryDrain();
  updateConnectionStatus();
});

// ==================== NETWORK CONNECTION ====================
function connectNetwork() {
  const statusEl = document.getElementById("networkStatus");
  statusEl.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> Menghubungkan...';
  statusEl.className = "status-message loading";

  // Simulate network connection
  setTimeout(() => {
    state.networkConnected = true;
    statusEl.innerHTML =
      '<i class="fa-solid fa-check-circle"></i> Terhubung ke WiFi';
    statusEl.className = "status-message success";
    updateConnectionStatus();
    showAlert(
      "Berhasil!",
      "Perangkat AVARA berhasil terhubung ke jaringan WiFi!",
    );
  }, 2000);
}

// ==================== WHATSAPP REGISTRATION ====================
function registerWhatsApp() {
  const input = document.getElementById("whatsappNumber");
  const number = input.value.trim();
  const statusEl = document.getElementById("whatsappStatus");

  if (!number) {
    showAlert("Error!", "Silakan masukkan nomor WhatsApp terlebih dahulu!");
    return;
  }

  if (!state.networkConnected) {
    showAlert("Error!", "Silakan hubungkan ke jaringan WiFi terlebih dahulu!");
    return;
  }

  statusEl.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> Mendaftarkan nomor...';
  statusEl.className = "status-message loading";
  statusEl.style.display = "block";

  setTimeout(() => {
    state.whatsappRegistered = true;
    state.whatsappNumber = number;

    // Show registered number with checkmark
    statusEl.innerHTML = `<i class="fa-solid fa-check-circle"></i> Nomor ${formatPhoneNumber(number)} terdaftar!`;
    statusEl.className = "status-message success";

    // Add registered badge to card
    const whatsappCard = document.querySelector('[data-step="2"]');
    if (whatsappCard && !whatsappCard.querySelector(".registered-badge")) {
      const badge = document.createElement("div");
      badge.className = "registered-badge";
      badge.innerHTML = '<i class="fa-solid fa-check"></i> Terdaftar';
      whatsappCard.appendChild(badge);
    }

    showAlert(
      "Berhasil!",
      `Nomor WhatsApp ${formatPhoneNumber(number)} berhasil didaftarkan untuk menerima notifikasi darurat.`,
    );
  }, 2000);
}

function formatPhoneNumber(phone) {
  if (phone.startsWith("0")) {
    return "+62" + phone.substring(1);
  }
  return phone;
}

// ==================== WEAR SIMULATOR ====================
function toggleWear() {
  const wearBtn = document.getElementById("wearButton");
  const wearText = document.getElementById("wearText");
  const wearStatus = document.getElementById("wearStatus");
  const comfortMeter = document.getElementById("comfortLevel");
  const comfortText = document.getElementById("comfortText");

  if (!state.isWorn) {
    // Putting on the watch
    wearBtn.innerHTML =
      '<i class="fa-solid fa-hand"></i> <span>Lepas Gelang</span>';
    wearText.textContent = "Lepas Gelang";
    wearStatus.innerHTML =
      '<i class="fa-solid fa-check"></i> Gelang terpasang di pergelangan tangan';

    // Animate comfort meter
    let comfort = 0;
    const comfortInterval = setInterval(() => {
      comfort += 10;
      comfortMeter.style.width = comfort + "%";
      if (comfort >= 75) {
        comfortText.textContent = "Sangat Nyaman";
        clearInterval(comfortInterval);
      }
    }, 100);

    state.isWorn = true;
    state.comfortLevel = 75;
    state.usageStartTime = new Date();
  } else {
    // Taking off the watch
    wearBtn.innerHTML =
      '<i class="fa-solid fa-hand"></i> <span>Pasang Gelang</span>';
    wearText.textContent = "Pasang Gelang";
    wearStatus.innerHTML =
      '<i class="fa-solid fa-info-circle"></i> Gelang telah dilepas';
    comfortMeter.style.width = "0%";
    comfortText.textContent = "Belum Terpasang";

    state.isWorn = false;
    state.comfortLevel = 0;
    state.usageStartTime = null;
  }
}

// ==================== SOS FUNCTIONALITY ====================
function triggerSOS(source) {
  if (!state.isWorn) {
    showAlert("Peringatan!", "Silakan pasang gelang terlebih dahulu!");
    return;
  }

  if (!state.whatsappRegistered) {
    showAlert(
      "Peringatan!",
      "Silakan daftar nomor WhatsApp keluarga terlebih dahulu!",
    );
    return;
  }

  const statusEl = document.getElementById("sosStatus");
  const sosButton = document.getElementById("sosButton");
  const watchMockup = document.getElementById("watchMockup");

  state.isSOSActive = true;

  // Visual feedback on watch - add vibration effect
  sosButton.classList.add("active");
  watchMockup.classList.add("vibrating");

  statusEl.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> Mengirim pesan darurat...';
  statusEl.className = "status-message warning";
  statusEl.style.display = "block";

  // Simulate sending WhatsApp message
  setTimeout(() => {
    const message = `⚠️ PERINGATAN DARURAT NEXORA ⚠️\n\nDari: Lansia\nWaktu: ${new Date().toLocaleString("id-ID")}\nLokasi: ${document.getElementById("gpsLocation").textContent}\n\nStatus: Tombol SOS ditekan\n\nMohon segera hubungi keluarga atau layanan darurat!`;

    showWhatsAppPreview(message);
    statusEl.innerHTML =
      '<i class="fa-solid fa-check-circle"></i> Pesan darurat terkirim ke WhatsApp!';
    statusEl.className = "status-message success";

    showAlert(
      "Darurat Terkirim!",
      "Pesan notifikasi darurat telah dikirim ke WhatsApp keluarga.",
    );

    // Stop vibration after 3 seconds
    setTimeout(() => {
      sosButton.classList.remove("active");
      watchMockup.classList.remove("vibrating");
      state.isSOSActive = false;
    }, 3000);
  }, 2000);
}

// ==================== FALL DETECTION ====================
function simulateFall() {
  if (!state.isWorn) {
    showAlert("Peringatan!", "Silakan pasang gelang terlebih dahulu!");
    return;
  }

  if (!state.whatsappRegistered) {
    showAlert(
      "Peringatan!",
      "Silakan daftar nomor WhatsApp keluarga terlebih dahulu!",
    );
    return;
  }

  const statusEl = document.getElementById("fallStatus");
  const watchScreen = document.getElementById("watchScreen");
  const watchMockup = document.getElementById("watchMockup");

  // Visual feedback - screen turns red + vibration
  watchScreen.classList.add("fall-detected");
  watchMockup.classList.add("vibrating");

  statusEl.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> Mendeteksi jatuh...';
  statusEl.className = "status-message warning";
  statusEl.style.display = "block";

  // Simulate fall detection
  setTimeout(() => {
    state.fallDetected = true;

    statusEl.innerHTML =
      '<i class="fa-solid fa-exclamation-triangle"></i> Jatuh terdeteksi! Mengirim notifikasi...';

    const message = `⚠️ DETEKSI JATUH - NEXORA ⚠️\n\nDari: Lansia\nWaktu: ${new Date().toLocaleString("id-ID")}\nLokasi: ${document.getElementById("gpsLocation").textContent}\n\n⚠️ PERHATIAN: Terdeteksi jatuh mendadak!\n\nMohon segera hubungi keluarga atau layanan darurat!`;

    setTimeout(() => {
      showWhatsAppPreview(message);
      statusEl.innerHTML =
        '<i class="fa-solid fa-check-circle"></i> Notifikasi jatuh terkirim!';
      statusEl.className = "status-message success";

      showAlert(
        "Jatuh Terdeteksi!",
        "Pesan notifikasi darurat telah dikirim ke WhatsApp keluarga.",
      );

      // Reset after 5 seconds
      setTimeout(() => {
        watchScreen.classList.remove("fall-detected");
        watchMockup.classList.remove("vibrating");
        state.fallDetected = false;
      }, 5000);
    }, 1500);
  }, 2000);
}

// ==================== KINETIC ENERGY GENERATOR ====================
function generateKineticEnergy() {
  if (!state.isWorn) {
    showAlert("Peringatan!", "Silakan pasang gelang terlebih dahulu!");
    return;
  }

  const kineticStatus = document.getElementById("kineticStatus");
  const energyLevel = document.getElementById("energyLevel");
  const batteryLevel = document.getElementById("batteryLevel");
  const batteryText = document.getElementById("batteryText");
  const batteryMonitor = document.getElementById("batteryMonitor");

  let energy = 0;
  state.isGeneratingEnergy = true;

  kineticStatus.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> Menghasilkan energi...';

  const energyInterval = setInterval(() => {
    energy += 5;
    energyLevel.style.width = Math.min(energy, 100) + "%";

    // Also increase battery
    if (energy % 20 === 0 && state.batteryLevel < 100) {
      state.batteryLevel = Math.min(state.batteryLevel + 1, 100);
      batteryLevel.style.width = state.batteryLevel + "%";
      batteryText.textContent = state.batteryLevel + "%";
      batteryMonitor.textContent = state.batteryLevel + "%";
    }

    if (energy >= 100) {
      clearInterval(energyInterval);
      state.isGeneratingEnergy = false;
      kineticStatus.innerHTML =
        '<i class="fa-solid fa-check-circle"></i> Energi berhasil disimpan!';
      energyLevel.style.width = "0%";

      showAlert(
        "Berhasil!",
        "Energi kinetik berhasil dikonversi menjadi daya baterai!",
      );
    }
  }, 100);
}

// ==================== HEART RATE MONITOR ====================
function startHeartRateMonitor() {
  const heartRateEl = document.getElementById("heartRate");
  const pulseTextEl = document.getElementById("pulseText");

  setInterval(() => {
    if (state.isWorn) {
      // Simulate realistic heart rate (60-100 BPM for resting)
      const rate = Math.floor(Math.random() * 40) + 60;
      state.heartRate = rate;
      heartRateEl.textContent = rate;
      pulseTextEl.textContent = rate;
    } else {
      heartRateEl.textContent = "--";
      pulseTextEl.textContent = "--";
    }
  }, 2000);
}

// ==================== GPS LOCATION ====================
function updateGPS() {
  const gpsEl = document.getElementById("gpsLocation");

  // Simulate GPS coordinates (Jakarta area)
  const lat = -6.2 + (Math.random() * 0.01 - 0.005);
  const lng = 106.8 + (Math.random() * 0.01 - 0.005);

  gpsEl.textContent = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

setInterval(updateGPS, 5000);
updateGPS(); // Initial call

// ==================== USAGE TIMER ====================
function startUsageTimer() {
  const usageTimeEl = document.getElementById("usageTime");

  setInterval(() => {
    if (state.usageStartTime) {
      const elapsed = Math.floor((new Date() - state.usageStartTime) / 1000);
      const hours = Math.floor(elapsed / 3600)
        .toString()
        .padStart(2, "0");
      const minutes = Math.floor((elapsed % 3600) / 60)
        .toString()
        .padStart(2, "0");
      const seconds = (elapsed % 60).toString().padStart(2, "0");
      usageTimeEl.textContent = `${hours}:${minutes}:${seconds}`;
    } else {
      usageTimeEl.textContent = "00:00:00";
    }
  }, 1000);
}

// ==================== BATTERY DRAIN SIMULATION ====================
function startBatteryDrain() {
  setInterval(() => {
    if (state.isWorn && !state.isGeneratingEnergy && state.batteryLevel > 0) {
      state.batteryLevel = Math.max(state.batteryLevel - 0.1, 0);

      const batteryLevelEl = document.getElementById("batteryLevel");
      const batteryTextEl = document.getElementById("batteryText");
      const batteryMonitorEl = document.getElementById("batteryMonitor");

      batteryLevelEl.style.width = state.batteryLevel + "%";
      batteryTextEl.textContent = Math.floor(state.batteryLevel) + "%";
      batteryMonitorEl.textContent = Math.floor(state.batteryLevel) + "%";
    }
  }, 10000); // Drain every 10 seconds
}

// ==================== CONNECTION STATUS ====================
function updateConnectionStatus() {
  const statusEl = document.getElementById("connectionStatus");
  if (state.networkConnected) {
    statusEl.classList.add("connected");
    statusEl.innerHTML = '<i class="fa-solid fa-wifi"></i> <span>Online</span>';
  } else {
    statusEl.classList.remove("connected");
    statusEl.innerHTML =
      '<i class="fa-solid fa-wifi"></i> <span>Offline</span>';
  }
}

// ==================== ALERT SYSTEM ====================
function showAlert(title, message) {
  const overlay = document.getElementById("alertOverlay");
  const alertTitle = document.getElementById("alertTitle");
  const alertMessage = document.getElementById("alertMessage");
  const alertIcon = document.getElementById("alertIcon");

  alertTitle.textContent = title;
  alertMessage.textContent = message;

  if (title.includes("Berhasil")) {
    alertIcon.innerHTML = '<i class="fa-solid fa-check-circle"></i>';
    alertIcon.className = "alert-icon success";
  } else if (title.includes("Error") || title.includes("Peringatan")) {
    alertIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
    alertIcon.className = "alert-icon warning";
  } else if (title.includes("Darurat") || title.includes("Jatuh")) {
    alertIcon.innerHTML = '<i class="fa-solid fa-bell"></i>';
    alertIcon.className = "alert-icon danger";
  }

  overlay.classList.add("active");
}

function closeAlert() {
  const overlay = document.getElementById("alertOverlay");
  overlay.classList.remove("active");
}

// ==================== WHATSAPP PREVIEW ====================
function showWhatsAppPreview(message) {
  const preview = document.getElementById("whatsappPreview");
  const wpMessage = document.getElementById("wpMessage");

  wpMessage.innerHTML = `
        <div class="wp-message sent">
            <p>${message.replace(/\n/g, "<br>")}</p>
            <span class="wp-time">${new Date().toLocaleTimeString("id-ID")}</span>
        </div>
    `;

  preview.classList.add("active");
}

function closeWhatsAppPreview() {
  const preview = document.getElementById("whatsappPreview");
  preview.classList.remove("active");
}

// ==================== WATCH INTERACTIONS ====================
document.getElementById("sosButton").addEventListener("click", function () {
  if (state.isWorn) {
    triggerSOS("watch");
  }
});

// Watch hover effects
document
  .getElementById("watchMockup")
  .addEventListener("mouseenter", function () {
    if (state.isWorn) {
      this.classList.add("hovered");
    }
  });

document
  .getElementById("watchMockup")
  .addEventListener("mouseleave", function () {
    this.classList.remove("hovered");
  });

// Smooth scroll for navigation
document.querySelectorAll("nav a").forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const targetId = this.getAttribute("href");
    const target = document.querySelector(targetId);
    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  });
});
