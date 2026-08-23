// Modul untuk generate PDF menggunakan jsPDF dengan desain yang lebih baik
const pdfGenerator = {
    generate(student, skills) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        // --- Header PDF dengan Gradient Simulation ---
        // Background
        doc.setFillColor(255, 255, 255);
        doc.rect(0, 0, 210, 297, 'F');
        
        // Top Banner
        doc.setFillColor(37, 99, 235);
        doc.rect(0, 0, 210, 40, 'F');
        
        // School Name
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('SMK Negeri 1 Sukabumi', 105, 20, { align: 'center' });
        
        // Document Title
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('Profil Siswa & Laporan Keahlian', 105, 30, { align: 'center' });
        
        // Decorative Line
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(0.5);
        doc.line(20, 45, 190, 45);
        
        // --- Student Information Section ---
        doc.setTextColor(100, 116, 139);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('INFORMASI SISWA', 20, 55);
        
        // Reset for content
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
        
        // --- Photo Section (Portrait) ---
        const photoX = 20;
        const photoY = 65;
        const photoW = 40;
        const photoH = 53; // Portrait aspect ratio
        
        // Photo Background
        doc.setFillColor(248, 250, 252);
        doc.rect(photoX, photoY, photoW, photoH, 'F');
        
        // Photo Border
        doc.setDrawColor(37, 99, 235);
        doc.setLineWidth(0.8);
        doc.rect(photoX, photoY, photoW, photoH);
        
        if (student.foto) {
            // Note: In a real implementation, you would need to convert the image to base64
            // For now, we'll use a placeholder or initials
            doc.setTextColor(100, 116, 139);
            doc.setFontSize(8);
            doc.setFont('helvetica', 'italic');
            doc.text('Foto Siswa', photoX + photoW/2, photoY + photoH/2 + 5, { align: 'center' });
        } else {
            // Generate initials in a styled box
            const initials = getInitials(student.nama);
            
            // Background circle
            doc.setFillColor(37, 99, 235);
            doc.circle(photoX + photoW/2, photoY + photoH/2, 15, 'F');
            
            // Initials text
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            doc.text(initials, photoX + photoW/2, photoY + photoH/2 + 3, { align: 'center' });
        }
        
        // --- Student Details ---
        const detailsX = 75;
        const detailsY = 70;
        const lineHeight = 7;
        
        // Name
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(17, 24, 39);
        doc.text(student.nama, detailsX, detailsY);
        
        // TTL
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(75, 85, 99);
        doc.text('Tempat, Tanggal Lahir:', detailsX, detailsY + 10);
        doc.setTextColor(17, 24, 39);
        doc.setFont('helvetica', 'medium');
        doc.text(student.ttl, detailsX + 40, detailsY + 10);
        
        // Kelas
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(75, 85, 99);
        doc.text('Kelas:', detailsX, detailsY + 17);
        doc.setTextColor(17, 24, 39);
        doc.setFont('helvetica', 'medium');
        doc.text(student.kelas, detailsX + 40, detailsY + 17);
        
        // NPSN
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(75, 85, 99);
        doc.text('NPSN:', detailsX, detailsY + 24);
        doc.setTextColor(17, 24, 39);
        doc.setFont('helvetica', 'medium');
        doc.text(student.npsn.toString(), detailsX + 40, detailsY + 24);
        
        // Alamat
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(75, 85, 99);
        doc.text('Alamat:', detailsX, detailsY + 31);
        doc.setTextColor(17, 24, 39);
        doc.setFont('helvetica', 'medium');
        doc.text(student.alamat, detailsX + 40, detailsY + 31);
        
        // Motto with background
        doc.setFillColor(243, 244, 246);
        doc.rect(detailsX - 5, detailsY + 38, 120, 15, 'F');
        
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(75, 85, 99);
        doc.text('Motto:', detailsX, detailsY + 47);
        doc.setTextColor(17, 24, 39);
        doc.setFont('helvetica', 'italic');
        doc.text(`"${student.motto}"`, detailsX + 25, detailsY + 47);
        
        // --- Skills Section ---
        doc.setFillColor(37, 99, 235);
        doc.rect(20, 135, 170, 8, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('KEAHLIAN & KOMPETENSI', 105, 140, { align: 'center' });
        
        // Skills Table
        const skillsTableY = 150;
        
        // Table Header
        doc.setFillColor(229, 231, 235);
        doc.rect(20, skillsTableY, 170, 8, 'F');
        
        doc.setTextColor(17, 24, 39);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('No.', 25, skillsTableY + 5.5);
        doc.text('Nama Keahlian', 40, skillsTableY + 5.5);
        doc.text('Nilai', 150, skillsTableY + 5.5, { align: 'center' });
        doc.text('Predikat', 170, skillsTableY + 5.5, { align: 'center' });
        
        // Table Rows
        if (skills && skills.length > 0) {
            skills.forEach((skill, index) => {
                const y = skillsTableY + 10 + (index * 7);
                
                // Row background (alternate colors)
                if (index % 2 === 0) {
                    doc.setFillColor(248, 250, 252);
                    doc.rect(20, y, 170, 7, 'F');
                }
                
                // Number
                doc.setTextColor(75, 85, 99);
                doc.setFont('helvetica', 'normal');
                doc.text((index + 1).toString(), 25, y + 5);
                
                // Skill name
                doc.setTextColor(17, 24, 39);
                doc.text(skill.keahlian, 40, y + 5);
                
                // Score
                doc.setTextColor(17, 24, 39);
                doc.setFont('helvetica', 'bold');
                doc.text(skill.nilai.toString(), 150, y + 5, { align: 'center' });
                
                // Predicate
                const percentage = skill.nilai;
                let predicate = 'Kurang';
                let color = [239, 68, 68]; // Red
                
                if (percentage >= 80) {
                    predicate = 'Sangat Baik';
                    color = [16, 185, 129]; // Green
                } else if (percentage >= 60) {
                    predicate = 'Baik';
                    color = [245, 158, 11]; // Yellow
                }
                
                doc.setTextColor(color[0], color[1], color[2]);
                doc.setFont('helvetica', 'bold');
                doc.text(predicate, 170, y + 5, { align: 'center' });
            });
        } else {
            doc.setTextColor(75, 85, 99);
            doc.setFont('helvetica', 'italic');
            doc.text('Tidak ada data keahlian tersedia', 105, skillsTableY + 15, { align: 'center' });
        }
        
        // --- Footer ---
        const footerY = 270;
        
        // Footer line
        doc.setDrawColor(229, 231, 235);
        doc.setLineWidth(0.3);
        doc.line(20, footerY, 190, footerY);
        
        // Footer content
        doc.setFontSize(8);
        doc.setTextColor(75, 85, 99);
        doc.setFont('helvetica', 'normal');
        doc.text(`Dokumen dicetak pada: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`, 20, footerY + 5);
        
        doc.setFont('helvetica', 'bold');
        doc.text('SMK Negeri 1 Liwa', 105, footerY + 5, { align: 'center' });
        
        doc.setFont('helvetica', 'normal');
        doc.text('Sistem Informasi Profil Siswa • XII TJKT 1', 190, footerY + 5, { align: 'right' });
        
        // --- Save PDF ---
        doc.save(`Profil_${student.nama.replace(/\s+/g, '_')}_XII_TJKT_1.pdf`);
    }
};