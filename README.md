# Seedling — 오늘의 습관 체크

하루 세 칸만 채우는 습관 트래커. 노션 템플릿 47개를 버리고 만든 버전입니다.

- 정적 프런트: `index.html` + `assets/` (GitHub Pages로 배포)
- 샘플 API: `server/index.js` (Express, 실제 배포에는 쓰지 않음)
- 테스트: `npm test` (node:test)

## 데모 사이트

https://vibepatchdemotest.github.io/

## 실행

```bash
cp .env.example .env   # 값 채우기
npm install
npm test
npm start              # http://localhost:3001
```

## 이 저장소는 보안 점검 데모용입니다

바이브패치(VibePatch) 점검·패치 흐름을 보여 주기 위해 **고의로 남겨 둔 취약한 코드**가
`main` 이력 초반에 있습니다. `fix/security-patch-demo` 브랜치의 PR이 그 항목을 수정합니다.
저장소에 등장하는 키·DB 주소는 전부 **가짜 값**이며 어떤 서비스에도 연결되지 않습니다.

## 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 랜딩 + 체크 UI |
| `assets/app.js` | 체크·공유 로직 |
| `server/index.js` | 샘플 API — 로그인, 습관 조회, 초대 |
| `src/lib.js` | 공용 로직 (테스트 대상) |
| `test/app.test.js` | 단위 테스트 |
| `SECURITY.md` | 비밀값·배포 전 체크리스트 |
| `.env.example` | 서버 환경변수 목록 |
