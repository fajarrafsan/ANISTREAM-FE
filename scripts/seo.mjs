import { Buffer } from 'node:buffer';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import process from 'node:process';
import { ANIME_INDEX_PATH, SITE_URL, createDetailMetadata, normalizeAnimeSlug } from '../src/utils/seo.mjs';

export { ANIME_INDEX_PATH, SITE_URL };

const root = fileURLToPath(new URL('../', import.meta.url));
const sitemapFile = resolve(root, 'public/sitemap.xml');
const apiUrl = 'https://anistreasm-be.onrender.com/api/anime/all';
const detailPrefix = SITE_URL + 'anime/detail/';
const primaryPageUrls = [SITE_URL, SITE_URL + ANIME_INDEX_PATH];
const titleTag = /<title>[\s\S]*?<\/title>/;
const previewMarkup = /<!-- seo-content -->[\s\S]*?<!-- \/seo-content -->/;

export function collectAnime(response) {
    if (response?.success !== true || !Array.isArray(response.data)) {
        throw new Error('Respons daftar anime tidak valid.');
    }

    const bySlug = new Map();
    for (const group of response.data) {
        if (!Array.isArray(group?.animeList)) throw new Error('Grup daftar anime tidak valid.');
        for (const anime of group.animeList) {
            const slug = normalizeAnimeSlug(anime?.animeId);
            const title = typeof anime.title === 'string' ? anime.title.trim() : '';
            if (!bySlug.get(slug)) bySlug.set(slug, title);
        }
    }
    return bySlug;
}

function sitemapUrls(anime) {
    if (!anime.size) throw new Error('Daftar anime kosong; sitemap lama dipertahankan.');
    if (anime.size + primaryPageUrls.length > 50000) throw new Error('Sitemap perlu dibagi sebelum melebihi batas 50.000 URL.');
    return [...primaryPageUrls, ...[...anime.keys()].sort().map(slug => detailPrefix + slug)];
}

export function createTextSitemap(anime) {
    return sitemapUrls(anime).join('\n') + '\n';
}

function sitemapFromUrls(urls) {
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map(url => '  <url><loc>' + url + '</loc></url>'),
        '</urlset>',
        '',
    ].join('\n');
}

function sitemapFromAnime(anime) {
    return sitemapFromUrls(sitemapUrls(anime));
}

export function buildPrimaryPagesSitemap() {
    return sitemapFromUrls(primaryPageUrls);
}

export function buildSitemap(response) {
    return sitemapFromAnime(collectAnime(response));
}

async function loadRemoteSitemap(fetchImpl) {
    const response = await fetchImpl(apiUrl, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error('API daftar anime mengembalikan HTTP ' + response.status + '.');
    const anime = collectAnime(await response.json());
    return { xml: sitemapFromAnime(anime), anime };
}

export async function refreshSitemap({ fetchImpl = fetch, outputFile = sitemapFile } = {}) {
    const result = await loadRemoteSitemap(fetchImpl);
    await writeFile(outputFile, result.xml, 'utf8');
    return result;
}

export function animeFromSitemap(xml) {
    const bySlug = new Map();
    for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        if (loc.startsWith(detailPrefix)) bySlug.set(normalizeAnimeSlug(loc.slice(detailPrefix.length)), '');
    }
    return bySlug;
}

function escapeHtml(value) {
    return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function animeName(slug, title = '') {
    return title.trim() || decodeURIComponent(slug).replace(/-/g, ' ');
}

function detailPreview(name, description) {
    return [
        '<main class="seo-preview">',
        '  <h1>' + escapeHtml(name) + '</h1>',
        description ? '  <p>' + escapeHtml(description) + '</p>' : '',
        '  <nav aria-label="Jelajahi Rafsanime">',
        '    <a href="/">Beranda Rafsanime</a>',
        '    <a href="/' + ANIME_INDEX_PATH + '">Daftar anime A–Z</a>',
        '  </nav>',
        '</main>',
    ].filter(Boolean).join('\n    ');
}

function routeShell(html, pageTitle, content) {
    if (!previewMarkup.test(html)) throw new Error('Penanda konten SEO tidak ditemukan pada index.html.');
    return html
        .replace(previewMarkup, () => content)
        .replace(titleTag, () => '<title>' + pageTitle + '</title>')
        .replace(/\s*<link\b[^>]*rel="canonical"[^>]*>/g, '')
        .replace(/\s*<script\b[^>]*id="website-structured-data"[^>]*>[\s\S]*?<\/script>/g, '')
        .replace(/\s*<meta\b[^>]*(?:name|property)="(?:description|og:title|og:description|og:url|twitter:title|twitter:description)"[^>]*>/g, '');
}

// Fallback untuk slug detail yang masih perlu dimuat dari API di browser.
export function createDetailShell(html) {
    return routeShell(html, 'Detail Anime | Rafsanime', detailPreview('Detail anime', ''));
}

export function createAppShell(html) {
    return routeShell(html, 'Rafsanime', '')
        .replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex, follow" />');
}

export function prerenderedDetailFileName(slug) {
    if (typeof slug !== 'string') return null;

    let segment;
    try {
        segment = decodeURIComponent(slug);
    } catch {
        return null;
    }

    const portableSegment = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}\p{So}-]*$/u;
    const reservedWindowsName = /^(?:con|prn|aux|nul|(?:com|lpt)[1-9¹²³])$/i;
    if (!portableSegment.test(segment) || reservedWindowsName.test(segment) || Buffer.byteLength(segment) > 250) return null;

    // The URL uses percent encoding while the static file uses the decoded segment.
    return segment + '.html';
}

