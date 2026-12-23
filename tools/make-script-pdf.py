#!/usr/bin/env python3
"""Turns script.md into script.pdf to read from on the night: the story, with
each slide reduced to a cue plus its image and each question to a cue plus its long prompt.

Needs pandoc and Google Chrome."""

import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'


def main():
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'script.md'
    target = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'script.pdf'

    markdown = reading_version(source.read_text(), source.resolve().parent)
    with tempfile.TemporaryDirectory() as tmp:
        html = Path(tmp) / 'script.html'
        subprocess.run(
            ['pandoc', '-f', 'markdown', '-t', 'html5', '--standalone',
             '--metadata', 'pagetitle=Script', '-o', str(html)],
            input=markdown, text=True, check=True,
        )
        html.write_text(html.read_text().replace('</head>', f'<style>{CSS}</style></head>'))
        subprocess.run(
            [CHROME, '--headless', '--disable-gpu', '--no-pdf-header-footer',
             f'--print-to-pdf={target}', html.as_uri()],
            check=True, capture_output=True,
        )
    print(f'Wrote {target}')


def reading_version(markdown: str, base: Path) -> str:
    return BLOCK.sub(lambda match: cue(match, base), markdown)


def cue(match: re.Match, base: Path) -> str:
    kind, name = match.group('kind'), match.group('name')
    lines = [re.sub(r'^> ?', '', line) for line in match.group('body').split('\n')]
    if kind == 'Slide':
        return f'::: {{.cue .slide}}\n🖼️ **Slide** · {name}\n\n{image(lines, base)}\n:::'
    return f'::: {{.cue .question}}\n❓ **Question** · {name}\n\n{prompt(lines)}\n:::'


def image(lines: list[str], base: Path) -> str:
    match = IMAGE.search('\n'.join(lines))
    if match is None:
        return ''
    path = base / match.group('path')
    if not path.exists():
        sys.exit(f'Missing image: {path}')
    return f'<img src="{path.as_uri()}" alt="">'


# The question's opening paragraphs, up to its short form, options or fields.
def prompt(lines: list[str]) -> str:
    kept = []
    for line in lines:
        if PROMPT_END.match(line):
            break
        kept.append(line)
    return '\n'.join(kept).strip()


BLOCK = re.compile(
    r'^> \*\*\S+ (?P<kind>Slide|Question): (?P<name>.+?)\*\*\n(?P<body>(?:>.*\n?)*)',
    re.M,
)
IMAGE = re.compile(r'!\[[^\]]*\]\((?P<path>[^)]+)\)')
PROMPT_END = re.compile(r'^(- |\| |\*\*|\d+\. )')

CSS = """
@page { size: A4; margin: 18mm 20mm; }
body { font: 15pt/1.5 Georgia, serif; color: #111; max-width: none; margin: 0; padding: 0; }
h1 { font-size: 22pt; }
h2 { font-size: 19pt; break-before: page; border-bottom: 2px solid #b3202a; padding-bottom: 4pt; }
h2:first-of-type { break-before: auto; }
h3 { font-size: 16pt; }
p { margin: 0 0 10pt; }
.cue { font-family: -apple-system, Helvetica, sans-serif; border-radius: 6pt; margin: 14pt 0; break-inside: avoid; }
.cue p { margin: 0 0 6pt; }
.cue p:last-child { margin-bottom: 0; }
.slide { font-size: 12pt; color: #555; background: #f1f1f1; padding: 5pt 10pt; }
.slide img { display: block; max-width: 100%; max-height: 80mm; margin: 0 auto 4pt; border-radius: 4pt; }
.question { background: #fdeaea; border-left: 5pt solid #b3202a; padding: 10pt 12pt; }
.question p:first-child { color: #b3202a; font-size: 12pt; }
"""


if __name__ == '__main__':
    main()
