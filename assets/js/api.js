const API_BASE_URL = "/api/"; // Debugging line to check the base URL

// Lapisan komunikasi dengan Backend
const api = {
    // Mengambil semua data siswa
    async getStudents() {
        const response = await fetch(`${API_BASE_URL}siswa`);
        if (!response.ok) throw new Error("Gagal mengambil data siswa");
        return response.json();
    },

    // Mengambil keahlian spesifik berdasarkan ID siswa
    async getStudentSkills(siswaId) {
        const response = await fetch(`${API_BASE_URL}siswa/kahlian?siswaId=${siswaId}`);
        if (!response.ok) throw new Error("Gagal mengambil data keahlian");
        return response.json();
    }
};