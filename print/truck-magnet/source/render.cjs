const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const [svgPath, outPng, outPdf, wIn, hIn, scale] = process.argv.slice(2);
  const svg = fs.readFileSync(svgPath, 'utf8');
  const html = `<!doctype html><html><head><style>@page{size:${wIn}in ${hIn}in;margin:0}html,body{margin:0;padding:0;background:#fff}svg{display:block;width:${wIn}in;height:${hIn}in}</style></head><body>${svg}</body></html>`;
  const b = await chromium.launch();
  const pxW = Math.round(parseFloat(wIn) * 96), pxH = Math.round(parseFloat(hIn) * 96);
  const p = await b.newPage({ viewport: { width: pxW, height: pxH }, deviceScaleFactor: parseFloat(scale || '1') });
  await p.setContent(html);
  if (outPng && outPng !== '-') await p.screenshot({ path: outPng, clip: { x: 0, y: 0, width: pxW, height: pxH } });
  if (outPdf && outPdf !== '-') await p.pdf({ path: outPdf, width: `${wIn}in`, height: `${hIn}in`, printBackground: true, pageRanges: '1' });
  await b.close();
})();
