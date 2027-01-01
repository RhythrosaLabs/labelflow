import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blogHtml, csvCell, assetsCsv, safeResourceUrl } from '../src/utils/safeExport.js';

test('blog export escapes hostile title and content, retains normal paragraphs', () => {
  const html = blogHtml('</title><script>alert(1)</script>', 'A & B\n<img src=x onerror=alert(1)>');
  assert(!html.includes('<script>'));
  assert(!html.includes('<img'));
  assert(html.includes('&lt;/title&gt;&lt;script&gt;'));
  assert(html.includes('A &amp; B<br>&lt;img'));
  assert(html.includes("script-src 'none'"));
});

test('CSV separates comma/quote-containing fields and neutralizes formulas', () => {
  assert.equal(csvCell('hello, "world"'), '"hello, ""world"""');
  for (const text of ['=1+1','+2','-3','@SUM(1)','  =1','\t=1','\nnormal','\uFEFF=1']) {
    assert.equal(csvCell(text), `"'${text}"`);
  }
  assert.equal(csvCell('normal.wav'), '"normal.wav"');
  assert.equal(assetsCsv([{name:'=1+1.wav',type:'audio',size:'2 KB',date:'Jan 1, 2027'}]), 'Name,Type,Size,Date\r\n"\'=1+1.wav","audio","2 KB","Jan 1, 2027"');
});

test('only valid HTTP(S) resource links are actionable', () => {
  assert.equal(safeResourceUrl('https://example.com/music'), 'https://example.com/music');
  assert.equal(safeResourceUrl('http://example.com'), 'http://example.com/');
  for (const text of ['','javascript:alert(1)','data:text/html,test','file:///etc/passwd','//example.com','https://a:b@example.com','nonsense']) assert.equal(safeResourceUrl(text), '');
});
