// Turns the door hanger SVGs into one two-page PDF (front, back) and proof images.
// Usage: node render.cjs <front.svg> <back.svg> <out.pdf> <widthIn> <heightIn> [proof.png]
const { chromium } = require("playwright");
const fs = require("fs");

(async () => {
  const [front, back, outPdf, wIn, hIn, proof] = process.argv.slice(2);
  const page = (svg) =>
    `<div class="pg">${fs.readFileSync(svg, "utf8")}</div>`;
  const css = `@page{size:${wIn}in ${hIn}in;margin:0}html,body{margin:0;padding:0;background:#fff}.pg{width:${wIn}in;height:${hIn}in;page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto;break-after:auto}svg{display:block;width:${wIn}in;height:${hIn}in}`;
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(
    `<!doctype html><html><head><style>${css}</style></head><body>${page(front)}${page(back)}</body></html>`,
  );
  await p.pdf({
    path: outPdf,
    width: `${wIn}in`,
    height: `${hIn}in`,
    printBackground: true,
  });
  if (proof) {
    // Both sides next to each other, for looking at on a phone.
    const w = Math.round(parseFloat(wIn) * 96);
    const h = Math.round(parseFloat(hIn) * 96);
    const q = await browser.newPage({
      viewport: { width: w * 2 + 72, height: h + 48 },
      deviceScaleFactor: 1.5,
    });
    const side = (svg) =>
      `<div style="width:${w}px;height:${h}px;box-shadow:0 2px 10px rgba(0,0,0,.25)">${fs.readFileSync(svg, "utf8").replace(/width="[^"]+" height="[^"]+"/, `width="${w}" height="${h}"`)}</div>`;
    await q.setContent(
      `<!doctype html><html><body style="margin:0;background:#e9edf2;display:flex;gap:24px;padding:24px">${side(front)}${side(back)}</body></html>`,
    );
    await q.screenshot({ path: proof });
  }
  await browser.close();
})();
