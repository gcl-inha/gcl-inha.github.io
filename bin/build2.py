# Builds the inner pages (Korean and English) of the GCL homepage mock-up.
# Copy comes from the repo's data/*.yml and docs/*.md, and the research themes from the PI's introduction deck.
# usage: build2.py <gclhome repo> <output dir>
import sys, re, os, html
import yaml, markdown
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
D = lambda n: yaml.safe_load(open(f'{SRC}/data/{n}.yml', encoding='utf-8'))
esc = lambda s: html.escape(str(s or ''), quote=True)
PAGES = ['index', 'people', 'research', 'publications', 'projects', 'teaching', 'join-us', 'news']
NAV = [('Home', 'index'), ('People', 'people'), ('Research', 'research'), ('Publications', 'publications'), ('Projects', 'projects'), ('Teaching', 'teaching'), ('Join Us', 'join-us')]
href = lambda n, lang: f'{n}.en.html' if lang == 'en' else f'{n}.html'
FONTS = 'https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Montserrat:wght@300;400;500;600;700&family=IBM+Plex+Sans+KR:wght@300;400;500;600;700&display=swap'

# small line icons drawn for the site (house, mail, scholar cap, LinkedIn, document, GitHub)
ICON = {
 'web': '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
 'email': '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6 8.5 7 8.5-7"/>',
 'scholar': '<path d="M2 9.5 12 4l10 5.5L12 15z"/><path d="M6.5 12v4.5c3 2.5 8 2.5 11 0V12"/><path d="M21 10v5"/>',
 'linkedin': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.5 10v7M7.5 7v.01M11.5 17v-7M11.5 13c0-2 1.2-3 2.8-3s2.7 1 2.7 3v4"/>',
 'cv': '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 15.5h6M9 8.5h2"/>',
 'github': '<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.6 2.8 5.6 3.1 5.6 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.2 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>'}
LABEL = {'web': 'Homepage', 'email': 'Email', 'scholar': 'Google Scholar', 'linkedin': 'LinkedIn', 'cv': 'CV', 'github': 'GitHub'}
def icons(p):
    out = ''
    for k in ('web', 'email', 'scholar', 'linkedin', 'github', 'cv'):
        if not p.get(k): continue
        u = f'mailto:{p[k]}' if k == 'email' else p[k]
        out += f'<a href="{esc(u)}" aria-label="{LABEL[k]}" title="{LABEL[k]}"><svg viewBox="0 0 24 24" aria-hidden="true">{ICON[k]}</svg></a>'
    return f'<div class="ic">{out}</div>' if out else ''


def page(name, lang, title, search, body, css='', scripts=''):
    cur = name
    nav = ''.join(f'<a{" class=\"on\" aria-current=\"page\"" if n == cur else ""} href="{href(n, lang)}">{t}</a>' for t, n in NAV)
    nav += f'<a class="lang" href="{href(name, "ko" if lang == "en" else "en")}" lang="{"ko" if lang == "en" else "en"}">{"<b>KO</b> / EN" if lang == "ko" else "KO / <b>EN</b>"}</a>'
    addr = '인하대학교 생성컴퓨팅 연구실 · 인천광역시 미추홀구 인하로 100' if lang == 'ko' else 'Generative Computing Lab, Inha University · 100 Inha-ro, Michuhol-gu, Incheon, Korea'
    doc = f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(search)}">
