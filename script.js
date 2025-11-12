let rooms = JSON.parse(localStorage.getItem("rooms")) || [];
let tenants = JSON.parse(localStorage.getItem("tenants")) || [];

const ctx = document.getElementById("occupancyChart");
let chart;

const roomModal = document.getElementById("roomModal");
const tenantModal = document.getElementById("tenantModal");

let editRoomIndex = null;
let editTenantIndex = null;

function saveData() {
  localStorage.setItem("rooms", JSON.stringify(rooms));
  localStorage.setItem("tenants", JSON.stringify(tenants));
  renderAll();
}

function renderAll() {
  renderRooms();
  renderTenants();
  updateChart();
  updateStats();
  refreshRoomSelect();
}

function renderRooms() {
  const roomList = document.getElementById("roomList");
  roomList.innerHTML = "";
  rooms.forEach((r, i) => {
    const occupant = tenants.find(t => t.room === r.number);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>Kamar ${r.number}</h3>
      <p>Status: <strong>${r.status}</strong></p>
      <p>Penghuni: ${occupant ? occupant.name : "-"}</p>
      <div>
        <button onclick="editRoom(${i})">Edit</button>
        <button class="delete" onclick="deleteRoom(${i})">Hapus</button>
      </div>
    `;
    roomList.appendChild(card);
  });
}

function renderTenants() {
  const tenantList = document.getElementById("tenantList");
  tenantList.innerHTML = "";
  tenants.forEach((t, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${t.name}</h3>
      <p>NIK: ${t.nik}</p>
      <p>Tanggal Masuk: ${t.date}</p>
      <p>Kamar: ${t.room}</p>
      <div>
        <button onclick="editTenant(${i})">Edit</button>
        <button class="delete" onclick="deleteTenant(${i})">Hapus</button>
      </div>
    `;
    tenantList.appendChild(card);
  });
}

function refreshRoomSelect() {
  const select = document.getElementById("tenantRoomSelect");
  select.innerHTML = "";
  rooms.forEach(r => {
    const opt = document.createElement("option");
    opt.value = r.number;
    opt.textContent = `${r.number} (${r.status})`;
    select.appendChild(opt);
  });
}

function updateChart() {
  const occupied = rooms.filter(r => r.status === "Ditempati").length;
  const available = rooms.filter(r => r.status === "Tersedia").length;
  const repair = rooms.filter(r => r.status === "Perbaikan").length;
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Ditempati", "Tersedia", "Perbaikan"],
      datasets: [{
        data: [occupied, available, repair],
        backgroundColor: ["#ff8c00", "#4caf50", "#f44336"]
      }]
    },
    options: { plugins: { legend: { position: "bottom" } } }
  });
}

function updateStats() {
  document.getElementById("totalRooms").textContent = rooms.length;
  document.getElementById("occupiedRooms").textContent = rooms.filter(r => r.status === "Ditempati").length;
  document.getElementById("availableRooms").textContent = rooms.filter(r => r.status === "Tersedia").length;
}

// ===== ROOM =====
document.getElementById("addRoomBtn").onclick = () => {
  editRoomIndex = null;
  document.getElementById("roomModalTitle").textContent = "Tambah Kamar";
  roomModal.classList.remove("hidden");
};
document.getElementById("cancelRoomBtn").onclick = () => roomModal.classList.add("hidden");
window.onclick = (e) => {
  if (e.target === roomModal) roomModal.classList.add("hidden");
  if (e.target === tenantModal) tenantModal.classList.add("hidden");
};

document.getElementById("saveRoomBtn").onclick = () => {
  const number = document.getElementById("roomNumber").value.trim();
  const status = document.getElementById("roomStatus").value;
  if (!number) return alert("Nomor kamar wajib diisi!");
  if (editRoomIndex === null) {
    rooms.push({ number, status });
  } else {
    rooms[editRoomIndex] = { number, status };
  }
  saveData();
  roomModal.classList.add("hidden");
};

function editRoom(i) {
  editRoomIndex = i;
  document.getElementById("roomModalTitle").textContent = "Edit Kamar";
  const r = rooms[i];
  document.getElementById("roomNumber").value = r.number;
  document.getElementById("roomStatus").value = r.status;
  roomModal.classList.remove("hidden");
}

function deleteRoom(i) {
  if (confirm("Yakin ingin hapus kamar ini?")) {
    const deletedRoom = rooms[i].number;
    tenants = tenants.filter(t => t.room !== deletedRoom);
    rooms.splice(i, 1);
    saveData();
  }
}

// ===== TENANT =====
document.getElementById("addTenantBtn").onclick = () => {
  editTenantIndex = null;
  document.getElementById("tenantModalTitle").textContent = "Tambah Penghuni";
  tenantModal.classList.remove("hidden");
};

document.getElementById("cancelTenantBtn").onclick = () => tenantModal.classList.add("hidden");

document.getElementById("saveTenantBtn").onclick = () => {
  const name = document.getElementById("tenantName").value.trim();
  const nik = document.getElementById("tenantNIK").value.trim();
  const date = document.getElementById("tenantDate").value;
  const room = document.getElementById("tenantRoomSelect").value;
  if (!name || !nik || !date || !room) return alert("Semua kolom wajib diisi!");

  if (editTenantIndex === null) {
    if (tenants.some(t => t.nik === nik)) return alert("NIK sudah terdaftar!");
    tenants.push({ name, nik, date, room });
  } else {
    const oldRoom = tenants[editTenantIndex].room;
    tenants[editTenantIndex] = { name, nik, date, room };
    // kalau kamar pindah, ubah status
    if (oldRoom !== room) {
      const oldR = rooms.find(r => r.number === oldRoom);
      if (oldR) oldR.status = "Tersedia";
    }
  }

  const currentRoom = rooms.find(r => r.number === room);
  if (currentRoom) currentRoom.status = "Ditempati";

  saveData();
  tenantModal.classList.add("hidden");
};

function editTenant(i) {
  editTenantIndex = i;
  document.getElementById("tenantModalTitle").textContent = "Edit Penghuni";
  const t = tenants[i];
  document.getElementById("tenantName").value = t.name;
  document.getElementById("tenantNIK").value = t.nik;
  document.getElementById("tenantDate").value = t.date;
  document.getElementById("tenantRoomSelect").value = t.room;
  tenantModal.classList.remove("hidden");
}

function deleteTenant(i) {
  if (confirm("Yakin ingin hapus penghuni ini?")) {
    const roomNum = tenants[i].room;
    tenants.splice(i, 1);
    const r = rooms.find(r => r.number === roomNum);
    if (r) r.status = "Tersedia";
    saveData();
  }
}

// Init
renderAll();
