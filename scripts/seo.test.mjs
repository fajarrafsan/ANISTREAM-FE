import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSitemap, buildPrimaryPagesSitemap, refreshSitemap, createAppShell, createDetailShell, createDetailPage, createAnimeIndexPage, createTextSitemap, animeFromSitemap, prerenderedDetailFileName, collectAnime, SITE_URL, ANIME_INDEX_PATH } from './seo.mjs';
import { createDetailMetadata, getDetailSlug, HOME_DESCRIPTION, HOME_TITLE, WEBSITE_STRUCTURED_DATA } from '../src/utils/seo.mjs';

test('sitemap uses real IDs, deduplicates, and includes only public detail routes', () => {
    const xml = buildSitemap({ success: true, data: [{ animeList: [
        { title: 'One Piece', animeId: 'one-piece' },
        { title: 'Naruto', animeId: 'naruto' },
        { title: 'Duplicate', animeId: 'one-piece' },
        { title: 'Unicode slug', animeId: 'ranma-%c2%bd-2024' },
    ] }] });
    // Beranda + indeks A-Z + 3 slug unik.
    assert.equal((xml.match(/<loc>/g) || []).length, 5);
    assert(xml.includes(`<loc>${SITE_URL}${ANIME_INDEX_PATH}</loc>`));
    assert(xml.includes(`<loc>${SITE_URL}anime/detail/one-piece</loc>`));
    assert(xml.includes(`<loc>${SITE_URL}anime/detail/ranma-%C2%BD-2024</loc>`));
    assert(!xml.includes('/profile'));
    assert(!xml.includes('/episode/'));
    for (const animeId of ['../profile', 'https://other.test', 'x</loc>', '', null]) {
        assert.throws(() => buildSitemap({success:true,data:[{animeList:[{animeId}]}]}));
    }
});

test('upstream 403, empty feed, and malformed response preserve the saved sitemap', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'rafsanime-seo-'));
    const outputFile = join(dir, 'sitemap.xml');
    const saved = buildSitemap({success:true,data:[{animeList:[{animeId:'one-piece'}]}]});
    try {
        await writeFile(outputFile, saved);
        for (const response of [
            {ok:false,status:403},
            {ok:true,json:async()=>({success:true,data:[]})},
            {ok:true,json:async()=>({success:false,errors:'Unavailable'})},
        ]) {
            await assert.rejects(refreshSitemap({outputFile,fetchImpl:async()=>response}));
            assert.equal(await readFile(outputFile,'utf8'),saved);
        }
    } finally {
        await unlink(outputFile);
        await rmdir(dir);
    }
});

