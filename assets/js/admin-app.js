// State Global Admin
let adminToken = sessionStorage.getItem('adminToken');
let allStudents = [];
let currentStudentId = null;
let currentEditSkillId = null;
const API_BASE_URL = "/api/";

// Element Selectors
const loginContainer = document.getElementById('login-container');
const dashboardContainer = document.getElementById('dashboard-container');
const skillsModal = document.getElementById('skills-modal');
const skillFormModal = document.getElementById('skill-form-modal');

// Inisialisasi
document.addEventListener('DOMContentLoaded', () => {
    if (adminToken) showDashboard();
    else showLogin();

    // Event Listeners
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    document.getElementById('search-input').addEventListener('input', handleSearch);
    document.getElementById('close-skills-modal-btn').addEventListener('click', () => skillsModal.classList.add('hidden'));
    document.getElementById('add-skill-btn').addEventListener('click', () => openSkillForm('add'));
    document.getElementById('close-skill-form-btn').addEventListener('click', () => skillFormModal.classList.add('hidden'));
    document.getElementById('cancel-skill-form-btn').addEventListener('click', () => skillFormModal.classList.add('hidden'));
    document.getElementById('skill-form').addEventListener('submit', handleSkillFormSubmit);
});

// --- AUTENTIKASI ---
function showLogin() {
    loginContainer.classList.remove('hidden');
    dashboardContainer.classList.add('hidden');
}

function showDashboard() {
    loginContainer.classList.add('hidden');
    dashboardContainer.classList.remove('hidden');
    loadStudents();
}

