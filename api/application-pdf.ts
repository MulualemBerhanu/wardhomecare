import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';

const NIGHT = rgb(18 / 255, 17 / 255, 15 / 255);
const IVORY = rgb(243 / 255, 239 / 255, 230 / 255);
const INK = rgb(38 / 255, 35 / 255, 28 / 255);
const SOFT = rgb(69 / 255, 65 / 255, 55 / 255);
const MOSS = rgb(90 / 255, 104 / 255, 88 / 255);
const CLAY = rgb(168 / 255, 87 / 255, 60 / 255);
const SAND = rgb(212 / 255, 206 / 255, 190 / 255);

const PAGE_W = 612;
const PAGE_H = 792;
const M = 52;
const W = PAGE_W - M * 2;

export type SchoolRecord = { school: string; subjects: string; degree: string };
export type JobRecord = { employer: string; position: string; dates: string; reason: string };
export type ReferenceRecord = { nameAddress: string; phone: string; relationship: string };

export type ApplicationRecord = {
  date: string;
  lastName: string;
  firstName: string;
  middle: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  email: string;
  position: string;
  employed: string;
  employerName: string;
  employerAddress: string;
  howLong: string;
  reportDate: string;
  dismissed: string;
  convicted: string;
  abuse: string;
  explain: string;
  schools: SchoolRecord[];
  jobs: JobRecord[];
  references: ReferenceRecord[];
  skills: string;
  signature: string;
  signatureDate: string;
};

const REGULAR_FONT = join(process.cwd(), 'api/fonts/InstrumentSerif-Regular.ttf');
const ITALIC_FONT = join(process.cwd(), 'api/fonts/InstrumentSerif-Italic.ttf');

function fontBytes(file: 'InstrumentSerif-Regular.ttf' | 'InstrumentSerif-Italic.ttf') {
  if (process.env.WHC_FONT_DIR) return readFileSync(join(process.env.WHC_FONT_DIR, file));
  return readFileSync(file === 'InstrumentSerif-Italic.ttf' ? ITALIC_FONT : REGULAR_FONT);
}

function prettyDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return value.trim();
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function yesNo(value: string) {
  if (value === 'yes') return 'Yes';
  if (value === 'no') return 'No';
  return '';
}

function shown(value: string) {
  const text = value.replace(/[ \t]+/g, ' ').trim();
  return text || 'None given';
}

function drawable(font: PDFFont, text: string) {
  let out = '';
  for (const char of text) {
    try {
      font.encodeText(char);
      out += char;
    } catch {
      out += ' ';
    }
  }
  return out.replace(/[ ]{2,}/g, ' ');
}

function textWidth(font: PDFFont, text: string, size: number) {
  let width = 0;
  for (const char of text) width += font.widthOfTextAtSize(char, size);
  return width;
}

function paint(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  size: number,
  font: PDFFont,
  color: ReturnType<typeof rgb>,
) {
  let cursor = x;
  for (const char of text) {
    page.drawText(char, { x: cursor, y, size, font, color });
    cursor += font.widthOfTextAtSize(char, size);
  }
}

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = [];
  for (const paragraph of drawable(font, text).split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push('');
      continue;
    }
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (textWidth(font, next, size) <= width) line = next;
      else {
        if (line) lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
  }
  return lines.length ? lines : ['None given'];
}

function track(page: PDFPage, text: string, x: number, y: number, size: number, font: PDFFont, color: ReturnType<typeof rgb>, gap: number) {
  let cursor = x;
  for (const char of text) {
    page.drawText(char, { x: cursor, y, size, font, color });
    cursor += font.widthOfTextAtSize(char, size) + gap;
  }
}

class Sheet {
  page!: PDFPage;
  y = 0;
  index = 0;
  doc: PDFDocument;
  serif: PDFFont;
  italic: PDFFont;
  sans: PDFFont;

  constructor(doc: PDFDocument, serif: PDFFont, italic: PDFFont, sans: PDFFont) {
    this.doc = doc;
    this.serif = serif;
    this.italic = italic;
    this.sans = sans;
    this.addPage(true);
  }

