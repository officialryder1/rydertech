import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliseUrl, siteFacts, visibleText } from './siteFacts.ts';

test('normaliseUrl adds https and refuses private or odd addresses', () => {
	assert.equal(normaliseUrl('  mysite.com '), 'https://mysite.com/');
	assert.equal(normaliseUrl('http://mysite.com/a'), 'http://mysite.com/a');
	for (const bad of ['', 'localhost:5173', 'http://127.0.0.1', 'http://2130706433', 'http://192.168.1.4', 'http://[::1]', 'http://intranet', 'ftp://mysite.com', 'https://a:b@mysite.com']) {
		assert.equal(normaliseUrl(bad), null, bad);
	}
});

test('siteFacts reads the page', () => {
	const html = `<html><head><title>Ada Fabrics, Lagos</title>
		<meta content="width=device-width, initial-scale=1" name="viewport">
		<meta property="og:image" content="/a.png"><script>var s = "<h1><img>";</script></head>
		<body><h1>Ada</h1><img src="a.png" alt=""><img src="b.png"></body></html>`;
	const by = Object.fromEntries(siteFacts('http://ada.com/', html, 2400).map((f) => [f.label, f]));
	assert.equal(by['Secure connection (HTTPS)'].ok, false);
	assert.equal(by['Page title'].ok, true);
	assert.equal(by['Search description'].detail, 'Missing');
	assert.equal(by['Fits a phone screen'].ok, true);
	assert.equal(by['One main heading'].ok, true);
	assert.match(by['Images described'].detail, /^1 of 2 images/);
	assert.equal(by['Preview when shared'].ok, true);
	assert.equal(by['Server response'].ok, false);
	assert.equal(visibleText(html), 'Ada');
});
