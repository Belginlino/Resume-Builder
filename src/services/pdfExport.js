import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export const exportResumeToPDF = async (elementId, rawFilename = 'Resume.pdf') => {
  // Ensure the filename strictly ends with .pdf and has valid characters
  let cleanName = (rawFilename || 'Resume.pdf').trim();
  cleanName = cleanName.replace(/\.pdf$/i, ''); // Strip existing .pdf
  cleanName = cleanName.replace(/[^a-zA-Z0-9_\-\s]/g, '').trim(); // Remove invalid filename characters
  if (!cleanName) cleanName = 'Resume';
  const filename = `${cleanName}.pdf`;

  const fallbackElement = document.getElementById('resume-a4-preview') || document.getElementById('resume-builder-preview-box');
  const targetElement = document.getElementById(elementId) || fallbackElement;
  if (!targetElement) {
    throw new Error(`Resume preview container #${elementId} was not found.`);
  }

  const sourcePage = targetElement.querySelector?.('.a4-page') || targetElement;
  let exportHost = null;

  try {
    // Render at a fixed high DPI for crisp output (300 dpi A4)
    const A4_MM = { width: 210, height: 297 };
    const TARGET_DPI = 300; // high-quality print DPI
    const cssPxPerInch = 96; // standard CSS reference
    const scale = TARGET_DPI / cssPxPerInch;

    exportHost = document.createElement('div');
    exportHost.style.position = 'fixed';
    exportHost.style.left = '-10000px';
    exportHost.style.top = '0';
    exportHost.style.width = `${A4_MM.width}mm`;
    exportHost.style.background = '#ffffff';
    exportHost.style.overflow = 'visible';
    exportHost.style.pointerEvents = 'none';
    exportHost.setAttribute('aria-hidden', 'true');

    const captureTarget = sourcePage.cloneNode(true);
    captureTarget.removeAttribute('id');
    captureTarget.style.transform = 'none';
    captureTarget.style.transformOrigin = 'top left';
    captureTarget.style.margin = '0';
    captureTarget.style.width = `${A4_MM.width}mm`;
    captureTarget.style.minHeight = `${A4_MM.height}mm`;
    captureTarget.style.height = 'auto';
    captureTarget.style.boxShadow = 'none';
    captureTarget.style.backgroundColor = '#ffffff';
    captureTarget.style.overflow = 'visible';

    exportHost.appendChild(captureTarget);
    document.body.appendChild(exportHost);

    const canvas = await html2canvas(captureTarget, {
      scale,
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#FFFFFF',
      width: captureTarget.scrollWidth,
      height: captureTarget.scrollHeight,
      windowWidth: captureTarget.scrollWidth,
      windowHeight: captureTarget.scrollHeight,
      scrollX: 0,
      scrollY: 0,
      onclone: (clonedDoc) => {
        const clonedTarget = clonedDoc.querySelector('[aria-hidden="true"] .a4-page') || clonedDoc.querySelector('.a4-page') || clonedDoc.getElementById(elementId) || clonedDoc.getElementById('resume-builder-preview-box') || clonedDoc.getElementById('resume-a4-preview');
        if (clonedTarget) {
          clonedTarget.style.transform = 'none';
          clonedTarget.style.transformOrigin = 'top left';
          clonedTarget.style.margin = '0';
          clonedTarget.style.width = `${A4_MM.width}mm`;
          clonedTarget.style.minHeight = `${A4_MM.height}mm`;
          clonedTarget.style.height = 'auto';
          clonedTarget.style.boxShadow = 'none';
          clonedTarget.style.overflow = 'visible';
        }

        const parentWrapper = clonedTarget?.parentElement;
        if (parentWrapper) {
          parentWrapper.style.transform = 'none';
          parentWrapper.style.transformOrigin = 'initial';
          parentWrapper.style.margin = '0';
        }
      }
    });

    const imgData = canvas.toDataURL('image/png', 1.0);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;
    }

    const pdfBlob = pdf.output('blob');
    const typedBlob = new Blob([pdfBlob], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(typedBlob);

    let downloaded = false;

    // Check if running in a sandbox/iframe and bypass name stripping using a temporary top-level popup tab
    try {
      const isIframe = window.self !== window.top;
      if (isIframe) {
        const newWindow = window.open('', '_blank');
        if (newWindow) {
          const doc = newWindow.document;
          const a = doc.createElement('a');
          a.href = blobUrl;
          a.setAttribute('download', filename);
          doc.body.appendChild(a);
          a.click();
          setTimeout(() => {
            newWindow.close();
          }, 350);
          downloaded = true;
        }
      }
    } catch (e) {
      console.warn('Sandbox bypass window blocked, using default fallback:', e);
    }

    if (!downloaded) {
      const downloadLink = document.createElement('a');
      downloadLink.style.display = 'none';
      downloadLink.href = blobUrl;
      downloadLink.setAttribute('download', filename);
      document.body.appendChild(downloadLink);
      downloadLink.click();

      setTimeout(() => {
        if (document.body.contains(downloadLink)) {
          document.body.removeChild(downloadLink);
        }
        URL.revokeObjectURL(blobUrl);
      }, 1500);
    }

    return true;
  } catch (error) {
    console.error('PDF generation error:', error);
    window.print();
    return false;
  } finally {
    if (exportHost?.parentElement) {
      exportHost.parentElement.removeChild(exportHost);
    }
  }
};


