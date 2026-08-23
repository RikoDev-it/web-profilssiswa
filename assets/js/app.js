// State global untuk menyimpan data sementara
let allStudents = [];
let currentActiveStudent = null;
let currentStudentSkills = [];

// Inisialisasi saat DOM siap
document.addEventListener('DOMContentLoaded', initApp);

async function initApp() {
    ui.showLoading();
    try {
        const students = await api.getStudents();
        allStudents = students;
        ui.renderStudentGrid(allStudents);
        
        // Show success message temporarily
        showNotification('Data siswa berhasil dimuat!', 'success');
    } catch (error) {
        console.error(error);
        ui.showError();
    }

    // Event listener untuk klik kartu siswa
    document.getElementById('student-grid').addEventListener('click', handleCardClick);
    
    // Event listener tombol retry
    document.getElementById('retry-btn').addEventListener('click', initApp);
    
    // Event listener tombol close modal
    document.getElementById('close-modal-btn').addEventListener('click', ui.closeModal);
    
    // Event listener tombol print PDF
    document.getElementById('print-pdf-btn').addEventListener('click', handlePrintPDF);
    
    // Tutup modal jika klik di luar area modal content
    document.getElementById('student-modal').addEventListener('click', (e) => {
        if (e.target.id === 'student-modal') {
            ui.closeModal();
        }
    });
    
    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !document.getElementById('student-modal').classList.contains('hidden')) {
            ui.closeModal();
        }
    });
}

// Handle ketika kartu siswa diklik
async function handleCardClick(e) {
    const card = e.target.closest('[data-id]');
    if (!card) return;

    const studentId = parseInt(card.dataset.id);
    const student = allStudents.find(s => s.id === studentId);

    if (student) {
        currentActiveStudent = student;
        currentStudentSkills = []; // Reset skills state
        ui.openModal(student);

        // Fetch skill secara asinkron setelah modal terbuka
        try {
            const skills = await api.getStudentSkills(studentId);
            // Pastikan backend mengembalikan array, jika hanya object tunggal, bungkus dalam array
            currentStudentSkills = Array.isArray(skills) ? skills : [skills];
            ui.renderSkills(currentStudentSkills);
        } catch (error) {
            console.error("Gagal memuat keahlian:", error);
            ui.renderSkills([]); // Tampilkan pesan error di UI skill
            showNotification('Gagal memuat data keahlian', 'error');
        }
    }
}

// Handle tombol Print to PDF
function handlePrintPDF() {
    if (currentActiveStudent) {
        // Show loading state
        const btn = document.getElementById('print-pdf-btn');
        const originalContent = btn.innerHTML;
        btn.innerHTML = `
            <svg class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Menggenerate PDF...
        `;
        btn.disabled = true;
        
        // Simulate async PDF generation
        setTimeout(() => {
            try {
                pdfGenerator.generate(currentActiveStudent, currentStudentSkills);
                showNotification('PDF berhasil dibuat!', 'success');
            } catch (error) {
                console.error('PDF generation error:', error);
                showNotification('Gagal membuat PDF', 'error');
            } finally {
                // Restore button
                btn.innerHTML = originalContent;
                btn.disabled = false;
            }
        }, 1000);
    }
}

// Show notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300 ${
        type === 'success' ? 'bg-green-500 text-white' : 
        type === 'error' ? 'bg-red-500 text-white' : 
        'bg-blue-500 text-white'
    }`;
    
    notification.innerHTML = `
        <div class="flex items-center">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                ${
                    type === 'success' 
                    ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>'
                    : type === 'error'
                    ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>'
                    : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>'
                }
            </svg>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}
