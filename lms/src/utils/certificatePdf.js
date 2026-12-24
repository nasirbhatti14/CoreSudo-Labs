import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { VERIFY_BASE_URL } from './constants';
import { formatDate } from './security';

/**
 * Generates and downloads an A4 landscape Certificate of Completion PDF
 * entirely in the browser using jsPDF + qrcode.
 */
export async function downloadCertificatePdf(cert) {
  const verifyUrl = `${VERIFY_BASE_URL}?id=${encodeURIComponent(cert.certId)}`;

  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 240,
    margin: 1,
    color: {
      dark: '#0A1C2C',
      light: '#FFFFFF',
    },
  });

  // A4 landscape: 297 x 210 mm
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const width = 297;
  const height = 210;

  // Background subtle warm off-white
  doc.setFillColor(249, 250, 251);
  doc.rect(0, 0, width, height, 'F');

  // Top & Bottom Navy accent bars
  doc.setFillColor(10, 28, 44);
  doc.rect(0, 0, width, 12, 'F');
  doc.rect(0, height - 10, width, 10, 'F');

  // Teal inner accent strip
  doc.setFillColor(15, 76, 76);
  doc.rect(0, 12, width, 2.5, 'F');

  // Outer border frame
  doc.setDrawColor(10, 28, 44);
  doc.setLineWidth(0.9);
  doc.rect(12, 22, width - 24, height - 40);

  // Inner thin teal border frame
  doc.setDrawColor(15, 76, 76);
  doc.setLineWidth(0.35);
  doc.rect(15.5, 25.5, width - 31, height - 47);

  // Organization Name
  doc.setTextColor(15, 76, 76);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('CORESUDO LABS', width / 2, 42, { align: 'center' });

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('SOFTWARE DEVELOPMENT COMPANY & LEARNING LAB', width / 2, 48, { align: 'center' });

  // Main Title
  doc.setTextColor(10, 28, 44);
  doc.setFont('times', 'bold');
  doc.setFontSize(34);
  doc.text('Certificate of Completion', width / 2, 69, { align: 'center' });

  // Decorative divider
  doc.setDrawColor(15, 76, 76);
  doc.setLineWidth(0.7);
  doc.line(width / 2 - 42, 75, width / 2 + 42, 75);

  // Subtitle
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('This is proudly presented to', width / 2, 87, { align: 'center' });

  // Intern Name
  doc.setTextColor(10, 28, 44);
  doc.setFont('times', 'bold');
  doc.setFontSize(28);
  const safeName = String(cert.internName || 'Intern Name').slice(0, 60);
  doc.text(safeName, width / 2, 102, { align: 'center' });

  // Name underline
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  doc.line(width / 2 - 72, 106, width / 2 + 72, 106);

  // Description
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.text(
    'for successfully completing the remote project-based internship program in',
    width / 2,
    118,
    { align: 'center' }
  );

  // Track Name
  doc.setTextColor(15, 76, 76);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(String(cert.track || ''), width / 2, 129, { align: 'center' });

  // Dates & Intern ID
  const startLabel = formatDate(cert.startDate);
  const endLabel = formatDate(cert.endDate);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text(`Duration: ${startLabel} to ${endLabel}`, width / 2, 139, { align: 'center' });

  if (cert.internId) {
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Intern ID: ${cert.internId}`, width / 2, 145, { align: 'center' });
  }

  // Left: Signature Block
  const sigX = 68;
  doc.setDrawColor(10, 28, 44);
  doc.setLineWidth(0.5);
  doc.line(sigX - 34, 168, sigX + 34, 168);

  doc.setTextColor(10, 28, 44);
  doc.setFont('times', 'italic');
  doc.setFontSize(15);
  doc.text('Nasir Iqbal', sigX, 164, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Nasir Iqbal, Founder, CoreSudo Labs', sigX, 174, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Issued: ${formatDate(cert.issuedAt)}`, sigX, 180, { align: 'center' });

  // Center: Certificate ID Badge
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(width / 2 - 42, 160, 84, 18, 2, 2, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('CERTIFICATE ID', width / 2, 166, { align: 'center' });

  doc.setTextColor(10, 28, 44);
  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  doc.text(String(cert.certId || ''), width / 2, 173, { align: 'center' });

  // Right: QR Code for verification
  const qrSize = 27;
  const qrX = 225;
  const qrY = 152;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.rect(qrX - 1.5, qrY - 1.5, qrSize + 3, qrSize + 3, 'FD');
  doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('Scan to Verify', qrX + qrSize / 2, qrY + qrSize + 5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text('coresudolabs.dev/certificate-verify', qrX + qrSize / 2, qrY + qrSize + 9, {
    align: 'center',
  });

  doc.save(`${cert.certId || 'CoreSudo-Certificate'}.pdf`);
}
