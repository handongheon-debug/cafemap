# HANDOFF

> 갱신: 2026-12-03

## 현재 상태

- 로컬 Git 저장소, 기본 브랜치 `main`에 지금까지 작업 커밋됨 (원격 저장소 없음).
- `.env.local`은 `.gitignore`로 제외됨.
- Supabase 마이그레이션 준비 완료 (`supabase/migrations/`), 아직 적용 전 — Supabase 프로젝트 생성 대기.

## 오프라인 할 일 체크리스트

- [ ] **GitHub 저장소 만들고 한 번에 올리기**
  - 제안 이름: `laptop-cafe-map` (비공개, 기본 브랜치 `main`)
  - 막힌 이유: 이 컴퓨터에 GitHub CLI(`gh`)가 없어서 저장소를 만들 수 없음. Git 로그인(`handongheon-debug`)은 되어 있음.
  - 원격 `origin`은 이미 `https://github.com/handongheon-debug/laptop-cafe-map.git`으로 등록해 둠 → 웹에서 저장소만 만들고 `git push -u origin main` 하면 끝.
  - 방법 A (CLI)
    1. GitHub CLI 설치: `winget install --id GitHub.cli` → 터미널 재시작
    2. `gh auth login` → GitHub.com → HTTPS → 브라우저로 로그인
    3. 이 폴더에서: `gh repo create laptop-cafe-map --private --source . --remote origin --push`
  - 방법 B (웹)
    1. https://github.com/new 에서 이름 `laptop-cafe-map`, **Private**, README/.gitignore/라이선스 **추가하지 않음** → Create
    2. 이 폴더에서: `git remote add origin https://github.com/<내아이디>/laptop-cafe-map.git`
    3. `git push -u origin main` (처음이면 브라우저 로그인 창이 뜸)
  - 올리기 전 확인: `git ls-files | Select-String env` 결과가 비어 있어야 함.
- [ ] Supabase 프로젝트 생성 후 마이그레이션 적용 (`docs/db-schema.md` 참고)