export function createDetailPage(html, { slug, title }) {
    const name = animeName(slug, title);
    const metadata = createDetailMetadata(slug, name);
    const pageTitle = escapeHtml(metadata.title);
    const description = escapeHtml(metadata.description);
    const url = escapeHtml(metadata.url);
    const data = JSON.stringify(metadata.structuredData).replace(/</g, '\\u003c');

    const head = [
        '<title>' + pageTitle + '</title>',
        '<meta name="description" content="' + description + '" />',
        '<link rel="canonical" href="' + url + '" />',
        '<meta property="og:title" content="' + pageTitle + '" />',
        '<meta property="og:description" content="' + description + '" />',
        '<meta property="og:url" content="' + url + '" />',
        '<meta name="twitter:title" content="' + pageTitle + '" />',
        '<meta name="twitter:description" content="' + description + '" />',
        '<script id="anime-structured-data" type="application/ld+json" data-seo-static>' + data + '</script>',
    ].join('\n  ');

    return routeShell(html, 'Detail Anime | Rafsanime', detailPreview(name, metadata.description))
        .replace(titleTag, () => head);
}

export function createAnimeIndexPage(bySlug) {
    const entries = [...bySlug.entries()]
        .map(([slug, title]) => ({ slug, title: animeName(slug, title) }))
        .sort((a, b) => a.title.localeCompare(b.title, 'id'));

    const url = SITE_URL + ANIME_INDEX_PATH;
    const title = 'Daftar Anime A–Z (' + entries.length + ' judul) | Rafsanime';
    const description = 'Indeks lengkap ' + entries.length + ' anime di Rafsanime, diurutkan menurut judul.';
    const items = entries.map(({ slug, title: name }) =>
        '      <li><a href="/anime/detail/' + escapeHtml(slug) + '">' + escapeHtml(name) + '</a></li>');

    return [
        '<!doctype html>',
        '<html lang="id">',
        '<head>',
        '  <meta charset="UTF-8" />',
        '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        '  <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />',
        '  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />',
        '  <title>' + escapeHtml(title) + '</title>',
        '  <meta name="description" content="' + escapeHtml(description) + '" />',
        '  <meta name="robots" content="index, follow" />',
        '  <link rel="canonical" href="' + url + '" />',
        '  <style>',
        '    :root { color-scheme: dark; }',
        '    body { margin: 0; padding: 2rem 1rem; background: #0a0a0f; color: #e4e4e7;',
        '           font-family: system-ui, -apple-system, "Segoe UI", sans-serif; line-height: 1.6; }',
        '    main { max-width: 60rem; margin: 0 auto; }',
        '    h1 { font-size: 1.5rem; margin: 0 0 .25rem; }',
        '    p { color: #a1a1aa; margin: 0 0 2rem; }',
        '    a { color: #f87171; }',
        '    ul { columns: 18rem auto; column-gap: 2rem; list-style: none; padding: 0; margin: 0; }',
        '    li { break-inside: avoid; padding: .3rem 0; overflow-wrap: anywhere; }',
        '  </style>',
        '</head>',
        '<body>',
        '  <main>',
        '    <h1>Daftar Anime A–Z</h1>',
        '    <p>' + entries.length + ' judul di <a href="/">Rafsanime</a>, diurutkan menurut judul.</p>',
        '    <ul>',
        ...items,
        '    </ul>',
        '  </main>',
        '</body>',
        '</html>',
        '',
    ].join('\n');
}

async function buildSeo() {
    let source;
    try {
        source = await loadRemoteSitemap(fetch);
    } catch (error) {
        const xml = await readFile(sitemapFile, 'utf8');
        const anime = animeFromSitemap(xml);
        if (!xml.includes('<loc>' + SITE_URL + '</loc>') || !xml.includes('</urlset>') || !anime.size) throw error;
        source = { xml: sitemapFromAnime(anime), anime };
        console.warn('[SEO] ' + error.message + ' Build menggunakan sitemap tersimpan.');
    }

    const { xml, anime } = source;
    const html = await readFile(resolve(root, 'dist/index.html'), 'utf8');
    const detailDir = resolve(root, 'dist/anime/detail');
    await mkdir(detailDir, { recursive: true });
    await Promise.all([
        writeFile(resolve(root, 'dist/app-shell.html'), createAppShell(html)),
        writeFile(resolve(root, 'dist/anime-detail.html'), createDetailShell(html)),
        writeFile(resolve(root, 'dist/sitemap.xml'), xml),
        writeFile(resolve(root, 'dist/sitemap-pages.xml'), buildPrimaryPagesSitemap()),
        writeFile(resolve(root, 'dist/sitemap.txt'), createTextSitemap(anime)),
        writeFile(resolve(root, 'dist', ANIME_INDEX_PATH + '.html'), createAnimeIndexPage(anime)),
    ]);

    let written = 0;
    for (const [slug, title] of anime) {
        const fileName = prerenderedDetailFileName(slug);
        if (!fileName) continue;
        await writeFile(resolve(detailDir, fileName), createDetailPage(html, { slug, title }));
        written += 1;
    }
    console.log('Sitemap: ' + (anime.size + primaryPageUrls.length) + ' URL publik. Detail pra-render: ' + written + '. Detail dinamis: ' + (anime.size - written) + '.');
}

async function main() {
    if (process.argv.includes('--build')) {
        await buildSeo();
    } else {
        const { anime } = await refreshSitemap();
        console.log('Sitemap diperbarui: ' + (anime.size + primaryPageUrls.length) + ' URL publik.');
    }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main().catch(error => { console.error('[SEO] ' + error.message); process.exitCode = 1; });
}
