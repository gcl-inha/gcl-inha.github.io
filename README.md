# gcl-inha.github.io

인하대학교 생성컴퓨팅 연구실(Generative Computing Lab) 홈페이지다. https://gcl-inha.github.io

## 구조

- `site/`: 배포되는 정적 사이트 전체.
  - `index.html`, `index.en.html`: 홈. 손으로 쓴 파일이다.
  - `papers.js`: 홈 벽과 Research에 나오는 연구 카드 목록(이름, 학회, 테마, 한 줄 설명).
  - `covers.js`: 연구 카드 그림과 움직임. 모든 카드가 같은 규칙("the card grammar" 주석)을 따른다.
  - `research.js`, `site.css`: Research 페이지의 동작과 안쪽 페이지 공통 스타일.
  - `people.html`, `research.html` 등 안쪽 페이지와 그 `.en.html`: `bin/build2.py`가 `content/`에서 만든다.
  - `join-us/`, `people/`, `en/…` 같은 폴더: 예전 MkDocs 주소를 새 페이지로 넘겨 준다.
- `content/data/*.yml`: 뉴스, 구성원, 논문, 과제, 강의의 원본.
- `content/docs/research*.md`, `content/docs/join-us*.md`: Research 소개 글과 Join Us 본문의 원본.
- `content/docs/assets/papers/`: Publications의 논문 대표 그림.
- `bin/build2.py`: 안쪽 페이지 생성 스크립트. `bin/prose.py`에 Research 테마 설명 글이 있다.
- `bin/prep10.py`: 논문 그림을 잘라 카드용 그림을 만들던 스크립트. 원본 그림 폴더가 저장소에 없어서 지금은 기록용이다.

## 내용 고치기

뉴스, 구성원, 논문 같은 내용은 `content/`의 yml이나 md를 고쳐 main에 푸시하면 된다. GitHub Actions(`.github/workflows/pages.yml`)가 안쪽 페이지를 다시 만들어 배포한다. 홈의 뉴스와 연구 카드는 각각 `site/index.html`(뉴스 목록)과 `site/papers.js`에 있어서 직접 고친다.

## 로컬에서 보기

```sh
uv run --no-project --python 3.12 --with pyyaml --with markdown --with pillow python bin/build2.py content site
cd site && python3 -m http.server 8000
```

브라우저에서 http://127.0.0.1:8000/ 을 연다. 카드 그림이 이미지를 읽어야 해서 파일을 직접 열면(file://) 일부가 그려지지 않는다.

## 이전 사이트

MkDocs로 만든 이전 사이트의 원본은 `legacy` 브랜치에 있다.
