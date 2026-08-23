// Helper: Mengambil inisial dari nama siswa
function getInitials(name) {
    if (!name) return "?";
    const words = name.trim().split(/\s+/);
    if (words.length === 1) return words[0].charAt(0).toUpperCase();
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
}

// Helper: Generate HTML untuk foto atau inisial
function renderPhoto(foto, nama, containerClass = "w-full h-48", textClass = "text-4xl") {
    if (foto) {
        return `
            <div class="relative ${containerClass} overflow-hidden">
                <img src="${foto}" alt="${nama}" class="w-full h-full object-cover transition-transform duration-500 hover:scale-110">
                <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
        `;
    } else {
        const initials = getInitials(nama);
        return `
            <div class="${containerClass} initial-avatar">
                <span class="${textClass} font-bold">${initials}</span>
            </div>
        `;
    }
}

// Render UI Elements
const ui = {
    // Menampilkan loading spinner
    showLoading() {
        document.getElementById('loading-state').classList.remove('hidden');
        document.getElementById('error-state').classList.add('hidden');
        document.getElementById('student-grid').classList.add('hidden');
    },

    // Menampilkan pesan error
    showError() {
        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('error-state').classList.remove('hidden');
        document.getElementById('student-grid').classList.add('hidden');
    },

    // Render grid kartu siswa dengan LAYOUT BARU (Horizontal)
    renderStudentGrid(students) {
        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('error-state').classList.add('hidden');
        const grid = document.getElementById('student-grid');
        grid.classList.remove('hidden');
        
        grid.innerHTML = students.map((student, index) => `
            <div class="student-card bg-white rounded-2xl shadow-md overflow-hidden cursor-pointer flex items-center p-4 transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group animate-slide-up" 
                 data-id="${student.id}" 
                 style="animation-delay: ${index * 0.05}s">
                
                <!-- Circular Photo / Initial Left -->
                <div class="flex-shrink-0 relative">
                    <div class="w-24 h-24 rounded-full overflow-hidden border-4 border-blue-50 shadow-md group-hover:border-blue-200 transition-colors duration-300 flex items-center justify-center">
                        ${renderPhoto(student.foto, student.nama, "w-full h-full rounded-full", "text-2xl")}
                    </div>
                    <!-- Small class badge on the photo -->
                    <div class="absolute bottom-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm border-2 border-white">
                        ${student.kelas}
                    </div>
                </div>
                
                <!-- Details Right -->
                <div class="ml-5 flex-1 min-w-0">
                    <h3 class="font-bold text-lg text-gray-900 truncate group-hover:text-blue-600 transition-colors duration-300">
                        ${student.nama}
                    </h3>
                    <p class="text-sm text-gray-500 flex items-center mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1.5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span class="truncate">${student.ttl}</span>
                    </p>
                    
                    <!-- Click for details indicator -->
                    <div class="flex items-center text-blue-600 text-sm font-semibold transition-colors group-hover:text-blue-700">
                        <span>Klik untuk detail</span>
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 ml-1 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </div>
                </div>
            </div>
        `).join('');
    },

    // Buka modal dan isi dengan data siswa (Tetap sama seperti sebelumnya)
    openModal(student) {
        const modal = document.getElementById('student-modal');
        
        document.getElementById('modal-name').textContent = student.nama;
        document.getElementById('modal-ttl').textContent = student.ttl;
        document.getElementById('modal-npsn').textContent = student.npsn;
        document.getElementById('modal-alamat').textContent = student.alamat;
        document.getElementById('modal-motto').textContent = `"${student.motto}"`;
        
        const photoContainer = document.getElementById('modal-photo-container');
        if (student.foto) {
            photoContainer.innerHTML = `
                <img src="${student.foto}" alt="${student.nama}" class="w-full h-full object-cover">
            `;
        } else {
            const initials = getInitials(student.nama);
            photoContainer.innerHTML = `
                <div class="w-full h-full initial-avatar">
                    <span class="text-4xl font-bold">${initials}</span>
                </div>
            `;
        }
        
        document.getElementById('skills-loading').classList.remove('hidden');
        document.getElementById('skills-container').innerHTML = '';
        document.getElementById('skills-count').textContent = '0 Keahlian';
        
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        const modalContent = modal.querySelector('.bg-white');
        modalContent.classList.add('modal-enter');
    },

    // Render data keahlian ke dalam modal (Tetap sama seperti sebelumnya)
    renderSkills(skills) {
        document.getElementById('skills-loading').classList.add('hidden');
        const container = document.getElementById('skills-container');
        
        document.getElementById('skills-count').textContent = `${skills.length} Keahlian`;
        
        if (!skills || skills.length === 0) {
            container.innerHTML = `
                <div class="col-span-2 text-center py-12">
                    <div class="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h4 class="text-lg font-semibold text-gray-600 mb-2">Belum Ada Data Keahlian</h4>
                    <p class="text-sm text-gray-400">Siswa ini belum memiliki data keahlian yang tersimpan.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = skills.map(skill => {
            const percentage = Math.min(100, Math.max(0, skill.nilai));
            const badgeClass = percentage >= 80 ? 'badge-success' : percentage >= 60 ? 'badge-warning' : 'badge-danger';
            const badgeText = percentage >= 80 ? 'Sangat Baik' : percentage >= 60 ? 'Baik' : 'Perlu Perbaikan';
            
            return `
                <div class="skill-card bg-white rounded-xl p-3 border border-gray-200">
                    <div class="flex items-start justify-between">
                        <div class="flex-1">
                            <h4 class="font-bold text-gray-900 mb-1">${skill.keahlian}</h4>
                            <div class="flex items-center text-sm text-gray-500">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                Nilai: ${skill.nilai}
                            </div>
                        </div>
                        <span class="badge ${badgeClass}">${badgeText}</span>
                    </div>
                    
                </div>
            `;
        }).join('');
    },

    // Tutup modal
    closeModal() {
        const modal = document.getElementById('student-modal');
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
};