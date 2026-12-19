#!/usr/bin/env python3
"""Portable project maintenance. Python 3.9+, standard library only."""
import argparse
import hashlib
import json
import mimetypes
import re
import sys
from datetime import datetime
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://shaunwyh.github.io/xmh/'


def library():
    text = (ROOT / 'library-data.js').read_text(encoding='utf-8')
    prefix = 'window.CASTLE_LIBRARY = '
    if not text.startswith(prefix):
        raise ValueError('Unexpected library-data.js assignment')
    return json.loads(text[len(prefix):].strip().removesuffix(';'))


def digest(path):
    result = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            result.update(block)
    return result.hexdigest()


def local_file(name):
    path = (ROOT / unquote(urlsplit(name).path)).resolve()
    if ROOT not in path.parents or not path.is_file():
        raise ValueError('Missing or invalid project file: ' + name)
    return path


class Metadata(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.meta = {}
        self.resources = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta':
            self.meta[a.get('property') or a.get('name') or a.get('itemprop')] = a.get('content')
        if tag in ('script', 'img') and a.get('src'):
            self.resources.append(a['src'])
        if tag == 'link' and a.get('rel') in ('stylesheet', 'icon', 'apple-touch-icon'):
            self.resources.append(a['href'])


def runtime_library(tracks, check_only=False):
    """Keep library-data.js as the authoring source, not a browser dependency."""
    def write(path, data):
        if path.exists() and path.read_bytes() == data:
            return
        if check_only:
            raise ValueError(f'Stale runtime data: {path.name}. Run sync-share-pages.')
        path.parent.mkdir(exist_ok=True)
        path.write_bytes(data)

    def encode(obj):
        return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf-8')

    out = []
    for track in tracks:
        ident = track['id']
        if not re.fullmatch('[a-z0-9-]+', ident):
            raise ValueError('Invalid track id: ' + ident)
        data = encode(track['cues'])
        version = hashlib.sha256(data).hexdigest()[:16]
        name = 'cues/' + ident + '.json'
        write(ROOT / name, data)
        brief = {k: track[k] for k in ('id', 'title', 'category', 'sequence', 'duration',
                                       'audio', 'fileTimestamp', 'publishedAt')}
        brief.update(cueURL=name + '?v=' + version, cueBytes=len(data))
        out.append(brief)
    script = b'window.CASTLE_LIBRARY = ' + encode(out) + b';\n'
    write(ROOT / 'library-index.js', script)
    return 'library-index.js?v=' + hashlib.sha256(script).hexdigest()[:16]


def sync_share_pages(check_only=False):
    tracks = library()
    runtime = runtime_library(tracks, check_only)
    main = ROOT / 'index.html'
    app = main.read_text(encoding='utf-8')
    body = app[app.index('<body>'):]
    body, count = re.subn(r'library-(?:index|data)\.js\?v=[\w-]+', runtime, body)
    if count != 1:
        raise ValueError('Expected a single runtime index script')
    changed = []
    for path in [main] + [ROOT / 'share' / t['id'] / 'index.html' for t in tracks]:
        old = path.read_text(encoding='utf-8')
        new = old[:old.index('<body>')] + body
        if old != new:
            changed.append(str(path.relative_to(ROOT)))
            if not check_only:
                path.write_text(new, encoding='utf-8')
    if check_only and changed:
        raise ValueError('Stale pages: ' + ', '.join(changed))
    print(('Checked' if check_only else 'Synchronized') + ' runtime library and pages; changed: ' + str(len(changed)))


def check(skip_audio=False):
    tracks = library()
    if skip_audio:
        records = json.loads((ROOT / 'docs/content-catalog.json').read_text(encoding='utf-8'))['tracks']
        catalog_entries = {r['id']: r for r in records}
        if set(catalog_entries) != {t['id'] for t in tracks}:
            raise ValueError('Update the audio catalog before checking a sparse checkout')
    ids = set()
    audio = set()
    sequences = set()
    warnings = []
    shared = json.loads((ROOT / 'share/share-index.json').read_text(encoding='utf-8'))
    if len({item['id'] for item in shared}) != len(shared):
        raise ValueError('Duplicate share-index IDs')
    shares = {item['id']: item for item in shared}
    if set(shares) != {t['id'] for t in tracks}:
        raise ValueError('Share index and library IDs do not match')
    for track in tracks:
        ident = track['id']
        if not re.fullmatch(r'[a-z0-9-]+', ident) or ident in ids:
            raise ValueError('Invalid or duplicate ID: ' + ident)
        if track['audio'] in audio or (track['category'], track['sequence']) in sequences:
            raise ValueError('Duplicate audio or category sequence: ' + ident)
        ids.add(ident)
        audio.add(track['audio'])
        sequences.add((track['category'], track['sequence']))
        if skip_audio:
            record = catalog_entries[ident]
            if any(record[k] != track[k] for k in ('audio', 'title', 'sequence', 'duration')) or record['cueCount'] != len(track['cues']):
                raise ValueError('Catalog mismatch: ' + ident)
        else:
            local_file(track['audio'])
        for field in ('fileTimestamp', 'publishedAt'):
            if datetime.fromisoformat(track[field]).utcoffset() is None:
                raise ValueError('Timestamp needs timezone: ' + ident + ' / ' + field)
        previous = -1
        for cue in track['cues']:
            if not cue['text'].strip() or not 0 <= cue['start'] <= cue['end'] <= track['duration'] + .1:
                raise ValueError('Invalid cue: ' + ident)
            if cue['start'] < previous:
                raise ValueError('Cue start times not ordered: ' + ident)
            previous = cue['start']
        if not track['cues']:
            raise ValueError('Empty subtitles: ' + ident)
        path = ROOT / 'share' / ident / 'index.html'
        page = Metadata(path.read_text(encoding='utf-8')).meta
        record = shares[ident]
        expected_url = SITE + 'share/' + ident + '/'
        if page.get('castle-shared-story') != ident or page.get('og:title') != track['title']:
            raise ValueError('Wrong share target/title: ' + ident)
        if record['title'] != track['title'] or record['url'] != expected_url or page.get('og:url') != expected_url:
            raise ValueError('Wrong share URL/index: ' + ident)
        if page.get('og:image') != record['image'] or not record['image'].startswith(SITE):
            raise ValueError('Wrong share image: ' + ident)
        local_file(record['image'][len(SITE):])
        if not (ROOT / 'subtitles' / (ident + '.srt')).exists():
            warnings.append(ident)
    index = (ROOT / 'index.html').read_text(encoding='utf-8')
    for name in Metadata(index).resources:
        if not urlsplit(name).scheme:
            local_file(name)
    for path in ROOT.glob('*.js'):
        if path.name == 'library-data.js':
            continue
        for name in re.findall(r"(?:from\s*|import\s*)['\"](\./[^'\"]+)['\"]", path.read_text(encoding='utf-8')):
            local_file(name)
    sync_share_pages(check_only=True)
    print(json.dumps({'tracks': len(tracks), 'letters': sum(t['category'] == 'letter' for t in tracks),
                      'stories': sum(t['category'] == 'story' for t in tracks),
                      'audioFiles': 'skipped; catalog only' if skip_audio else len(audio), 'cues': sum(len(t['cues']) for t in tracks),
                      'sharePages': len(shared), 'standaloneSRT': len(tracks) - len(warnings),
                      'note': 'Static checks only. Missing standalone SRT is expected for older entries; all cues live in library-data.js.'},
                     ensure_ascii=False, indent=2))


def catalog(output):
    items = []
    for track in library():
        item = {k: v for k, v in track.items() if k != 'cues'}
        path = local_file(track['audio'])
        item.update(cueCount=len(track['cues']), audioBytes=path.stat().st_size,
                    audioSHA256=digest(path), audioURL=SITE + track['audio'],
                    shareURL=SITE + 'share/' + track['id'] + '/')
        items.append(item)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({'site': SITE, 'tracks': items}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('Wrote catalog for', len(items), 'tracks to', output)


def stamp(seconds, separator=','):
    ms = round(seconds * 1000)
    hours, ms = divmod(ms, 3600000)
    minutes, ms = divmod(ms, 60000)
    sec, ms = divmod(ms, 1000)
    return f'{hours:02}:{minutes:02}:{sec:02}{separator}{ms:03}'


def export_subtitles(output):
    output.mkdir(parents=True, exist_ok=True)
    for track in library():
        cues = track['cues']
        paragraphs = []
        last = object()
        for cue in cues:
            group = cue.get('paragraph', 0)
            if group != last:
                paragraphs.append('')
                last = group
            paragraphs[-1] += cue['text']
        srt = '\n\n'.join(f'{i + 1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i, c in enumerate(cues)) + '\n'
        vtt = 'WEBVTT\n\n' + '\n\n'.join(f'{stamp(c["start"], ".")} --> {stamp(c["end"], ".")}\n{c["text"]}' for c in cues) + '\n'
        for suffix, content in [('txt', '\n\n'.join(paragraphs) + '\n'), ('srt', srt), ('vtt', vtt)]:
            (output / (track['id'] + '.' + suffix)).write_text(content, encoding='utf-8')
    print('Exported existing cues (no retranscription):', len(library()), 'tracks to', output)


class RangeHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        self.remaining = None
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        self.remaining = None
        path = Path(self.translate_path(self.path))
        value = self.headers.get('Range')
        if not value or not path.is_file():
            return super().send_head()
        size = path.stat().st_size
        match = re.fullmatch(r'bytes=(\d*)-(\d*)', value)
        if not match or not any(match.groups()) or size == 0:
            self.send_error(416, 'Unsupported or empty byte range')
            return None
        first, last = match.groups()
        if first:
            start, end = int(first), min(int(last), size - 1) if last else size - 1
        else:
            start, end = max(0, size - int(last)), size - 1
        if start > end or start >= size:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        stream = path.open('rb')
        stream.seek(start)
        self.remaining = end - start + 1
        self.send_response(206)
        self.send_header('Content-Type', mimetypes.guess_type(str(path))[0] or 'application/octet-stream')
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(self.remaining))
        self.end_headers()
        return stream

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def copyfile(self, source, destination):
        try:
            if self.remaining is None:
                return super().copyfile(source, destination)
            while self.remaining:
                chunk = source.read(min(65536, self.remaining))
                if not chunk:
                    break
                destination.write(chunk)
                self.remaining -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def log_message(self, *_):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    sub.add_parser('check').add_argument('--skip-audio', action='store_true',
                                         help='Check catalog instead of local MP3s in a sparse checkout')
    serve = sub.add_parser('serve')
    serve.add_argument('--port', type=int, default=8787)
    serve.add_argument('--host', default='127.0.0.1')
    sync = sub.add_parser('sync-share-pages')
    sync.add_argument('--check', action='store_true')
    cat = sub.add_parser('catalog')
    cat.add_argument('--output', type=Path, default=ROOT / 'docs/content-catalog.json')
    export = sub.add_parser('export-subtitles')
    export.add_argument('--output', type=Path, default=ROOT / 'exports/subtitles')
    args = parser.parse_args()
    if args.command == 'check':
        check(args.skip_audio)
    elif args.command == 'catalog':
        catalog(args.output)
    elif args.command == 'sync-share-pages':
        sync_share_pages(args.check)
    elif args.command == 'export-subtitles':
        export_subtitles(args.output)
    else:
        print(f'Preview: http://{args.host}:{args.port}/ (Ctrl+C to stop)', flush=True)
        try:
            ThreadingHTTPServer((args.host, args.port), RangeHandler).serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, OSError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