async function handleLogin(e) {
    e.preventDefault();
    const user = document.getElementById('login-username').value;
    const pass = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');
    
    errorEl.classList.add('hidden');
    
    try {
        const res = await fetch(`${API_BASE_URL}login/admin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user: user, pass: pass })
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.message || data.title || "Login gagal");
        
        // Ambil token dari response backend
        if (data.token) {
            adminToken = data.token;
            sessionStorage.setItem('adminToken', adminToken);
            showDashboard();
        } else {
            throw new Error("Token tidak ditemukan di response server.");
        }
    } catch (error) {
        errorEl.textContent = error.message;
        errorEl.classList.remove('hidden');
    }
}

function handleLogout() {
    sessionStorage.removeItem('adminToken');
    adminToken = null;
    showLogin();
}

// --- DATA SISWA & TABEL ---
async function loadStudents(searchQuery = '') {
    const tableBody = document.getElementById('siswa-table-body');
    tableBody.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-gray-500">Memuat data...</td></tr>`;
    
    try {
        const res = await fetch(`${API_BASE_URL}siswa`);
        if (!res.ok) throw new Error("Gagal memuat data siswa");
        
        allStudents = await res.json();
        
        const filtered = allStudents.filter(s => s.nama.toLowerCase().includes(searchQuery.toLowerCase()));
        
        if (filtered.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-gray-500">Siswa tidak ditemukan.</td></tr>`;
            return;
        }

        tableBody.innerHTML = filtered.map(student => `
            <tr>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                            ${getInitials(student.nama)}
                        </div>
                        <div class="ml-4">
                            <div class="text-sm font-medium text-gray-900">${student.nama}</div>
                            <div class="text-xs text-gray-500 md:hidden">${student.ttl}</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">${student.ttl}</td>
                <td class="px-6 py-4 whitespace-nowrap text-center">
                    <button onclick="openSkillsModal(${student.id}, '${student.nama}')" class="bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors inline-flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Kelola Keahlian
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tableBody.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-red-500">${error.message}</td></tr>`;
    }
}

function handleSearch(e) {
    loadStudents(e.target.value);
}

// --- KEAHLIAN CRUD ---
async function openSkillsModal(studentId, studentName) {
    currentStudentId = studentId;
    document.getElementById('skills-modal-student-name').textContent = studentName;
    skillsModal.classList.remove('hidden');
    await loadStudentSkills(studentId);
}

async function loadStudentSkills(studentId) {
    const container = document.getElementById('skills-list-container');
    container.innerHTML = `<div class="col-span-2 text-center py-8 text-gray-500">Memuat keahlian...</div>`;

    try {
        const res = await fetch(`${API_BASE_URL}siswa/kahlian?siswaId=${studentId}`);
        if (!res.ok) throw new Error("Gagal memuat keahlian");
        
        const skills = await res.json();
        
        if (skills.length === 0) {
            container.innerHTML = `<div class="col-span-2 text-center py-8 text-gray-500">Belum ada keahlian. Klik "Tambah Keahlian" untuk menambahkan.</div>`;
            return;
        }

        container.innerHTML = skills.map(skill => `
            <div class="admin-skill-card p-4 rounded-xl shadow-sm">
                <button onclick="handleDeleteSkill(${skill.id})" class="delete-skill-btn" title="Hapus">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
                <button onclick="openSkillForm('edit', ${skill.id}, '${skill.keahlian}', ${skill.nilai})" class="edit-skill-btn" title="Edit">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                </button>
                <h4 class="font-bold text-gray-900 pr-8">${skill.keahlian}</h4>
                <div class="mt-2 flex items-center">
                    <span class="text-xs font-medium text-gray-500 mr-2">Nilai:</span>
                    <span class="text-sm font-bold ${skill.nilai >= 80 ? 'text-green-600' : skill.nilai >= 60 ? 'text-yellow-600' : 'text-red-600'}">${skill.nilai}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        container.innerHTML = `<div class="col-span-2 text-center py-8 text-red-500">${error.message}</div>`;
    }
}

function openSkillForm(mode, skillId = null, nama = '', nilai = '') {
    currentEditSkillId = skillId;
    const titleEl = document.getElementById('skill-form-title');
    
    if (mode === 'add') {
        titleEl.textContent = "Tambah Keahlian";
        document.getElementById('skill-id-edit').value = '';
        document.getElementById('skill-nama-input').value = '';
        document.getElementById('skill-nilai-input').value = '';
    } else {
        titleEl.textContent = "Edit Keahlian";
        document.getElementById('skill-id-edit').value = skillId;
        document.getElementById('skill-nama-input').value = nama;
        document.getElementById('skill-nilai-input').value = nilai;
    }
    
    skillFormModal.classList.remove('hidden');
}

async function handleSkillFormSubmit(e) {
    e.preventDefault();
    const idEdit = document.getElementById('skill-id-edit').value;
    const nama = document.getElementById('skill-nama-input').value;
    const nilai = parseInt(document.getElementById('skill-nilai-input').value);

    // PASTIKAN MENGGUNAKAN BACKTICK (`)
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}` 
    };

    try {
        let res;
        if (idEdit) {
            // MODE EDIT (PUT)
            res = await fetch(`${API_BASE_URL}siswa/edit-keahlian?id=${idEdit}`, {
                method: 'PUT',
                headers: headers,
                body: JSON.stringify({ keahlian: nama, nilai: nilai })
            });
        } else {
            // MODE TAMBAH (POST)
            res = await fetch(`${API_BASE_URL}siswa/tambah-keahlian`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({ id: currentStudentId, keahlian: nama, nilai: nilai })
            });
        }

        if (!res.ok) {
            let errMessage = "Operasi gagal di backend";
            try {
                const errData = await res.json();
                errMessage = errData.message || errData.title || errData.Pesan || JSON.stringify(errData);
            } catch(e) {}
            throw new Error(errMessage);
        }

        // Jika sukses, tutup form & refresh list
        skillFormModal.classList.add('hidden');
        await loadStudentSkills(currentStudentId);
        
    } catch (error) {
        console.error("Detail Error:", error);
        alert("Error: " + error.message);
    }
}

async function handleDeleteSkill(skillId) {
    const yakin = confirm("Apakah Anda yakin ingin menghapus keahlian ini?");
    if (!yakin) return;

    try {
        const res = await fetch(`${API_BASE_URL}siswa/hapus-keahlian?id=${skillId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${adminToken}` // PASTIKAN BACKTICK (`)
            }
        });

        if (!res.ok) {
            let errMessage = "Gagal menghapus";
            try {
                const errData = await res.json();
                errMessage = errData.message || errData.title || errData.Pesan || JSON.stringify(errData);
            } catch(e) {}
            throw new Error(errMessage);
        }

        // Refresh list
        await loadStudentSkills(currentStudentId);
    } catch (error) {
        console.error("Detail Error:", error);
        alert("Error: " + error.message);
    }
}

// Helper (Copy dari ui.js agar admin-app.js bisa berdiri sendiri)
function getInitials(name) {
    if (!name) return "?";
    const words = name.trim().split(/\s+/);
    if (words.length === 1) return words[0].charAt(0).toUpperCase();
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
}