<link rel="stylesheet" href="{FONTS}">
<link rel="stylesheet" href="site.css">
<style>
{css}
</style>
</head>
<body>
<header><div class="wrap hd">
<a class="brand" href="{href("index", lang)}"><img src="img/logo.png" alt=""><span>Generative Computing Lab</span></a>
<nav aria-label="{"주 메뉴" if lang == "ko" else "Main menu"}">{nav}</nav>
</div></header>
<main class="wrap">
{body}
</main>
<footer><div class="wrap"><div><p class="fb"><img src="img/logo.png" alt=""><span>Generative Computing Lab</span></p><p>{addr}</p></div><p>Copyright © 2025 - Generative Computing Lab at Inha University</p></div></footer>
{scripts}
</body>
</html>
'''
    open(f'{OUT}/{href(name, lang)}', 'w', encoding='utf-8').write(doc)

strip_front = lambda md: re.sub(r'^---.*?---\s*', '', md, flags=re.S)
def split_name(n):
    m = re.match(r'(.*?)\s*\((.*)\)\s*$', n or '')
    return (m.group(1), m.group(2)) if m else (n, '')


# ================= People =================
ppl = D('people')
PEOPLE_CSS = '''.prof{margin-top:28px}
.pn{margin:0;font:500 30px/1.15 Newsreader,serif;letter-spacing:-.015em}
.kn{margin-left:8px;font:500 15px 'IBM Plex Sans KR',sans-serif;color:var(--muted);letter-spacing:0}
.pt{margin:6px 0 0;color:var(--muted);font-size:15px}
.ic{display:flex;flex-wrap:wrap;gap:0}
.ic a{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;color:var(--sub);transition:color .15s,background .15s}
.ic a:hover{color:var(--blue);background:var(--soft)}
.ic svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.prof .ic{margin:6px 0 0 -7px}.prof .ic a{width:32px;height:32px}.prof .ic svg{width:18px;height:18px}
h2 .cnt{margin-left:10px;font:600 13px Montserrat,sans-serif;color:var(--sub);vertical-align:3px}
/* people as a typographic list: a hairline above each name, no boxes */
.pgrid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:22px 36px}
.pc{padding-top:12px;border-top:1px solid var(--line);min-width:0}
.pc .nm{margin:0;font-size:16px;font-weight:500;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc .nm .kn{font-size:14.5px;margin-left:6px}
.pc .role{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;margin-top:1px;font-size:13px;line-height:1.5;color:var(--sub)}
.pc .role a{color:var(--muted)}
.pc .ic{margin:2px 0 0 -6px;min-height:24px}
.pc .ic a{width:24px;height:24px}
.pc .ic svg{width:15px;height:15px}'''
def people_page(lang):
    pen, pko = split_name(ppl['professor']['name'])
    HUES = [258, 212, 14, 160, 300, 38]
    ini = lambda en: ''.join(w[0] for w in en.replace('-', ' ').split()[:1] + en.split()[-1:]).upper()
    def card(p, role, k, now=None):
        en, ko = split_name(p['name'])
        kn = f'<span class="kn" lang="ko">{esc(ko)}</span>' if ko else ''
        nw = f' · {"현재" if lang == "ko" else "now at"} {esc(now)}' if now else ''
        return f'<li class="pc"><p class="nm">{esc(en)}{kn}</p><span class="role">{role}{nw}</span>{icons(p)}</li>'
    groups = [("Master's Students", [p for p in ppl.get('master') or [] if p.get('name') != 'xxx'], None),
              ('Undergraduate Students', [p for p in ppl.get('undergrads') or [] if p.get('name') != 'xxx'], None),
              ('Alumni', [p for p in ppl.get('former_undergrads') or [] if p.get('name') != 'xxx'], 'Undergraduate Student')]
    body = f'''<div class="ph"><h1>People</h1></div>
<div class="prof"><p class="pn">Prof. {esc(pen)}<span class="kn" lang="ko">{esc(pko)}</span></p><p class="pt">{esc(ppl["professor"].get("type"))}</p>{icons(ppl["professor"])}</div>'''
    k = 0
    for h, lst, fixed in groups:
        cards = ''
        for q in lst: cards += card(q, fixed or q.get('type', ''), k, q.get('now')); k += 1
        body += f'<section class="sec" aria-label="{esc(h)}"><h2>{esc(h)}<span class="cnt">{len(lst)}</span></h2><ul class="pgrid">{cards}</ul></section>'
    page('people', lang, 'GCL People', '연구실 구성원 페이지입니다. 교수가 맨 위에 있고, 석사과정, 학부연구생, 졸업생은 상자 없이 가는 선 아래에 영문 이름, 한글 이름, 한 줄짜리 역할, 홈페이지와 메일 같은 아이콘 링크가 같은 간격으로 놓여 있습니다.' if lang == 'ko' else 'The people page of the lab: the professor at the top, then master\'s students, undergraduate students and alumni in an even list under hairlines, without boxes, each with English and Korean names, role and icon links.', body, PEOPLE_CSS)


# ================= Teaching =================
te = D('teaching')
def teaching_page(lang):
    body = '<div class="ph"><h1>Teaching</h1></div><div class="tgrid">'
    for g in te['groups']:
        rows = ''
        for c in g['courses']:
            nm = f'<a href="{esc(c["link"])}">{esc(c["name"])}</a>' if c.get('link') else esc(c['name'])
            note = f'<span class="note">{esc(c["note"])}</span>' if c.get('note') else ''
            rows += f'<li><span class="cn">{nm}{note}</span><span class="term">{esc(c.get("term"))}</span></li>'
        body += f'<section class="sec" aria-label="{esc(g["title"])}"><h2>{esc(g["title"])}</h2><ul class="clist">{rows}</ul></section>'
    body += '</div>'
    page('teaching', lang, 'GCL Teaching', '강의 목록입니다. 대학원, 학부, 그 밖의 강의가 세 묶음으로 나뉘고 강의마다 이름과 개설 연도가 가는 글씨로 한 줄씩 적혀 있습니다.' if lang == 'ko' else 'Courses taught by the lab, in three groups (graduate, undergraduate, others), one line per course with its years.', body,
         '''.tgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 48px}
