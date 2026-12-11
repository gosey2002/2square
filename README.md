# 투스퀘어 (2Square) — 1차 웹사이트

50·60·70 액티브 라이프 정보 플랫폼의 1차(MVP) 정적 사이트입니다.
빌드 도구 없이 HTML + CSS + JS만으로 동작하며, GitHub Pages에서 바로 서비스됩니다.

## 구성

| 파일 | 내용 |
| --- | --- |
| `index.html` | 홈. 브랜드 소개, 4대 구성, 추천 구장, 이달의 혜택 |
| `parkgolf.html` | 전국 파크골프장 25곳. 검색·권역·규모·이용료·예약 방식 필터 |
| `benefits.html` | 지역별 문화·관광 혜택 19건. 권역·유형 필터 |
| `living.html` | 생활·건강관. OiO 품목 큐레이션 + 코웨이 정수기·비렉스 상담 폼 |
| `telecom.html` | 통신 3사(SKT·KT·LG U+) 안심 라운지 + 상담 폼 |
| `guide.html` | 파크골프 입문 가이드 |
| `assets/data.js` | 구장·혜택 데이터 (여기만 고치면 목록이 바뀝니다) |
| `assets/style.css` | 디자인 토큰과 전체 레이아웃 |
| `assets/app.js` | 필터·검색·폼 전송 동작, 서비스워커 등록·홈 화면 설치 안내 |
| `manifest.webmanifest` | PWA 매니페스트(앱 이름·아이콘·standalone 실행) |
| `sw.js` | 서비스워커(네트워크 우선 + 오프라인 캐시 대체) |
| `assets/icons/` | 앱 아이콘 192·512·maskable·apple-touch |

## 데이터 고치는 법

`assets/data.js`의 `SQ_COURSES`, `SQ_BENEFITS` 배열에 항목을 추가하거나 수정합니다.
확인하지 못한 값은 `"지자체 확인"`으로 두고, 금액을 추정해 넣지 않습니다.

## 상담 폼

`assets/app.js` 상단의 두 값을 바꾸면 수신처가 바뀝니다.

```js
var SUBMIT_EMAIL = "realoio@naver.com";
```

FormSubmit(`https://formsubmit.co/ajax/<이메일>`)으로 전송하며, 첫 전송 후 수신 메일함에서
활성화 링크를 한 번 눌러야 알림이 도착합니다.

## 앱 설치(PWA)

6개 페이지 `<head>`에 매니페스트·테마컬러·apple-touch-icon이 들어 있고, `assets/app.js`가
서비스워커(`/sw.js`)를 등록하고 "📱 홈 화면에 앱 설치" 안내를 띄웁니다.
Android/Chrome은 `beforeinstallprompt` 원터치 설치, iOS는 공유 버튼 → 홈 화면에 추가 안내로
안내 문구가 달라집니다. 이미 앱(standalone)으로 열려 있으면 안내는 숨겨집니다.
`assets/style.css`·`assets/app.js`를 고치면 쿼리 버전(`?v=`)과 `sw.js`의 `CACHE` 이름을 함께 올립니다.

## 배포

`main` 브랜치 루트를 GitHub Pages로 게시합니다. 사이트 주소: <https://gosey2002.github.io/2square/>

## 확인 기준

- 구장 요금·예약 방식: 2026년 12월 공개된 운영기관·지자체 안내 대조
- 혜택: 궁능유적본부·국립중앙박물관·국립공원공단·코레일·문화누리카드·지자체 공식 안내 대조
- 확인하지 못한 항목은 비우고 "지자체 확인"으로 표시