  private addPage(cover: boolean) {
    this.page = this.doc.addPage([PAGE_W, PAGE_H]);
    this.index += 1;
    this.page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: IVORY });
    if (cover) {
      this.page.drawRectangle({ x: 0, y: PAGE_H - 156, width: PAGE_W, height: 156, color: NIGHT });
      this.page.drawRectangle({ x: 0, y: PAGE_H - 160, width: PAGE_W, height: 4, color: CLAY });
      track(this.page, 'WARD HOME CARE', M, PAGE_H - 52, 9, this.sans, SAND, 1.6);
      paint(this.page, 'Application', M, PAGE_H - 102, 42, this.serif, IVORY);
      paint(this.page, 'for employment.', M, PAGE_H - 132, 22, this.italic, IVORY);
      this.y = PAGE_H - 198;
      return;
    }
    this.page.drawRectangle({ x: 0, y: PAGE_H - 36, width: PAGE_W, height: 36, color: NIGHT });
    track(this.page, 'WARD HOME CARE', M, PAGE_H - 23, 8, this.sans, SAND, 1.35);
    paint(this.page, 'Application for employment', M + 168, PAGE_H - 24, 11, this.italic, IVORY);
    this.y = PAGE_H - 68;
  }

  private ensure(height: number) {
    if (this.y - height >= 58) return;
    this.finishPage();
    this.addPage(false);
  }

  private finishPage() {
    paint(this.page, String(this.index).padStart(2, '0'), PAGE_W - M - 16, 28, 10, this.serif, MOSS);
    paint(this.page, 'Every Life Deserves a place to Thrive.', M, 28, 9, this.italic, SOFT);
  }

  heading(index: string, title: string) {
    this.ensure(92);
    this.y -= 8;
    track(this.page, index, M, this.y, 8, this.sans, CLAY, 1.2);
    this.y -= 22;
    paint(this.page, title, M, this.y, 22, this.serif, INK);
    this.y -= 10;
    this.page.drawRectangle({ x: M, y: this.y, width: 42, height: 1.25, color: CLAY });
    this.y -= 18;
  }

  private valueLines(value: string, width: number) {
    return wrap(shown(value), this.serif, 12, width);
  }

  private drawField(label: string, value: string, x: number, width: number, top: number) {
    const lines = this.valueLines(value, width);
    track(this.page, label.toUpperCase(), x, top, 7.5, this.sans, MOSS, 0.7);
    let lineY = top - 16;
    for (const line of lines) {
      const empty = line === 'None given';
      paint(this.page, line, x, lineY, 12, this.serif, empty ? SOFT : INK);
      lineY -= 16;
    }
    return 14 + lines.length * 16;
  }

  pair(left: [string, string], right: [string, string]) {
    const col = (W - 28) / 2;
    const height = Math.max(
      14 + this.valueLines(left[1], col).length * 16,
      14 + this.valueLines(right[1], col).length * 16,
    );
    this.ensure(height + 12);
    const top = this.y;
    this.drawField(left[0], left[1], M, col, top);
    this.drawField(right[0], right[1], M + col + 28, col, top);
    this.y = top - height - 14;
  }

  single(label: string, value: string) {
    const height = 14 + this.valueLines(value, W).length * 16;
    this.ensure(height + 12);
    const top = this.y;
    this.drawField(label, value, M, W, top);
    this.y = top - height - 14;
  }

  prose(label: string, value: string) {
    this.single(label, value.trim());
  }

  close() {
    this.finishPage();
  }
}

export async function buildApplicationPdf(application: ApplicationRecord) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const serif = await doc.embedFont(fontBytes('InstrumentSerif-Regular.ttf'));
  const italic = await doc.embedFont(fontBytes('InstrumentSerif-Italic.ttf'));
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const sheet = new Sheet(doc, serif, italic, sans);

  const name = [application.firstName, application.middle, application.lastName].filter(Boolean).join(' ');
  const place = [application.city, application.state, application.zip].filter(Boolean).join(', ');
  sheet.pair(['Applicant', name], ['Date', prettyDate(application.date)]);
  sheet.pair(['Position', application.position], ['Phone', application.phone]);
  sheet.single('Email', application.email);

  sheet.heading('01', 'Personal');
  sheet.single('Address', [application.address, place].filter(Boolean).join('\n'));

  sheet.heading('02', 'Employment');
  sheet.pair(['Currently employed', yesNo(application.employed)], ['Can report for work', application.reportDate ? prettyDate(application.reportDate) : '']);
  if (application.employed === 'yes') {
    sheet.single('Current employer', application.employerName);
    sheet.single('Employer address', application.employerAddress);
    sheet.single('How long with this employer', application.howLong);
  }
  sheet.pair(['Dismissed or asked to resign', yesNo(application.dismissed)], ['Convicted of a crime', yesNo(application.convicted)]);
  sheet.single('Founded or substantiated for abuse', yesNo(application.abuse));
  if (application.explain.trim()) sheet.prose('Explanation', application.explain);

  sheet.heading('03', 'Education');
  const schools = application.schools.filter((item) => item.school || item.subjects || item.degree);
  if (!schools.length) sheet.single('Schools', '');
  schools.forEach((item, index) => {
    sheet.single(`School ${index + 1}`, [item.school, item.subjects, item.degree].filter(Boolean).join('\n'));
  });

  sheet.heading('04', 'Experience');
  const jobs = application.jobs.filter((item) => item.employer || item.position || item.dates || item.reason);
  if (!jobs.length) sheet.single('Previous employment', '');
  jobs.forEach((item, index) => {
    sheet.single(`Position ${index + 1}`, [item.employer, [item.position, item.dates].filter(Boolean).join('  |  '), item.reason].filter(Boolean).join('\n'));
  });

  sheet.heading('05', 'References');
  const references = application.references.filter((item) => item.nameAddress || item.phone || item.relationship);
  if (!references.length) sheet.single('References', '');
  references.forEach((item, index) => {
    sheet.single(`Reference ${index + 1}`, [item.nameAddress, item.phone, item.relationship].filter(Boolean).join('\n'));
  });

  sheet.heading('06', 'Skills and certification');
  sheet.prose('Additional skills and training', application.skills.trim() ? application.skills : '');
  sheet.prose(
    'Certification',
    'I certify that all statements made herein and on the enclosed resume (if provided) are true and accurate to the best of my knowledge. I authorize investigation of all statements herein recorded. I release from liability all persons and organizations reporting information required by this application. I understand that if hired I must prove that I am legally authorized to work in the United States.',
  );
  sheet.pair(['Signature', application.signature], ['Signed', prettyDate(application.signatureDate)]);

  sheet.close();
  doc.setTitle(`Application for employment — ${name}`);
  doc.setAuthor('Ward Home Care');
  return doc.save();
}