export const printResume = () => {
  window.print();
};

export const generateResumePlainText = (resume) => {
  if (!resume) return '';
  const info = resume.personalInfo || {};
  const lines = [];

  // Header
  lines.push((info.fullName || 'FULL NAME').toUpperCase());
  if (info.professionalTitle) lines.push(info.professionalTitle);
  const contacts = [info.email, info.phone, info.location, info.linkedin, info.github, info.portfolio].filter(Boolean);
  if (contacts.length > 0) lines.push(contacts.join(' | '));
  lines.push('');

  // Summary
  if (resume.summary) {
    lines.push('PROFESSIONAL SUMMARY');
    lines.push('---------------------');
    lines.push(resume.summary);
    lines.push('');
  }

  // Work Experience
  if (resume.experience && resume.experience.length > 0) {
    lines.push('WORK EXPERIENCE');
    lines.push('----------------');
    resume.experience.forEach(exp => {
      lines.push(`${exp.jobTitle} - ${exp.company} (${exp.startDate} - ${exp.currentPosition ? 'Present' : exp.endDate})`);
      if (exp.location) lines.push(`Location: ${exp.location}`);
      if (exp.description) lines.push(exp.description);
      if (exp.achievements && exp.achievements.length > 0) {
        exp.achievements.filter(Boolean).forEach(a => lines.push(`* ${a}`));
      }
      lines.push('');
    });
  }

  // Skills
  if (resume.skills) {
    lines.push('SKILLS & COMPETENCIES');
    lines.push('---------------------');
    if (Array.isArray(resume.skills)) {
      lines.push(resume.skills.join(', '));
    } else if (typeof resume.skills === 'object') {
      Object.entries(resume.skills).forEach(([k, v]) => {
        const list = Array.isArray(v) ? v.join(', ') : v;
        if (list) lines.push(`${k.toUpperCase()}: ${list}`);
      });
    }
    lines.push('');
  }

  // Education
  if (resume.education && resume.education.length > 0) {
    lines.push('EDUCATION');
    lines.push('---------');
    resume.education.forEach(edu => {
      lines.push(`${edu.degree} - ${edu.institution} (${edu.startDate} - ${edu.endDate})`);
      if (edu.gpa) lines.push(`GPA: ${edu.gpa}`);
      if (edu.coursework) lines.push(`Coursework: ${edu.coursework}`);
      lines.push('');
    });
  }

  // Projects
  if (resume.projects && resume.projects.length > 0) {
    lines.push('PROJECTS');
    lines.push('--------');
    resume.projects.forEach(p => {
      lines.push(`${p.name} ${p.technologies ? `(${Array.isArray(p.technologies) ? p.technologies.join(', ') : p.technologies})` : ''}`);
      if (p.description) lines.push(p.description);
      if (p.projectUrl) lines.push(`URL: ${p.projectUrl}`);
      lines.push('');
    });
  }

  // Certifications
  if (resume.certifications && resume.certifications.length > 0) {
    lines.push('CERTIFICATIONS');
    lines.push('--------------');
    resume.certifications.forEach(c => {
      lines.push(`${c.name} - ${c.organization} (${c.date || ''})`);
    });
    lines.push('');
  }

  return lines.join('\n');
};

