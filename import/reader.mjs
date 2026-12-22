const maxText = 80000;
async function pdfText(bytes) {
  const pdf = await import('./lib/pdf.min.mjs');
  pdf.GlobalWorkerOptions.workerSrc = new URL('./lib/pdf.worker.min.mjs', import.meta.url).href;
  const task = pdf.getDocument({data:bytes, isEvalSupported:false, useWorkerFetch:false});
  try {
    const doc = await task.promise;
    if (doc.numPages > 20) throw Error('Choose a PDF with 20 pages or fewer.');
    const main = [], sidebar = [];
    for (let i=1; i<=doc.numPages; i++) {
      const page = await doc.getPage(i);
      const {items} = await page.getTextContent();
      const words = items.filter(w => w.str?.trim());
      // LinkedIn's PDF has a contact and skills column on the left.
      const width = page.view[2] - page.view[0];
      const twoColumns = words.some(w => /^Contact$/i.test(w.str.trim()) && w.transform[4] < width*.3)
        && words.some(w => w.transform[4] > width*.3 && w.height > 16);
      for (const side of twoColumns ? [false,true] : [false]) {
        let y, row = '';
        const output = side ? sidebar : main;
        for (const word of words) {
          if (twoColumns && (word.transform[4] < width*.30) !== side) continue;
          if (row && Math.abs(word.transform[5]-y)>3) {
            output.push(row);
            row = '';
          }
          row += (row ? ' ' : '') + word.str.trim();
          y = word.transform[5];
        }
        if (row) output.push(row);
      }
    }
    return main.concat(sidebar).join('\n');
  } finally {
    await task.destroy();
  }
}

async function docxText(bytes) {
  const {unzipSync,strFromU8} = await import('./lib/fflate.mjs');
  const path = 'word/document.xml';
  let found = false;
  const files = unzipSync(bytes,{filter(entry) {
    if (entry.name !== path || found || entry.originalSize > 4000000) return false;
    found = true;
    return true;
  }});
  if (!files[path]) throw Error('Choose a valid DOCX or paste the text.');
  const xml = new DOMParser().parseFromString(strFromU8(files[path]),'application/xml');
  if (xml.querySelector('parsererror')) throw Error('Could not read this DOCX.');
  return Array.from(xml.getElementsByTagNameNS('*','p'), p =>
    Array.from(p.getElementsByTagNameNS('*','*'), node =>
      node.localName === 't' ? node.textContent : ['tab','br'].includes(node.localName) ? ' ' : ''
    ).join('')
  ).join('\n');
}

export async function readFile(file) {
  if (!file.size || file.size > 5*1024*1024) throw Error('Choose a non-empty file up to 5 MB.');
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['pdf','docx','txt'].includes(ext)) throw Error('Choose a PDF, DOCX or TXT file.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const text = ext==='pdf' ? await pdfText(bytes) : ext==='docx' ? await docxText(bytes) :
    new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if (!text.trim() || text.includes('\0')) throw Error('No readable text. For a scan, paste the text instead.');
  if (text.length > maxText) throw Error('Paste the relevant sections only (up to 80,000 characters).');
  return text.trim();
}