.tgrid .sec{margin-top:48px}
.clist{list-style:none;margin:0;padding:0}
.clist li{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:11px 0;border-bottom:1px solid var(--line)}
.clist li:first-child{border-top:1px solid var(--line)}
.cn{font-weight:300}
.cn a{text-decoration:underline;text-decoration-color:#C9D0DA;text-underline-offset:3px}
.cn a:hover{color:var(--blue);text-decoration-color:var(--blue)}
.note{display:block;font-size:12.5px;color:var(--sub)}
.term{font-size:13px;font-weight:400;color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums}
@media(max-width:900px){.tgrid{grid-template-columns:1fr}}''')


# ================= Projects =================
pr = D('projects')
def projects_page(lang):
    items = []
    for state in ('ongoing', 'completed'):
        for p in pr.get(state) or []:
            m = re.match(r'\[(.*?)\]\s*(.*)', p['ko']); role, ko = (m.group(1), m.group(2)) if m else ('', p['ko'])
            items.append(dict(p, role=role, kot=ko, state=state))
    roleT = {'책임': 'PI', '참여': 'Participant'} if lang == 'en' else {}
    body = '<div class="ph"><h1>Projects</h1></div>'
    for state, h in (('ongoing', 'On-going'), ('completed', 'Completed')):
        lst = [it for it in items if it['state'] == state]
        body += f'<section class="sec" aria-label="{h}"><h2>{h}<span class="cnt">{len(lst)}</span></h2>'
        for it in lst:
            t1, t2 = (it['kot'], it['en']) if lang == 'ko' else (it['en'], it['kot'])
            body += f'''<article class="pj"><p class="pjrole"><span class="role {"lead" if it["role"] == "책임" else ""}">{esc(roleT.get(it["role"], it["role"]))}</span>{esc(it["date"])}</p>
<div><h3>{esc(t1)}</h3><p class="en"{' lang="ko"' if lang == 'en' else ''}>{esc(t2)}</p><p class="fund">{esc(it["fund"])}</p></div></article>'''
        body += '</section>'
    page('projects', lang, 'GCL Projects', '연구 과제 페이지입니다. 진행 중인 과제와 종료된 과제가 역할, 기간, 제목, 영문 제목, 지원 기관과 함께 한 줄씩 이어집니다.' if lang == 'ko' else 'Funded research projects of the lab, ongoing and completed, each with role, period, title and funding agency.', body,
         '''h2 .cnt{margin-left:10px;font:600 13px Montserrat,sans-serif;color:var(--sub);vertical-align:3px}
.role{display:inline-block;margin-right:8px;padding:0 7px;font:600 11.5px/1.7 'IBM Plex Sans KR',Montserrat,sans-serif;color:var(--muted);background:var(--soft);border-radius:2px}
.role.lead{color:#fff;background:var(--blue)}
.pj{display:grid;grid-template-columns:210px minmax(0,1fr);gap:6px 32px;padding:16px 0;border-bottom:1px solid var(--line)}
.sec>h2+.pj{border-top:1px solid var(--line)}
.pjrole{margin:3px 0 0;font-size:13px;font-weight:500;color:var(--muted);white-space:nowrap}
.pj h3{margin:0;font:600 17px/1.45 'IBM Plex Sans KR',Montserrat,sans-serif;letter-spacing:-.01em}
.pj .en{margin:2px 0 0;color:var(--muted);font-size:14px;line-height:1.55}
.pj .fund{margin:4px 0 0;font-size:13px;color:var(--sub);line-height:1.55}
@media(max-width:700px){.pj{grid-template-columns:1fr}}''')


# ================= Join Us =================
def join_page(lang):
    md = strip_front(open(f'{SRC}/docs/{"join-us.en.md" if lang == "en" else "join-us.md"}', encoding='utf-8').read())
    md = re.sub(r'^# Join Us\s*', '', md.strip()).replace('](research.md)', f']({href("research", lang)})').replace('](publications.md)', f']({href("publications", lang)})')
    md = re.sub(r'<br>\s*<br>\s*$', '', md.strip())
    if lang == 'ko': md = md.split('\n', 1)[1].strip()   # the PI asked to drop the opening line
    htm = markdown.markdown(md, extensions=['extra', 'sane_lists']).replace('<hr />', '')
    ids = {}
    def add_id(m):
        k = f's{len(ids) + 1}'; ids[k] = m.group(1); return f'<h2 id="{k}">{m.group(1)}</h2>'
    htm = re.sub(r'<h2>(.*?)</h2>', add_id, htm)
    toc = f'<nav aria-label="{"이 페이지의 차례" if lang == "ko" else "On this page"}"><ol>{"".join(f"<li><a href=\"#{k}\">{v}</a></li>" for k, v in ids.items())}</ol></nav>' if ids else ''
    contact = '<p class="contact"><b>지원 연락처</b>안남혁 교수<br><a href="mailto:nhahn@inha.ac.kr">nhahn@inha.ac.kr</a><span>이력서(CV)와 성적표를 첨부해 메일로 보내 주세요.</span></p>' if lang == 'ko' else '<p class="contact"><b>Contact</b>Prof. Namhyuk Ahn<br><a href="mailto:nhahn@inha.ac.kr">nhahn@inha.ac.kr</a><span>Please email your CV and transcript.</span></p>'
    body = f'<div class="ph"><h1>Join Us</h1></div><div class="jgrid"><article class="prose">{htm}</article><aside class="jside">{toc}{contact}</aside></div>'
    page('join-us', lang, 'GCL Join Us', '연구실 지원 안내 페이지입니다. 대학원생과 학부연구생 모집 안내, 지원 전 참고 사항, 연구에 대한 자세, 자주 묻는 질문이 이어지고, 오른쪽에 차례와 지원 연락처가 붙어 있습니다.' if lang == 'ko' else 'How to join the lab: what the lab works on, how to apply, and the contact address, with a contact box on the right.', body,
         '''.jgrid{display:grid;grid-template-columns:minmax(0,760px) minmax(0,260px);justify-content:space-between;gap:40px;margin-top:20px}
.prose{font-size:16px;line-height:1.85;color:#22304a}
.prose>p:first-child{margin-top:0}
.prose h2{margin:48px 0 0;font:600 21px/1.35 'IBM Plex Sans KR',Montserrat,sans-serif;letter-spacing:-.01em;scroll-margin-top:80px}
.prose h2:first-child{margin-top:0}
.prose h3{margin:30px 0 0;font:600 16px/1.4 'IBM Plex Sans KR',Montserrat,sans-serif;color:var(--ink)}
.prose ul{padding-left:20px}
.prose li{margin:6px 0}
.prose a{color:var(--blue)}
.prose strong{font-weight:600;color:var(--ink)}
.jside{position:sticky;top:84px;align-self:start;font-size:13.5px}
.jside ol{list-style:none;margin:0 0 28px;padding:0}
.jside li a{display:block;padding:5px 0;color:var(--muted);text-decoration:none}
.jside li a:hover{color:var(--blue)}
.contact{margin:0;padding:16px 18px;background:var(--soft);border-radius:2px;line-height:1.7}
.contact b{display:block;margin-bottom:4px;font-weight:600;color:var(--ink)}
.contact a{font-weight:600;color:var(--ink)}
.contact span{display:block;color:var(--sub);font-size:12.5px}
@media(max-width:900px){.jgrid{grid-template-columns:1fr}.jside{position:static;order:-1}.jside nav{display:none}}''')


# ================= News =================
news = D('news')
def news_page(lang):
    rows = ''.join(f'<li><time>{esc(n["time"])}</time><p>{n["title"]}</p></li>' for n in news)
    page('news', lang, 'GCL News', '연구실 소식 전체 목록입니다. 날짜와 소식이 한 줄씩 이어지는 흰 바탕의 목록입니다.' if lang == 'ko' else 'All news of the lab, one dated line per item.',
         f'<div class="ph"><h1>News</h1></div><ul class="newslist">{rows}</ul>',
         '''.newslist{list-style:none;margin:28px 0 0;padding:0}
.newslist li{display:grid;grid-template-columns:84px minmax(0,1fr);align-items:baseline;gap:2px 24px;padding:9px 0}
.newslist time{font-size:13px;line-height:1.65;font-weight:600;color:var(--blue);white-space:nowrap}
.newslist p{margin:0;font-size:13px;line-height:1.65}
.newslist a{text-decoration:underline;text-decoration-color:#C9D0DA;text-underline-offset:3px}
.newslist a:hover{color:var(--blue);text-decoration-color:var(--blue)}
@media(max-width:600px){.newslist li{grid-template-columns:1fr}}''')


# ================= Publications =================
pubs = D('publications')
members = {}
for p in [ppl['professor']] + (ppl.get('phd') or []) + (ppl.get('master') or []) + (ppl.get('undergrads') or []) + (ppl.get('former_graduates') or []) + (ppl.get('former_undergrads') or []):
    if p and p.get('name') and p['name'] != 'xxx': members[split_name(p['name'])[0].strip()] = p.get('web') or p.get('scholar') or p.get('github') or p.get('linkedin') or ''
os.makedirs(f'{OUT}/img/papers', exist_ok=True)
for yb in pubs['years']:
    for p in yb['papers']:
        f = f'{SRC}/docs/assets/papers/{p.get("img")}'
        if p.get('img') and os.path.exists(f) and not os.path.exists(f'{OUT}/img/papers/{p["key"]}.jpg'):
            im = Image.open(f).convert('RGB'); im.thumbnail((800, 800)); im.save(f'{OUT}/img/papers/{p["key"]}.jpg', quality=85)
# project pages that are live but not yet in the repo's publications.yml
EXTRA = {'arxiv2026b': {'project': 'https://gcl-inha.github.io/patina/'}, 'arxiv2026c': {'project': 'https://gcl-inha.github.io/pdm/'}}
for yb in pubs['years']:
    for p in yb['papers']:
        for k, v in EXTRA.get(p.get('key'), {}).items(): p.setdefault(k, v)
LINKS = [('project', 'Project'), ('link', 'Link'), ('arXiv', 'arXiv'), ('pdf', 'Paper'), ('slides', 'Slides'), ('poster', 'Poster'), ('video', 'Video'), ('web_demo', 'Web Demo'), ('supplementary', 'Supplementary'), ('code', 'Code'), ('hugging_face', 'Hugging Face')]
def pubs_page(lang):
    blocks = ''
    for yb in pubs['years']:
        ents = ''
        for p in yb['papers']:
            aus = []
            for a in p.get('authors', []):
                key = a['name'].replace('*', '').strip()
                if key in members:
                    u = a.get('link') or members[key]
                    aus.append(f'<a class="lm" href="{esc(u)}">{esc(a["name"])}</a>' if u else f'<span class="lm">{esc(a["name"])}</span>')
                else:
                    aus.append(f'<a href="{esc(a["link"])}">{esc(a["name"])}</a>' if a.get('link') else esc(a['name']))
            note = f' <b>({esc(p["publication_note"])})</b>' if p.get('publication_note') else ''
            lk = ''.join(f'<a href="{esc(p[f])}">{lab}</a>' for f, lab in LINKS if p.get(f))
            th = f'<img src="img/papers/{esc(p["key"])}.jpg" alt="" loading="lazy">' if os.path.exists(f'{OUT}/img/papers/{p["key"]}.jpg') else ''
            ents += f'<li><div class="th">{th}</div><div><p class="pt">{esc(p["title"])}</p><p class="au">{", ".join(aus)}</p><p class="ve">{esc(p.get("venue"))}{note}</p><p class="pl">{lk}</p></div></li>'
        blocks += f'<section class="yr"><h2>{yb["year"]}</h2><ol class="plist">{ents}</ol></section>'
    page('publications', lang, 'GCL Publications', '연구실 논문 목록입니다. 연도별로 묶인 논문마다 왼쪽에 대표 그림, 오른쪽에 제목, 저자, 학회나 저널, 링크가 있고, 저자 중 연구실 구성원에는 점선 밑줄이 있습니다.' if lang == 'ko' else 'Publications of the lab by year: each paper has its figure on the left and its title, authors, venue and links on the right; lab members are underlined among the authors.',
         '<div class="ph"><h1>Publications</h1></div><div class="pubs">' + blocks + '</div>',
         '''.yr{padding-top:40px}
.yr h2{font-size:26px;margin-bottom:6px}
.plist{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.plist li{display:grid;grid-template-columns:300px minmax(0,1fr);align-items:center;gap:14px 32px;padding:20px 0;border-bottom:1px solid var(--line)}
.th img{display:block;width:100%;aspect-ratio:5/2;object-fit:cover;border:1px solid var(--line);border-radius:2px;background:var(--soft)}
.pt{margin:0;font-size:16px;font-weight:600;line-height:1.5}
.au{margin:5px 0 0;font-size:14px;color:var(--muted);line-height:1.65}
.au a{text-decoration:none}
.au a:hover{color:var(--ink)}
.lm{text-decoration:none;border-bottom:1.5px dashed #8fa4be;color:var(--ink)}
.lm:hover{border-bottom-style:solid}
.ve{margin:4px 0 0;font-size:14px;color:var(--ink);font-style:italic}
.ve b{font-style:normal;font-weight:600}
.pl{display:flex;flex-wrap:wrap;gap:2px 16px;margin:6px 0 0;font-size:13.5px;font-weight:500}
.pl a{color:var(--muted);text-decoration:underline;text-decoration-color:#C9D0DA;text-underline-offset:3px}
.pl a:hover{color:var(--blue);text-decoration-color:var(--blue)}
@media(max-width:760px){.plist li{grid-template-columns:1fr}.th img{max-width:420px}}''')


# ================= Research =================
# themes from the PI's introduction deck (인하대_생성컴퓨팅연구실_소개자료.key); English is a translation for review
THEMES = [
 dict(key='resp', n='①', ko='신뢰 / 보호', en='Trust / Protection',
  pill_ko=['콘텐츠 보호 및 딥페이크 방어', '모델의 신뢰성 검증'], out_ko='규제 대응 · 책임감 있는 생성 AI',
  pill_en=['Content protection and deepfake defence', 'Reliability verification of models'], out_en='Responsible, compliant AI',
  subs=[
   dict(ko='콘텐츠 보호 및 딥페이크 방어', en='Content protection and deepfake defence',
    pts_ko=['생성 AI에 의한 창작물 무단 복제 대응을 위한 기술 개발', '미디어 학습 방지 및 생성된 복제 미디어 탐지 기술 연구', '데이터 보호, 생성 데이터 탐지를 위한 모델 정렬 기술 연구'],
    pts_en=['Technology against unauthorized copying of creative work by generative AI', 'Preventing models from learning from media, and detecting generated copies', 'Model alignment for data protection and for detecting generated data'],
    ex=[('Impasto (CVPR25, TMM26)', ['실시간성 및 비가시성 개선을 위한 이미지 무단 복제 방지 연구', '기존 복제 방지 기법 대비 약 200~3500x 속도 개선', '기존 복제 방지 기법 대비 약 15~20% 비가시성 개선'],
         ['Preventing unauthorized image copying, made real-time and less visible', 'About 200 to 3500x faster than earlier anti-copying methods', 'About 15 to 20% less visible than earlier anti-copying methods'])],
    use_ko='AI기본법 출처표시 의무 · 딥페이크 탐지 · 미디어/콘텐츠 도용 방어', use_en='Source labelling under the AI Basic Act, deepfake detection, defence against media and content theft'),
   dict(ko='모델 신뢰성 검증 (배포 전 보증)', en='Model reliability verification (assurance before deployment)',
    pts_ko=['LLM 등 생성 AI 모델의 책임 있는 배포를 위한 신뢰성 검증 연구', '의료·금융·공공·산업 안전 등 고신뢰 AI 응용 분야에서는 생성 AI 모델 배포 전 성능 재현성과 실패 가능성에 대한 엄밀한 검증이 필요'],
    pts_en=['Verifying reliability for the responsible deployment of generative models such as LLMs', 'High-stakes uses such as healthcare, finance, the public sector and industrial safety need rigorous checks of reproducibility and failure risk before a model is deployed'],
    ex=[('Recipe Card', ['기존 모델 카드가 다루지 못하는 재현성·배포 안정성 문제를 통계적 검증 후 배포하는 배포 프로토콜 제안', '단일 체크포인트 성능을 넘어 모델 학습 전략(레시피) 단위의 배포 가능성 판단'],
         ['A deployment protocol that verifies reproducibility and deployment stability statistically, which model cards do not cover', 'Judges whether a training recipe can be deployed, beyond the score of a single checkpoint'])],
    use_ko='고영향 AI 검증/인증 · 의료/금융/공공 배포 안정성 · AI 안전/표준화', use_en='Verification and certification of high-impact AI, stable deployment in healthcare, finance and the public sector, AI safety and standards')]),
 dict(key='every', n='②', ko='지능적 생성', en='Intelligent Generation',
  pill_ko=['컨트롤 가능한 멀티모달 생성 AI', '자가 검증/수정형 생성 AI'], out_ko='검증된 자동 생성 및 개입 최소화',
  pill_en=['Controllable multimodal generative AI', 'Self-verifying and self-correcting generative AI'], out_en='Verified, hands-off AI',
  subs=[
   dict(ko='컨트롤 가능한 멀티모달 생성', en='Controllable multimodal generation',
    pts_ko=['다양한 입력 조건을 하나의 디퓨전 모델에서 조합하는 멀티모달 생성 기술', '스케치·깊이(depth)·BBox·키포인트·색/스타일 등 다중 조건 동시 제어', '다양한 시뮬레이션 환경을 실제 작업 환경에 가깝게 변환하기 위한 생성 AI 기반 Sim2Real 연구', '멀티모달 정보를 활용한 Sim2Real 변환의 정합성 및 일관성 향상 연구'],
    pts_en=['Multimodal generation that combines many input conditions in one diffusion model', 'Controlling sketch, depth, bounding boxes, keypoints, colour and style at the same time', 'Generative Sim2Real that turns simulated environments into ones close to real workplaces', 'Using multimodal information to make Sim2Real conversion consistent and coherent'],
    ex=[('DiffBlender (ESWA26)', ['다양한 멀티모달 조건을 하나의 경량 모델에서 반영하여 사용자의 복잡한 의도를 정밀하게 반영'], ['Reflects many multimodal conditions in one lightweight model, capturing complex user intent precisely']),
        ('생성 AI 기반 Sim2Real', ['다양한 시뮬레이션 환경을 실제 작업 환경에 가깝게 변환하기 위한 생성 AI 기반 Sim2Real 연구', '멀티모달 정보를 활용한 Sim2Real 변환의 정합성 및 일관성 향상 연구'], ['Generative Sim2Real that turns simulated environments into ones close to real workplaces', 'Using multimodal information to make Sim2Real conversion consistent and coherent'])],
    use_ko='AX·미디어 등 도메인별 요구사항을 정밀 반영하는 생성 AI · AX 및 Physical AI 구현을 지원하는 생성 AI 기술', use_en='Generative AI that meets domain requirements in AX and media, and supports AX and physical AI'),
   dict(ko='자가 검증 및 수정 에이전틱 생성', en='Self-verifying and self-correcting agentic generation',
    pts_ko=['생성 결과를 스스로 평가하고 수정하는 에이전틱 AI 기반 이미지 생성 기술', '복잡한 사용자 요청을 객체·관계·스타일 등으로 분해하고, 생성 결과를 자동으로 검증 및 피드백', '다양한 추론 경로와 피드백 루프를 활용하여 생성 품질을 추론 시간에 점진적으로 개선', '사용자의 중간 개입 없는 자율적 지능형 창작 실현'],
    pts_en=['Agentic image generation that evaluates and corrects its own results', 'Breaks complex requests into objects, relations and styles, and verifies and feeds back on the results automatically', 'Improves quality step by step at inference time through several reasoning paths and feedback loops', 'Autonomous creation without the user stepping in midway'],
    ex=[('ICASSP26', ['에이전틱 AI의 피드백 루프를 통한 분해 → 수정 루프 → 결합 방식의 추론 시간 스케일링 이미지 생성 연구'], ['Inference-time scaling for image generation through an agentic feedback loop: decompose, correct in a loop, then compose']),
        ('물류 창고 설계 생성', ['에이전틱 AI의 피드백 루프를 통한 텍스트 기반 2D/3D 물류 창고 설계 생성 연구', 'LLM + 수리 모형을 통한 정합성 검증'], ['Text-driven 2D and 3D warehouse layout generation through an agentic feedback loop', 'Consistency checked with an LLM together with a mathematical model'])],
    use_ko='사람 개입 없는 신뢰성 있는 자동 생성 프레임워크', use_en='A reliable automatic generation framework that needs no human intervention')]),
 dict(key='creative', n='③', ko='창의적 생성', en='Creative Generation',
  pill_ko=['스타일 · 개인화 창작', '인터랙티브 미디어 창작'], out_ko='콘텐츠 · 미디어 제작 자동화',
  pill_en=['Style and personalized creation', 'Interactive media creation'], out_en='Faster media production',
  subs=[
   dict(ko='인터랙티브 창작 AI', en='Interactive creative AI',
    pts_ko=['전문 창작자를 위한 creator-in-the-loop 기반 창작 생성 AI 기술 연구', '창작 생성 AI의 개인화, 창작자의 의도를 반영하기 위해 다양한 스타일 요소를 분리 생성하는 기술 연구'],
    pts_en=['Creator-in-the-loop generative AI for professional creators', 'Personalizing creative AI by generating style elements separately so the creator’s intent comes through'],
    ex=[('StyleComposer', ['창작자가 다양한 디테일 요소를 조절할 수 있는 DiT (Flux) 기반 이미지 생성/스타일 변환 방법'], ['Image generation and style transfer on a DiT (Flux) that lets creators adjust many detailed elements']),
        ('DreamStyler (AAAI24)', ['레퍼런스 이미지 기반 창작 과정을 지원하는 개인화 스타일 생성 기술'], ['Personalized style generation that supports creating from a reference image']),
        ('Cartooner (CVPR23)', ['창작자가 다양한 디테일 요소를 조절할 수 있는 인터랙티브 창작 기술'], ['Interactive creation that lets creators adjust many detailed elements'])],
    use_ko='콘텐츠 미디어 제작의 생산성 및 품질 향상', use_en='Higher productivity and quality in content and media production')]),
 dict(key='ax', n='④', ko='생성형 AX', en='Generative AX',
  pill_ko=['생성AI 기반 합성 데이터 증강', '영상 화질 개선 · 복원'], out_ko='산업 데이터 · 영상 자산 고도화',
  pill_en=['Synthetic data augmentation with generative AI', 'Image enhancement and restoration'], out_en='Upgraded industrial data and visual assets',
  subs=[
   dict(ko='합성데이터 + 영상 복원', en='Synthetic data and image restoration',
    pts_ko=['AX를 위한 데이터 증강 AI 개발', '데이터 생성을 통한 AX 합성데이터 생성 연구', 'Agentic AI 및 데이터 증강 기반법 연구', '생성 AI 기반 화질 개선 기법 연구'],
    pts_en=['Data augmentation AI for AX', 'Generating synthetic data for AX', 'Agentic AI and data augmentation methods', 'Image enhancement with generative AI'],
    ex=[('CutBlur, MoA (CVPR20, IJCV24)', ['데이터 증강 기반 이미지 화질 개선 연구'], ['Image enhancement through data augmentation']),
        ('텍스트 기반 라이트필드 생성 연구', ['VLM 및 비디오 디퓨전 모델 파인튜닝 기반 프레임워크 개발', 'WACV26 Best paper finalist'], ['A framework built by fine-tuning a VLM and a video diffusion model', 'WACV26 Best Paper Finalist'])],
    use_ko='비전검사 / CCTV 등 산업 AI 학습데이터 합성 및 영상 고도화', use_en='Synthesizing training data and upgrading video for industrial AI such as visual inspection and CCTV')])]
EX_EN = {'생성 AI 기반 Sim2Real': 'Generative Sim2Real', '물류 창고 설계 생성': 'Warehouse layout generation', '텍스트 기반 라이트필드 생성 연구': 'Text-to-light-field generation'}

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'prose.py'), encoding='utf-8').read())   # PROSE: the theme text as paragraphs
for t in THEMES:
    for k, v in PROSE[t['key']].items():
        if k.startswith(('pill_', 'out_')): t[k] = v

def research_page(lang):
    ko = lang == 'ko'
    md = strip_front(open(f'{SRC}/docs/{"research.md" if ko else "research.en.md"}', encoding='utf-8').read()).strip()
    intro = markdown.markdown([p.strip() for p in md.split('---') if p.strip()][0])
    tag = '생성 AI를 <em>안전하게</em>, <em>창의적으로</em>, <em>지능적으로</em> 만드는 원천 기술을 연구합니다.' if ko else 'We develop core technology that makes generative AI <em>safe</em>, <em>creative</em> and <em>intelligent</em>.'
    banner = '책임감 있고 지능적인 생성 AI 원천 기술' if ko else 'Core technology for responsible and intelligent generative AI'
    pills = ''.join(f'''<a class="pill" href="#t-{t["key"]}" style="--c:var(--{t["key"]})"><div class="fan" data-axis="{t["key"]}"></div>
<h3><span class="no">{t["n"]}</span>{esc(t["ko"] if ko else t["en"])}</h3><ul>{"".join(f"<li>{esc(x)}</li>" for x in (t["pill_ko"] if ko else t["pill_en"]))}</ul><p class="out">→ {esc(t["out_ko"] if ko else t["out_en"])}</p></a>''' for t in THEMES)
    secs = ''
    for t in THEMES:
        subs = ''.join(f'<p>{esc(x)}</p>' for x in PROSE[t['key']]['ko' if ko else 'en'])   # directions as prose; the papers are the cards below
        secs += f'''<section class="theme" id="t-{t["key"]}" style="--c:var(--{t["key"]})" aria-labelledby="h-{t["key"]}">
<div class="thead"><h2 id="h-{t["key"]}"><span class="no">{t["n"]}</span>{esc(t["ko"] if ko else t["en"])}</h2>{f'<span class="en" lang="en">{esc(t["en"])}</span>' if ko else ''}<p class="out">→ {esc(t["out_ko"] if ko else t["out_en"])}</p></div>
<div class="prose">{subs}</div>
<div class="slider" data-axis="{t["key"]}"><p class="slabel">{"대표 연구" if ko else "Selected work"}</p><div class="track" tabindex="0" aria-label="{esc(t["ko"] if ko else t["en"])} {"대표 연구" if ko else "selected work"}"></div><button type="button" class="nav prev" aria-label="{"이전" if ko else "Previous"}">‹</button><button type="button" class="nav next" aria-label="{"다음" if ko else "Next"}">›</button></div></section>'''
    body = f'''<div class="ph"><h1>Research</h1><p class="tag">{tag}</p><div class="lede">{intro}</div></div>
<section class="sec over" aria-labelledby="o-h"><h2 id="o-h" class="banner">{esc(banner)}</h2><div class="pills">{pills}</div></section>
<div class="rgrid"><aside class="rside"><nav aria-label="{"연구 테마" if ko else "Research themes"}"><ol>{"".join(f'<li><a href="#t-{t["key"]}" style="--c:var(--{t["key"]})"><span class="no">{t["n"]}</span>{esc(t["ko"] if ko else t["en"])}{f'<small>{esc(t["en"])}</small>' if ko else ''}</a></li>' for t in THEMES)}</ol></nav></aside>
<div class="rmain">{secs}</div></div>
<div class="modal" id="modal" aria-hidden="true"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="m-t" id="sheet"></div></div>'''
    css = '''.tag{margin:18px 0 0;padding-left:14px;border-left:3px solid var(--blue);font:500 17px/1.7 'IBM Plex Sans KR',Montserrat,sans-serif;color:var(--ink)}
.tag em{font-style:normal;color:var(--blue);font-weight:600}
.over .banner{margin:0;font:600 24px/1.35 'IBM Plex Sans KR',Montserrat,sans-serif;letter-spacing:-.02em}   /* a plain heading over the four pillars */
.pills{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:22px}
.pill{display:flex;flex-direction:column;padding:0 0 20px;background:color-mix(in srgb,var(--c) 7%,#fff);border-radius:2px;text-decoration:none;color:var(--ink)}
.fan{position:relative;height:210px;margin:0 0 6px}
.fan canvas{position:absolute;left:50%;top:24px;width:116px;height:155px;margin-left:-58px;border-radius:10px;box-shadow:0 8px 20px rgba(40,40,90,.18);transform:translateX(var(--x)) rotate(var(--r));transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.pill:hover .fan canvas{transform:translateX(calc(var(--x) * 1.3)) rotate(calc(var(--r) * 1.25)) translateY(-4px)}
.pill h3{margin:0;padding:0 18px;font:600 19px/1.35 'IBM Plex Sans KR',Montserrat,sans-serif;letter-spacing:-.01em}
.pill .no{margin-right:6px;color:var(--c)}
.pill ul{margin:10px 0 0;padding:0 18px 0 34px;font-size:14.5px;line-height:1.7;color:var(--muted)}
.pill .out{margin:auto 0 0;padding:12px 18px 0;font-size:14.5px;font-weight:600;color:var(--c)}
.rgrid{display:grid;grid-template-columns:210px minmax(0,1fr);gap:0 56px;margin-top:30px}
.rside{position:sticky;top:84px;align-self:start;padding-top:62px}
.rside ol{list-style:none;margin:0;padding:0}
.rside a{display:block;padding:9px 0 9px 14px;border-left:2px solid var(--line);text-decoration:none;font:600 15.5px/1.35 'IBM Plex Sans KR',Montserrat,sans-serif;color:var(--muted)}
.rside a small{display:block;font:500 13px Montserrat,sans-serif;color:var(--sub);margin-top:2px}
.rside a .no{margin-right:6px}
.rside a:hover,.rside a.on{color:var(--ink);border-left-color:var(--c)}
.rside a.on .no{color:var(--c)}
.theme{padding-top:62px;scroll-margin-top:20px}
.thead{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:baseline;gap:4px 16px;padding-bottom:10px;border-bottom:1px solid var(--line)}
.thead h2{font:600 26px/1.3 'IBM Plex Sans KR',Montserrat,sans-serif;letter-spacing:-.02em}
.thead .no{margin-right:8px;color:var(--c)}
.thead .en{font-size:15px;font-weight:500;color:var(--sub)}
.thead .out{margin:0;font-size:14.5px;font-weight:600;color:var(--c)}
.prose{max-width:800px;margin-top:22px}
.prose p{margin:0 0 16px;font-size:16.5px;line-height:1.9;color:var(--muted)}
.prose p:first-child{padding-left:14px;border-left:3px solid var(--c);font-weight:500;color:var(--ink)}
.sub h3{margin:0;font:600 16.5px/1.45 'IBM Plex Sans KR',Montserrat,sans-serif}
.pts{margin:8px 0 0;padding-left:18px;font-size:14px;line-height:1.75;color:var(--muted)}
.ex{margin-top:12px;padding:12px 16px;background:var(--soft);border-radius:2px}
.ex b{font-size:13.5px;font-weight:600}
.ex ul{margin:4px 0 0;padding-left:18px;font-size:13.5px;line-height:1.7;color:var(--muted)}
.use{margin:12px 0 0;font-size:13px;line-height:1.65;color:var(--muted)}
.use span{display:inline-block;margin-right:8px;font-weight:600;color:var(--ink)}
.slider{position:relative;margin-top:28px;padding:14px 18px 4px;background:color-mix(in srgb,var(--c) 7%,#fff);border-radius:2px}
.slabel{margin:0 0 10px;font-size:14px;font-weight:600;color:var(--ink)}
.slabel span{margin-left:8px;font-weight:600;color:var(--sub)}
.track{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:12px 8px 18px;margin:-8px -6px 0;scrollbar-width:thin}
.track button{flex:none;width:150px;padding:0;border:0;background:none;cursor:pointer;scroll-snap-align:start}
.track .cv{width:150px;height:200px;border-radius:12px;box-shadow:0 8px 20px rgba(40,40,90,.14);transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s}
.track .cv canvas{display:block;width:100%;height:100%;border-radius:inherit}
.track button:hover .cv,.track button:focus-visible .cv{transform:translateY(-5px) scale(1.04);box-shadow:0 20px 36px -12px rgba(40,40,90,.4)}
.track button:focus-visible{outline:none}.track button:focus-visible .cv{outline:2px solid var(--c);outline-offset:3px}
@media(prefers-reduced-motion:reduce){.track .cv{transition:none}.track button:hover .cv{transform:none}}
.slider .nav{position:absolute;top:122px;width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:#fff;font-size:22px;line-height:1;color:var(--muted);cursor:pointer;box-shadow:0 4px 12px rgba(11,18,32,.12)}
.slider .prev{left:-18px}.slider .next{right:-18px}
.slider .nav:hover{color:var(--ink)}
.slider .nav[hidden]{display:none}
@media(max-width:1000px){.pills{grid-template-columns:repeat(2,minmax(0,1fr))}.rgrid{grid-template-columns:1fr}.rside{display:none}.thead{grid-template-columns:1fr}}
@media(max-width:560px){.pills{grid-template-columns:1fr}.slider .nav{display:none}}'''
    page('research', lang, 'GCL Research', '연구 페이지입니다. 위에는 소개자료 첫 장처럼 책임감 있고 지능적인 생성 AI 원천 기술 아래 네 기둥(신뢰 / 보호, 지능적 생성, 창의적 생성, 생성형 AX)이 놓이고, 기둥마다 그 테마 대표 연구의 표지가 부채꼴로 겹쳐 있습니다. 아래로 테마마다 연구 방향을 설명하는 글이 이어지고, 그 아래 띠에서 대표 연구의 움직이는 표지를 좌우로 넘겨 볼 수 있습니다.' if ko else 'The research page: four pillars under one banner (trust and protection, intelligent generation, creative generation, generative AX), each with a fan of covers from its selected work, followed by a section per theme that explains its research directions in prose, with a band of selected work to scroll through.',
         body, css, f'<script>window.LANG = "{lang}";</script>\n<script src="papers.js"></script>\n<script src="covers.js"></script>\n<script src="research.js"></script>')


for lang in ('ko', 'en'):
    people_page(lang); teaching_page(lang); projects_page(lang); join_page(lang); news_page(lang); pubs_page(lang); research_page(lang)
print('built', sorted(f for f in os.listdir(OUT) if f.endswith('.html') and not f.startswith('cov')))