export const exportResumeToPlainText = (resume, filename = 'Resume.txt') => {
  const text = generateResumePlainText(resume);
  const typedBlob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const blobUrl = URL.createObjectURL(typedBlob);

  let downloaded = false;
  try {
    const isIframe = window.self !== window.top;
    if (isIframe) {
      const newWindow = window.open('', '_blank');
      if (newWindow) {
        const doc = newWindow.document;
        const a = doc.createElement('a');
        a.href = blobUrl;
        a.setAttribute('download', filename);
        doc.body.appendChild(a);
        a.click();
        setTimeout(() => {
          newWindow.close();
        }, 350);
        downloaded = true;
      }
    }
  } catch (e) {
    console.warn('Sandbox bypass window blocked:', e);
  }

  if (!downloaded) {
    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = blobUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    }, 1500);
  }
};

export const exportResumeToJSON = (resume, filename = 'Resume.json') => {
  const json = JSON.stringify(resume, null, 2);
  const typedBlob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const blobUrl = URL.createObjectURL(typedBlob);

  let downloaded = false;
  try {
    const isIframe = window.self !== window.top;
    if (isIframe) {
      const newWindow = window.open('', '_blank');
      if (newWindow) {
        const doc = newWindow.document;
        const a = doc.createElement('a');
        a.href = blobUrl;
        a.setAttribute('download', filename);
        doc.body.appendChild(a);
        a.click();
        setTimeout(() => {
          newWindow.close();
        }, 350);
        downloaded = true;
      }
    }
  } catch (e) {
    console.warn('Sandbox bypass window blocked:', e);
  }

  if (!downloaded) {
    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = blobUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (document.body.contains(link)) document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    }, 1500);
  }
};

// ---------------------------------------------------------------------------
// ATS-friendly text PDF
// Unlike the visual export above (which rasterizes the preview into an image),
// this renderer writes real, selectable text that applicant tracking systems
// can parse. Layout is intentionally single-column and standard.
// ---------------------------------------------------------------------------

const PDF_ACCENTS = {
  template_01: [17, 17, 17],
  template_02: [30, 58, 138],
  template_03: [2, 132, 199],
  template_04: [21, 128, 61],
  template_05: [180, 83, 9],
  template_06: [55, 65, 81]
};

// jsPDF's built-in fonts cover WinAnsi (Latin-1). Replace common typographic
// variants and reject text with characters we cannot render faithfully.
const sanitizePdfText = (value) => String(value ?? '')
  .replace(/\u00a0/g, ' ')
  .replace(/[\u2010-\u2015]/g, '-')
  .replace(/[\u2018\u2019]/g, "'")
  .replace(/[\u201c\u201d]/g, '"')
  .replace(/\u2022/g, '-')
  .replace(/\u2026/g, '...')
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

export const isTextPdfSupported = (resume) => {
  try {
    const { rawText, ...rest } = resume || {};
    return !/[^\u0000-\u00ff\u2010-\u2015\u2018-\u201d\u2022\u2026\u20ac]/.test(JSON.stringify(rest));
  } catch (e) {
    return false;
  }
};

const cleanPdfFilename = (rawFilename) => {
  let cleanName = (rawFilename || 'Resume.pdf').trim().replace(/\.pdf$/i, '');
  cleanName = cleanName.replace(/[^a-zA-Z0-9_\-\s]/g, '').trim();
  return `${cleanName || 'Resume'}.pdf`;
};

