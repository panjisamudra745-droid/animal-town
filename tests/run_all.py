#!/usr/bin/env python3
"""Runs every test suite and WRITES TEST_REPORT.md from the real results (only PASS lines that actually ran)."""
import subprocess, os, sys, glob, datetime, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); os.chdir(ROOT)
ver = open('VERSION').read().strip()
def sh(cmd, timeout=240):
    try: r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout); return r.returncode, r.stdout + r.stderr
    except Exception as e: return 99, 'FAIL: ' + str(e)
suites = []
files = [f for f in glob.glob('**/*.js', recursive=True) + glob.glob('**/*.mjs', recursive=True) if 'node_modules' not in f and not f.startswith('backups')]
bad = []
for f in files:
    rc, out = sh(['node', '--check', f])
    if rc: bad.append(f + ': ' + out.strip()[:100])
suites.append(('Syntax (node --check, ' + str(len(files)) + ' file JS)', [('PASS' if not bad else 'FAIL', 'semua file JS valid' if not bad else '; '.join(bad))]))
cmds = [('Save system (Node, localStorage mock)', ['node', 'tests/save-test.js']), ('Home/furnitur/chest/tungku (Node)', ['node', 'tests/home-test.mjs']),
        ('Server multiplayer (LOCAL test 127.0.0.1)', ['node', 'tests/smoke.js']), ('Feature audit (pemeriksaan keberadaan hook)', ['node', 'tests/feature-audit.js']), ('Capacity multiplayer (50 pemain)', ['node', 'tests/capacity-test.js'])]
cmds += [(os.path.basename(x), ['node', x]) for x in sorted(glob.glob('tests/*-test.mjs')) if 'home-test' not in x]
cmds += [('UI di Chromium headless (Playwright)', ['python3', 'tests/browser/ui_test.py'])]
for title, cmd in cmds:
    rc, out = sh(cmd); rows = [(m.group(1), m.group(2).strip()) for m in re.finditer(r'^(PASS|FAIL): (.*)$', out, re.M)]
    if rc and "Executable doesn't exist" in out and 'playwright' in title.lower(): rows.append(('NOT TESTED', 'Chromium Playwright belum terpasang pada lingkungan ini'))
    elif rc and not any(s == 'FAIL' for s, _ in rows): rows.append(('FAIL', 'suite berhenti dengan error: ' + out.strip()[-200:]))
    if not rows: rows.append(('FAIL', 'tidak ada hasil tes'))
    suites.append((title, rows))
tot = sum(len(r) for _, r in suites); fl = sum(1 for _, r in suites for s, _ in r if s == 'FAIL'); nt = sum(1 for _, r in suites for s, _ in r if s == 'NOT TESTED')
L = [f'# Animal Town {ver} — Test Report', '', f'Dibuat otomatis oleh `tests/run_all.py` pada {datetime.datetime.now(datetime.timezone.utc):%Y-%m-%d %H:%M} UTC (Node {sh(["node","-v"])[1].strip()}). Hanya tes yang benar-benar dijalankan yang ditulis PASS.', '', f'**Ringkasan: {tot - fl - nt} PASS, {fl} FAIL, {nt} NOT TESTED, dari {tot} pemeriksaan.**', '']
for t, rows in suites:
    L += [f'## {t}', ''] + [f'- {s}: {m}' for s, m in rows] + ['']
L += ['## NOT TESTED', ''] + [f'- NOT TESTED: {m}' for _, rows in suites for status, m in rows if status == 'NOT TESTED'] + ['- NOT TESTED: ' + x.strip() for x in open('tests/NOT_TESTED.txt', encoding='utf8') if x.strip()]
open('TEST_REPORT.md', 'w', encoding='utf8').write('\n'.join(L) + '\n'); print('\n'.join(L[:6])); sys.exit(1 if fl else 0)
