/* =========================================================
   PrepStack - PDF REPORT EXPORT
   Exports feedback reports as downloadable PDFs
   Uses jsPDF from CDN
   ========================================================= */

/**
 * Download feedback report as PDF
 * @param {object} report - Report object from generateReport()
 * @param {Array} transcript - Q&A transcript array
 */
function downloadPDF(report, transcript) {
  // Load jsPDF from CDN if not already loaded
  if (typeof window.jspdf === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = function() {
      window.jspdf = window.jspdf || window.jspdf;
      generatePDF(report, transcript);
    };
    document.head.appendChild(script);
  } else {
    generatePDF(report, transcript);
  }
}

/**
 * Generate the PDF document
 */
function generatePDF(report, transcript) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  let y = margin;

  // Color scheme
  const primaryColor = [124, 58, 237]; // purple
  const grayColor = [100, 116, 139];
  const lightBg = [245, 245, 250];

  // ==== Header ====
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 50, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('Interview Feedback Report', margin + 5, 25);
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin + 5, 38);
  doc.text(`Role: ${report.role || 'General'}`, margin + 5, 45);
  
  y = 65;

  // ==== Score Summary ====
  doc.setFillColor(...lightBg);
  doc.rect(margin, y, contentWidth, 30, 'F');
  
  doc.setFontSize(36);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text(`${report.overallScore}`, margin + 10, y + 22);
  
  doc.setFontSize(14);
  doc.setTextColor(...grayColor);
  doc.text(`/100  (${report.grade})`, margin + 30, y + 22);
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Questions: ${report.answeredQuestions}/${report.totalQuestions}`, margin + 80, y + 12);
  doc.text(`Summary: ${report.summary}`, margin + 80, y + 22);

  y += 45;

  // ==== Category Scores ====
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('Category Scores', margin, y);
  y += 10;

  const categories = report.categories || {};
  Object.entries(categories).forEach(([key, val]) => {
    if (y > 250) {
      doc.addPage();
      y = margin;
    }

    const label = key.charAt(0).toUpperCase() + key.slice(1);
    const score = val.score || 0;
    
    // Bar background
    doc.setFillColor(230, 230, 235);
    doc.rect(margin, y, contentWidth, 8, 'F');
    
    // Bar fill
    const barColor = score >= 70 ? [16, 185, 129] : score >= 50 ? [245, 158, 11] : [239, 68, 68];
    doc.setFillColor(...barColor);
    doc.rect(margin, y, (contentWidth * score) / 100, 8, 'F');
    
    // Label
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...grayColor);
    doc.text(`${label}: ${score}/100`, margin, y + 16);

    y += 14;
  });

  y += 15;

  // ==== Strengths ====
  if (y > 230) { doc.addPage(); y = margin; }
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129);
  doc.text('Strengths', margin, y);
  y += 8;

  (report.strengths || []).forEach((s, i) => {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(55, 65, 81);
    doc.text(`\u2022  ${s}`, margin + 5, y);
    y += 7;
  });

  y += 10;

  // ==== Areas for Improvement ====
  if (y > 230) { doc.addPage(); y = margin; }
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(239, 68, 68);
  doc.text('Areas for Improvement', margin, y);
  y += 8;

  (report.improvements || []).forEach((s, i) => {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(55, 65, 81);
    doc.text(`\u2022  ${s}`, margin + 5, y);
    y += 7;
  });

  y += 15;

  // ==== Recommendations ====
  if (y > 220) { doc.addPage(); y = margin; }
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('Recommendations', margin, y);
  y += 8;

  (report.recommendations || []).forEach((r, i) => {
    if (y > 260) { doc.addPage(); y = margin; }
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(55, 65, 81);
    doc.text(`${i + 1}. ${r}`, margin + 5, y);
    y += 7;
  });

  y += 15;

  // ==== Transcript ====
  if (transcript && transcript.length > 0) {
    if (y > 200) { doc.addPage(); y = margin; }
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('Q&A Transcript', margin, y);
    y += 10;

    transcript.forEach((item, i) => {
      if (y > 250) { doc.addPage(); y = margin; }

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...primaryColor);
      const qText = `Q${i + 1}: ${item.question}`;
      const wrappedQ = doc.splitTextToSize(qText, contentWidth - 10);
      doc.text(wrappedQ, margin + 5, y);
      y += wrappedQ.length * 5 + 2;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(55, 65, 81);
      const aText = `A: ${item.answer || '(No answer provided)'}`;
      const wrappedA = doc.splitTextToSize(aText, contentWidth - 10);
      doc.text(wrappedA, margin + 5, y);
      y += wrappedA.length * 5 + 8;
    });
  }

  // Save PDF
  const filename = `Interview-Report-${report.role || 'General'}-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
}

// Export
window.downloadPDF = downloadPDF;