test('the text fallback lists the same canonical URLs as XML', () => {
    const response = { success: true, data: [{ animeList: [
        { title: 'Ranma ½', animeId: 'ranma-%c2%bd-2024' },
        { title: 'One Piece', animeId: 'one-piece' },
        { title: 'Duplicate', animeId: 'one-piece' },
    ] }] };
    const locations = [...buildSitemap(response).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    assert.equal(createTextSitemap(collectAnime(response)), locations.join('\n') + '\n');
});

test('the primary pages sitemap points to the homepage and crawlable anime index', () => {
    const xml = buildPrimaryPagesSitemap();
    const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    assert.deepEqual(locations, [SITE_URL, SITE_URL + ANIME_INDEX_PATH]);
});

test('detail HTML keeps the app renderable without claiming the homepage canonical', async () => {
    const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
    const shell = createDetailShell(index);
    assert(shell.includes('<title>Detail Anime | Rafsanime</title>'));
    assert(shell.includes('content="index, follow"'));
    assert(shell.includes('src="/src/main.jsx"'));
    assert(!shell.includes('rel="canonical"'));
    assert(!shell.includes('website-structured-data'));
    assert(!shell.includes('property="og:url"'));
    assert(shell.includes('<h1>Detail anime</h1>'));
    assert(!shell.includes('<h1>Rafsanime</h1>'));
});

test('private SPA fallback starts noindex without homepage content', async () => {
    const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
    const shell = createAppShell(index);
    assert(shell.includes('content="noindex, follow"'));
    assert(shell.includes('src="/src/main.jsx"'));
    assert(!shell.includes('rel="canonical"'));
    assert(!shell.includes('<h1>'));
    assert(!shell.includes('website-structured-data'));
});

test('primary SEO signals use the Rafsanime domain and preserve the old-domain redirect', async () => {
    assert.equal(SITE_URL, 'https://rafsanime.fajarrafsan.my.id/');

    const [index, robots, sitemap, vercelSource] = await Promise.all([
        readFile(new URL('../index.html', import.meta.url), 'utf8'),
        readFile(new URL('../public/robots.txt', import.meta.url), 'utf8'),
        readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8'),
        readFile(new URL('../vercel.json', import.meta.url), 'utf8'),
    ]);
    const vercel = JSON.parse(vercelSource);

    assert(index.includes('<title>' + HOME_TITLE + '</title>'));
    assert(index.includes('name="description" content="' + HOME_DESCRIPTION + '"'));
    assert(index.includes('<h1>Rafsanime</h1>'));
    assert(index.includes('<a href="/daftar-anime">'));
    const [, website] = index.match(/<script id="website-structured-data"[^>]*>([\s\S]*?)<\/script>/);
    assert.deepEqual(JSON.parse(website), WEBSITE_STRUCTURED_DATA);
    assert(index.includes('sizes="96x96" href="/favicon-96x96.png"'));
    const favicon = await readFile(new URL('../public/favicon-96x96.png', import.meta.url));
    assert.equal(favicon.readUInt32BE(16), 96);
    assert.equal(favicon.readUInt32BE(20), 96);
    assert(vercel.rewrites.some(({ destination }) => destination === '/app-shell'));
    assert(!vercel.rewrites.some(({ source }) => source === '/(.*)'));
    assert(index.includes(`<link rel="canonical" href="${SITE_URL}" />`));
    assert(robots.includes(`Sitemap: ${SITE_URL}sitemap.xml`));
    assert(robots.includes(`Sitemap: ${SITE_URL}sitemap-pages.xml`));
    assert(sitemap.includes(`<loc>${SITE_URL}</loc>`));
    assert(!sitemap.includes('https://anistream.fajarrafsan.my.id/'));
    assert.deepEqual(vercel.redirects?.[0], {
        source: '/:path*',
        has: [{ type: 'host', value: 'anistream.fajarrafsan.my.id' }],
        destination: 'https://rafsanime.fajarrafsan.my.id/:path*',
        permanent: true,
    });
    assert(vercel.redirects.some(({ source, destination, has, permanent }) =>
        source === '/:path*' && destination === `${SITE_URL}:path*` && permanent &&
        has?.some(({ type, value }) => type === 'host' && value === 'anistreasm-fe-nine.vercel.app')));
    assert(vercel.redirects.some(({ source, destination, has, permanent }) =>
        source === '/' && destination === SITE_URL && permanent &&
        has?.some(({ type, value }) => type === 'host' && value === 'anistreasm-fe-nine.vercel.app')));
    assert(vercel.redirects.some(({ source, destination, permanent }) =>
        source === '/favicon.ico' && destination === '/favicon-96x96.png' && permanent));
});

test('each prerendered detail page carries its own title, description and canonical', async () => {
    const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
    const one = createDetailPage(index, { slug: 'one-piece', title: 'One Piece' });
    const two = createDetailPage(index, { slug: 'naruto', title: 'Naruto' });

    assert(one.includes('<title>One Piece Subtitle Indonesia | Rafsanime</title>'));
    assert(one.includes('<h1>One Piece</h1>'));
    assert(one.includes('<a href="/daftar-anime">'));
    assert(one.includes(`<link rel="canonical" href="${SITE_URL}anime/detail/one-piece" />`));
    assert(one.includes('name="description" content="Sinopsis, daftar episode, dan informasi One Piece di Rafsanime."'));
    const [, schema] = one.match(/<script id="anime-structured-data"[^>]*>([\s\S]*?)<\/script>/);
    assert.deepEqual(JSON.parse(schema), createDetailMetadata('one-piece', 'One Piece').structuredData);
    // Judul duplikat adalah cacat yang diperbaiki ini, jadi dijaga eksplisit.
    assert.notEqual(one.match(/<title>[^<]*<\/title>/)[0], two.match(/<title>[^<]*<\/title>/)[0]);
    assert(!one.includes('Detail Anime | Rafsanime'));
    assert(one.includes('src="/src/main.jsx"'));

    // Tanpa judul dari API, slug tetap menghasilkan judul yang terbaca.
    assert(createDetailPage(index, { slug: 'black-torch', title: '' }).includes('<title>black torch Subtitle Indonesia'));
    // Kutip di judul tidak boleh memutus atribut meta.
    assert(createDetailPage(index, { slug: 'x', title: 'A "B" & C' }).includes('&quot;B&quot; &amp; C'));
});

test('detail title and JSON-LD preserve special characters safely', async () => {
    const index = await readFile(new URL('../index.html', import.meta.url), 'utf8');
    const title = 'A $& B </script> C';
    const html = createDetailPage(index, { slug: 'special-title', title });
    const [, schema] = html.match(/<script id="anime-structured-data"[^>]*>([\s\S]*?)<\/script>/);
    assert.equal(JSON.parse(schema).mainEntity.name, title);
    assert(html.includes('<h1>A $&amp; B &lt;/script&gt; C</h1>'));
    assert.equal((html.match(/<title>/g) ?? []).length, 1);
});

test('detail URL normalizes encoding and rejects malformed path segments', () => {
    assert.equal(getDetailSlug('/anime/detail/ranma-%c2%bd-2024/'), 'ranma-%C2%BD-2024');
    assert.equal(createDetailMetadata('ranma-½-2024', 'Ranma ½').url, SITE_URL + 'anime/detail/ranma-%C2%BD-2024');
    for (const pathname of ['/anime/detail/a%2Fb', '/anime/detail/%', '/anime/detail/a/b', '/catalog']) {
        assert.equal(getDetailSlug(pathname), null);
    }
});

test('prerendered filenames decode Unicode slugs and reject unsafe segments', () => {
    assert.equal(prerenderedDetailFileName('one-piece'), 'one-piece.html');
    assert.equal(prerenderedDetailFileName('ranma-%C2%BD-2024'), 'ranma-½-2024.html');
    assert.equal(prerenderedDetailFileName('magical%E2%98%85explorer'), 'magical★explorer.html');

    for (const slug of ['..', 'a/b', 'a%2Fb', 'a%5Cb', 'a%3Ab', 'a%', '-lead', 'a b', 'CON', 'LPT¹', '界'.repeat(84), '']) {
        assert.equal(prerenderedDetailFileName(slug), null, slug);
    }
});

test('a saved sitemap still yields the slug list when the API is down', () => {
    const xml = buildSitemap({ success: true, data: [{ animeList: [
        { title: 'One Piece', animeId: 'one-piece' },
        { title: 'Naruto', animeId: 'naruto' },
    ] }] });
    const anime = animeFromSitemap(xml);
    assert.deepEqual([...anime.keys()].sort(), ['naruto', 'one-piece']);
    // Beranda bukan halaman detail dan tidak boleh ikut terbawa.
    assert(!anime.has(''));
});

test('collectAnime keeps the first title for a duplicated slug', () => {
    const anime = collectAnime({ success: true, data: [{ animeList: [
        { title: 'One Piece', animeId: 'one-piece' },
        { title: 'One Piece (dup)', animeId: 'one-piece' },
    ] }] });
    assert.equal(anime.size, 1);
    assert.equal(anime.get('one-piece'), 'One Piece');
});

test('the A-Z index links every title as plain crawlable HTML', () => {
    const html = createAnimeIndexPage(new Map([
        ['one-piece', 'One Piece'],
        ['naruto', 'Naruto'],
        ['black-torch', ''],
    ]));

    assert(html.startsWith('<!doctype html>'));
    assert(html.includes('<a href="/anime/detail/one-piece">One Piece</a>'));
    assert(html.includes('<a href="/anime/detail/naruto">Naruto</a>'));
    // Tanpa judul dari API, slug tetap jadi teks tautan yang terbaca.
    assert(html.includes('<a href="/anime/detail/black-torch">black torch</a>'));
    assert(html.includes(`<link rel="canonical" href="${SITE_URL}${ANIME_INDEX_PATH}" />`));
    assert(html.includes('content="index, follow"'));

    // Inti dari halaman ini: dapat dirayapi tanpa menjalankan JavaScript.
    assert(!html.includes('<script'));

    // Diurutkan menurut judul, bukan menurut slug.
    const order = [...html.matchAll(/detail\/([a-z-]+)"/g)].map(m => m[1]);
    assert.deepEqual(order, ['black-torch', 'naruto', 'one-piece']);
});
