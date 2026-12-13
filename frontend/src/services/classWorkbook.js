import { strToU8, Zip, ZipDeflate } from 'fflate';

// Petit export SpreadsheetML, exécuté dans un worker. Les champs libres ne
// peuvent produire ni formule ni lien externe. Seul le calcul des taux est généré.
const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const rels = 'http://schemas.openxmlformats.org/package/2006/relationships';
const content = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
const header = 6;
const letter = index => String.fromCharCode(65 + index);
const typeface = 'Helvetica Neue';
const escape = value => String(value)
  .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '')
  .replace(/_x([0-9a-f]{4})_/gi, '_x005F_x$1_')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const paris = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit',
  day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });

export function excelDate(value, dateOnly = false) {
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return null;
  if (dateOnly) return Math.floor(time / 86400000) + 25569;
  // Excel utilise des dates locales sans fuseau. Convertir à Paris avant
  // d’encoder les jours écoulés depuis le 30 décembre 1899.
  const part = Object.fromEntries(paris.formatToParts(time).map(item => [item.type, item.value]));
  return Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second) / 86400000 + 25569;
}

const styles = () => {
  const fills = ['FFFFFF', 'F1F6F5'];
  const formats = [];
  function style({ fill = 0, font = 0, border = 0, format = 0, align = 'left', wrap = false } = {}) {
    formats.push('<xf xfId="0" fontId="' + font + '" fillId="' + fill + '" borderId="' + border +
      '" numFmtId="' + format + '" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' +
      '<alignment horizontal="' + align + '" vertical="center"' + (wrap ? ' wrapText="1"' : '') + '/></xf>');
    return formats.length - 1;
  }
  style();
  const title = style({ font: 1, border: 1 });
  const caption = style({ font: 2 });
  const note = style({ font: 3 });
  const kinds = Object.fromEntries(Object.entries({ text: 49, state: 49, rate: 164, number: 3, time: 165, date: 166 })
    .map(([kind, format]) => [kind, [2, 3].map(fill => style({
      format, fill, align: kind === 'text' ? 'left' : kind === 'state' ? 'center' : 'right',
      wrap: kind === 'text' || kind === 'state',
    }))]));
  const bands = new Map();
  function band(color) {
    if (!bands.has(color)) {
      fills.push(color);
      bands.set(color, style({ fill: fills.length + 1, font: 4, border: 2, align: 'center', wrap: true }));
    }
    return bands.get(color);
  }
  const font = (size, color, flags = '') => '<font>' + flags + '<sz val="' + size + '"/><color rgb="FF' + color +
    '"/><name val="' + typeface + '"/><family val="2"/></font>';
  const emphasis = (ink, background) => '<dxf><font><b/><color rgb="FF' + ink + '"/></font>' +
    '<fill><patternFill><bgColor rgb="FF' + background + '"/></patternFill></fill></dxf>';
  function render() {
    return xml + '<styleSheet xmlns="' + ns + '">' +
      '<numFmts count="3"><numFmt numFmtId="164" formatCode="0.00%"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy hh:mm"/>' +
      '<numFmt numFmtId="166" formatCode="dd/mm/yyyy"/></numFmts>' +
      '<fonts count="6">' + font(10, '172E2C') + font(14, '0A463D', '<b/>') + font(10, '0D584D', '<b/>') +
      font(10, '405858', '<i/>') + font(10, 'FFFFFF', '<b/>') + font(11, '172E2C') + '</fonts>' +
      '<fills count="' + (fills.length + 2) + '"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
      fills.map(color => '<fill><patternFill patternType="solid"><fgColor rgb="FF' + color + '"/><bgColor indexed="64"/></patternFill></fill>').join('') + '</fills>' +
      '<borders count="3"><border/><border><bottom style="thin"><color rgb="FF539789"/></bottom></border>' +
      '<border><right style="thin"><color rgb="FFFFFFFF"/></right></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="5" fillId="0" borderId="0"><alignment vertical="center"/></xf></cellStyleXfs>' +
      '<cellXfs count="' + formats.length + '">' + formats.join('') + '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      '<dxfs count="3">' + emphasis('105848', 'D6F1E6') + emphasis('842F15', 'FFE5D3') + emphasis('2E4676', 'E3EDFF') + '</dxfs></styleSheet>';
  }
  return { title, caption, note, kinds, band, render };
};