export const buildResumeTextPDF = (resume) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const PAGE_W = 210;
  const PAGE_H = 297;
  const MARGIN = 15;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const BOTTOM = PAGE_H - MARGIN;
  const accent = PDF_ACCENTS[resume.templateId] || PDF_ACCENTS.template_01;
  let y = MARGIN;

  const ensure = (needed = 5) => {
    if (y + needed > BOTTOM) {
      doc.addPage();
      y = MARGIN;
    }
  };

  const setFont = (style = 'normal', size = 10, color = [17, 24, 39]) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
  };

  const heading = (label) => {
    ensure(11);
    y += 2.5;
    setFont('bold', 10.5, accent);
    doc.text(label.toUpperCase(), MARGIN, y);
    y += 1.5;
    doc.setDrawColor(accent[0], accent[1], accent[2]);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    y += 5;
  };

  const paragraph = (text, options = {}) => {
    const {
      size = 9.8,
      style = 'normal',
      color = [31, 41, 55],
      lineHeight = 4.7,
      indent = 0,
      width = CONTENT_W
    } = options;
    const value = sanitizePdfText(text);
    if (!value) return;
    setFont(style, size, color);
    const lines = doc.splitTextToSize(value, width - indent);
    lines.forEach((line) => {
      ensure(lineHeight);
      doc.text(line, MARGIN + indent, y);
      y += lineHeight;
    });
  };

  const bullet = (text) => {
    const value = sanitizePdfText(text);
    if (!value) return;
    setFont('normal', 9.5, [31, 41, 55]);
    const lines = doc.splitTextToSize(value, CONTENT_W - 5);
    lines.forEach((line, index) => {
      ensure(4.6);
      if (index === 0) doc.text('-', MARGIN, y);
      doc.text(line, MARGIN + 5, y);
      y += 4.6;
    });
  };

  const entryHeader = (left, right = '') => {
    ensure(6);
    setFont('bold', 10.2, [17, 24, 39]);
    const rightText = sanitizePdfText(right);
    const rightWidth = rightText ? doc.getTextWidth(rightText) + 4 : 0;
    const leftLines = doc.splitTextToSize(sanitizePdfText(left), CONTENT_W - rightWidth);
    doc.text(leftLines[0] || '', MARGIN, y);
    if (rightText) {
      setFont('normal', 9, [75, 85, 99]);
      doc.text(rightText, PAGE_W - MARGIN, y, { align: 'right' });
    }
    y += 4.9;
    setFont('bold', 10.2, [17, 24, 39]);
    for (let i = 1; i < leftLines.length; i += 1) {
      ensure(4.9);
      doc.text(leftLines[i], MARGIN, y);
      y += 4.9;
    }
  };

  const info = resume.personalInfo || {};

  // Header
  setFont('bold', 18, [17, 24, 39]);
  doc.text(sanitizePdfText(info.fullName || 'YOUR NAME').toUpperCase(), PAGE_W / 2, y, { align: 'center' });
  y += 6.5;

  if (info.professionalTitle) {
    ensure(5.5);
    setFont('normal', 11, [55, 65, 81]);
    doc.text(sanitizePdfText(info.professionalTitle), PAGE_W / 2, y, { align: 'center' });
    y += 5;
  }

  const contacts = [info.email, info.phone, info.location, info.linkedin, info.github, info.portfolio]
    .filter(Boolean)
    .map(sanitizePdfText)
    .join('  |  ');

  if (contacts) {
    setFont('normal', 9, [75, 85, 99]);
    const contactLines = doc.splitTextToSize(contacts, CONTENT_W);
    contactLines.forEach((line) => {
      ensure(4.2);
      doc.text(line, PAGE_W / 2, y, { align: 'center' });
      y += 4.2;
    });
  }

  y += 1;
  doc.setDrawColor(accent[0], accent[1], accent[2]);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 6;

  // Summary
  if (resume.summary) {
    heading('Professional Summary');
    paragraph(resume.summary);
  }

  // Experience
  const experience = resume.experience || [];
  if (experience.length > 0) {
    heading('Work Experience');
    experience.forEach((exp) => {
      const dates = [exp.startDate, exp.currentPosition ? 'Present' : exp.endDate].filter(Boolean).join(' - ');
      const company = exp.company ? ` | ${exp.company}` : '';
      entryHeader(`${exp.jobTitle || ''}${company}`, dates);
      if (exp.location) paragraph(exp.location, { size: 9, color: [107, 114, 128], lineHeight: 4.4 });
      if (exp.description) paragraph(exp.description, { size: 9.5 });
      (exp.achievements || []).filter(Boolean).forEach(bullet);
      y += 2.2;
    });
  }

  // Skills
  const skills = resume.skills;
  const skillRows = [];
  if (Array.isArray(skills)) {
    if (skills.filter(Boolean).length > 0) skillRows.push({ label: 'Skills', items: skills.filter(Boolean) });
  } else if (skills && typeof skills === 'object') {
    const labels = {
      programming: 'Languages',
      frameworks: 'Frameworks & Libraries',
      tools: 'Tools & Platforms',
      cloud: 'Cloud & DevOps',
      softSkills: 'Core Competencies'
    };
    Object.entries(skills).forEach(([key, value]) => {
      const items = (Array.isArray(value) ? value : [value]).filter(Boolean);
      if (items.length > 0) skillRows.push({ label: labels[key] || key, items });
    });
  }

  if (skillRows.length > 0) {
    heading('Skills & Competencies');
    skillRows.forEach((row) => {
      setFont('bold', 9.5, [17, 24, 39]);
      const label = `${row.label}: `;
      const labelWidth = doc.getTextWidth(label);
      setFont('normal', 9.5, [31, 41, 55]);
      const lines = doc.splitTextToSize(sanitizePdfText(row.items.join(', ')), CONTENT_W - labelWidth);
      ensure(4.7);
      doc.text(sanitizePdfText(label), MARGIN, y);
      doc.text(lines[0] || '', MARGIN + labelWidth, y);
      y += 4.7;
      for (let i = 1; i < lines.length; i += 1) {
        ensure(4.7);
        doc.text(lines[i], MARGIN, y);
        y += 4.7;
      }
    });
  }

  // Education
  const education = resume.education || [];
  if (education.length > 0) {
    heading('Education');
    education.forEach((edu) => {
      const dates = [edu.startDate, edu.endDate].filter(Boolean).join(' - ');
      const institution = edu.institution ? ` | ${edu.institution}` : '';
      entryHeader(`${edu.degree || ''}${institution}`, dates);
      const extras = [];
      if (edu.gpa) extras.push(`GPA: ${edu.gpa}`);
      if (edu.coursework) extras.push(`Coursework: ${edu.coursework}`);
      if (edu.location) extras.push(edu.location);
      if (extras.length > 0) paragraph(extras.join('  |  '), { size: 9, color: [75, 85, 99] });
      y += 2;
    });
  }

  // Projects
  const projects = resume.projects || [];
  if (projects.length > 0) {
    heading('Key Projects');
    projects.forEach((project) => {
      entryHeader(project.name || 'Project');
      const tech = Array.isArray(project.technologies)
        ? project.technologies.join(', ')
        : project.technologies;
      if (tech) paragraph(tech, { size: 9, color: [75, 85, 99] });
      if (project.description) paragraph(project.description, { size: 9.5 });
      const links = [project.projectUrl, project.githubUrl].filter(Boolean).join('  |  ');
      if (links) paragraph(links, { size: 9, color: [29, 78, 216] });
      (project.achievements || []).filter(Boolean).forEach(bullet);
      y += 2;
    });
  }

  // Certifications
  const certifications = resume.certifications || [];
  if (certifications.length > 0) {
    heading('Certifications');
    certifications.forEach((cert) => {
      const organization = cert.organization ? ` | ${cert.organization}` : '';
      entryHeader(`${cert.name || ''}${organization}`, cert.date || '');
      if (cert.credentialUrl) paragraph(cert.credentialUrl, { size: 8.5, color: [29, 78, 216] });
      y += 1;
    });
  }

  // Languages
  const languages = resume.languages || [];
  if (languages.length > 0) {
    heading('Languages');
    paragraph(languages
      .filter(Boolean)
      .map((lang) => `${lang.name}${lang.proficiency ? ` (${lang.proficiency})` : ''}`)
      .join(', '));
  }

  // Footer page numbers
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    setFont('normal', 8, [156, 163, 175]);
    doc.text(`${page} / ${totalPages}`, PAGE_W - MARGIN, PAGE_H - 8, { align: 'right' });
  }

  return doc;
};

// Returns false when the resume contains characters the built-in PDF fonts
// cannot encode (e.g. Tamil/CJK), so the caller can fall back to visual export.
export const exportResumeToTextPDF = (resume, rawFilename = 'Resume_ATS.pdf') => {
  if (!resume || !isTextPdfSupported(resume)) return false;
  const doc = buildResumeTextPDF(resume);
  doc.save(cleanPdfFilename(rawFilename));
  return true;
};