function highlight({ columns, rows }) {
  const conditions = [
    ['Revu', 'Terminée', 'Corrigée', 'Corrigé', 'Réussi', 'Oui'],
    ['À reprendre', 'À retenter', 'À commencer'],
    ['En cours', 'Consulté', 'Envoyé', 'Pas encore tenté', 'Non signalé'],
  ];
  let priority = 0;
  return columns.map(({ kind }, i) => {
    if (!rows.length || !['rate', 'state'].includes(kind)) return '';
    const col = letter(i + 1);
    const start = col + (header + 1);
    const rules = kind === 'state' ? conditions.map((values, id) =>
      '<cfRule type="expression" dxfId="' + id + '" priority="' + (++priority) + '"><formula>OR(' +
      values.map(value => start + '="' + value + '"').join(',') + ')</formula></cfRule>').join('')
      : '<cfRule type="colorScale" priority="' + (++priority) + '"><colorScale><cfvo type="num" val="0"/><cfvo type="num" val="1"/>' +
        '<color rgb="FFFCE3D7"/><color rgb="FFCBEDE4"/></colorScale></cfRule>';
    return '<conditionalFormatting sqref="' + start + ':' + col + (header + rows.length) + '">' + rules + '</conditionalFormatting>';
  }).join('');
}

function label(ref, style, value) {
  return '<c r="' + ref + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' + escape(value) + '</t></is></c>';
}
function lines(value, width) {
  const limit = Math.max(4, width - 2);
  let length = 0;
  let count = 1;
  for (const word of String(value).split(/\s+/)) {
    const size = word.length + (word.match(/[A-ZMWQ@Œ]/g)?.length || 0) * .32;
    if (length && length + size + 1 > limit) { length = 0; count++; }
    length += size + (length ? 1 : 0);
    if (length > limit) { count += Math.ceil(length / limit) - 1; length %= limit; }
  }
  return count;
}
function rowXml(values, columns, line, style) {
  let height = 14;
  const cells = columns.map(({ kind, width }, i) => {
    const ref = letter(i + 1) + line;
    const id = style.kinds[kind][line % 2];
    let value = values[i];
    const start = '<c r="' + ref + '" s="' + id + '"';
    if (value == null || value === '') return start + '/>';
    if (kind === 'text' || kind === 'state') {
      height = Math.max(height, 14 * lines(value, width));
      return label(ref, id, value);
    }
    if (kind === 'time' || kind === 'date') value = excelDate(value, kind === 'date');
    if (!Number.isFinite(value)) throw new Error('Donnée numérique ou date invalide en ' + ref);
    // Chaque taux suit les colonnes du numérateur et du dénominateur.
    const formula = kind === 'rate' ? '<f>IFERROR(' + letter(i - 1) + line + '/' + letter(i) + line + ',"n.a.")</f>' : '';
    return start + '>' + formula + '<v>' + value + '</v></c>';
  });
  return '<row r="' + line + '" ht="' + Math.min(height, 405) + '" customHeight="1">' + cells.join('') + '</row>';
}

// L’export travaille par blocs pour ne pas assembler tout le classeur en XML
// dans une seule chaîne, notamment avec plusieurs classes et leurs historiques.
function* worksheet(table, style, info) {
  const { columns, rows, color } = table;
  if (columns.length > 25 || rows.length > 1048576 - header) throw new Error('Sélection trop grande pour une seule feuille.');
  const end = letter(columns.length);
  const last = header + rows.length;
  const band = style.band(color);
  const split = columns[0].label === 'Pseudo' ? 2 : columns[0].label === 'Niveau' ? 3 : 2;
  const origin = letter(split) + (header + 1);
  const height = Math.max(28, 14 * Math.max(...columns.map(c => lines(c.label, c.width - 3))));
  const titles = columns.map((col, i) => label(letter(i + 1) + header, band, col.label)).join('');
  const widths = columns.map((col, i) => '<col min="' + (i + 2) + '" max="' + (i + 2) + '" width="' + col.width + '" customWidth="1"/>').join('');
  yield xml + '<worksheet xmlns="' + ns + '"><sheetPr><tabColor rgb="FF' + color + '"/><pageSetUpPr fitToPage="1"/></sheetPr>' +
    '<dimension ref="B2:' + end + last + '"/><sheetViews><sheetView workbookViewId="0" showGridLines="0">' +
    '<pane xSplit="' + split + '" ySplit="' + header + '" topLeftCell="' + origin + '" activePane="bottomRight" state="frozen"/>' +
    '<selection pane="topRight"/><selection pane="bottomLeft"/><selection pane="bottomRight" activeCell="' + origin + '" sqref="' + origin + '"/>' +
    '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="14"/><cols><col min="1" max="1" width="2.83203125" customWidth="1"/>' +
    widths + '</cols><sheetData><row r="2" ht="23" customHeight="1">' + label('B2', style.title, table.title) +
    columns.slice(1).map((_, i) => '<c r="' + letter(i + 2) + '2" s="' + style.title + '"/>').join('') +
    '</row><row r="3">' + label('B3', style.caption, table.name) + label('D3', style.note, info) + '</row>' +
    '<row r="5">' + label('B5', style.note, table.note) + '</row><row r="' + header + '" ht="' + height + '" customHeight="1">' +
    titles + '</row>';
  for (let i = 0; i < rows.length; i += 250) {
    yield rows.slice(i, i + 250).map((row, j) => rowXml(row, columns, header + 1 + i + j, style)).join('');
  }
  yield '</sheetData><autoFilter ref="B' + header + ':' + end + last + '"/>' + highlight(table) +
    '<pageMargins left="0.25" right="0.25" top="0.25" bottom="0.25" header="0.1" footer="0.1"/>' +
    '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>' +
    '<headerFooter><oddFooter>&amp;LBiogy    &amp;A&amp;RPage &amp;P sur &amp;N</oddFooter></headerFooter></worksheet>';
}

// La palette reste proposée si l’enseignante crée un graphique dans Excel.
function workbookTheme() {
  const colors = {
    dk1: '172E2C', lt1: 'FFFFFF', dk2: '0A463D', lt2: 'F1F6F5',
    accent1: '0F6559', accent2: '225198', accent3: '873052', accent4: '6A408C',
    accent5: '715515', accent6: '096686', hlink: '225198', folHlink: '6A408C',
  };
  const font = '<a:latin typeface="' + typeface + '"/><a:ea typeface=""/><a:cs typeface=""/>';
  const fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  return xml + '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Biogy"><a:themeElements>' +
    '<a:clrScheme name="Biogy">' + Object.entries(colors).map(([id, color]) =>
      '<a:' + id + '><a:srgbClr val="' + color + '"/></a:' + id + '>').join('') + '</a:clrScheme>' +
    '<a:fontScheme name="Biogy"><a:majorFont>' + font + '</a:majorFont><a:minorFont>' + font + '</a:minorFont></a:fontScheme>' +
    '<a:fmtScheme name="Biogy"><a:fillStyleLst>' + fill.repeat(3) + '</a:fillStyleLst><a:lnStyleLst>' +
    [6350, 12700, 19050].map(width => '<a:ln w="' + width + '">' + fill + '<a:prstDash val="solid"/></a:ln>').join('') +
    '</a:lnStyleLst><a:effectStyleLst>' + '<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3) + '</a:effectStyleLst>' +
    '<a:bgFillStyleLst>' + fill.repeat(3) + '</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>';
}

export function classWorkbook(tables, { count, stamp }) {
  const style = styles();
  const parts = [];
  const zip = new Zip((error, bytes) => {
    if (error) throw error;
    parts.push(bytes);
  });
  const put = (path, stream) => {
    const file = new ZipDeflate(path, { level: 4 });
    zip.add(file);
    if (typeof stream === 'string') file.push(strToU8(stream), true);
    else {
      for (const piece of stream) file.push(strToU8(piece));
      file.push(new Uint8Array(), true);
    }
  };
  if (!tables.length) throw new Error('La sélection est vide.');
  const info = 'Biogy, ' + count + (count > 1 ? ' élèves' : ' élève') + '. Données du ' +
    paris.format(new Date(stamp)) + ' (heure de Paris).';
  const map = cb => tables.map((table, i) => cb(table, i + 1)).join('');
  const path = index => 'worksheets/sheet' + index + '.xml';
  const relation = (ref, type, target) => '<Relationship Id="rId' + ref + '" Type="' + office + '/' + type + '" Target="' + target + '"/>';
  const list = rows => xml + '<Relationships xmlns="' + rels + '">' + rows + '</Relationships>';
  const type = (file, id) => '<Override PartName="/xl/' + file + '" ContentType="' + content + id + '+xml"/>';
  put('[Content_Types].xml', xml + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' + type('workbook.xml', 'sheet.main') + type('styles.xml', 'styles') +
    '<Override PartName="/xl/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' +
    map((_, i) => type(path(i), 'worksheet')) + '</Types>');
  put('_rels/.rels', list(relation(1, 'officeDocument', 'xl/workbook.xml')));
  put('xl/_rels/workbook.xml.rels', list(map((_, i) => relation(i, 'worksheet', path(i))) +
    relation(tables.length + 1, 'styles', 'styles.xml') + relation(tables.length + 2, 'theme', 'theme/theme1.xml')));
  put('xl/theme/theme1.xml', workbookTheme());
  put('xl/workbook.xml', xml + '<workbook xmlns="' + ns + '" xmlns:r="' + office + '"><bookViews><workbookView activeTab="0"/></bookViews><sheets>' +
    map((table, i) => '<sheet name="' + escape(table.name) + '" sheetId="' + i + '" r:id="rId' + i + '"/>') + '</sheets><definedNames>' +
    map((table, i) => '<definedName name="_xlnm.Print_Titles" localSheetId="' + (i - 1) + '">&apos;' + escape(table.name) +
      '&apos;!$1:$' + header + '</definedName>') + '</definedNames><calcPr calcMode="autoNoTable" iterate="1" iterateCount="100" iterateDelta="0.001"/></workbook>');
  tables.forEach((table, i) => put('xl/' + path(i + 1), worksheet(table, style, info)));
  put('xl/styles.xml', style.render());
  zip.end();
  return new Blob(parts, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
