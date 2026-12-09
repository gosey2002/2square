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
| `assets/app.js` | 필터·검색·폼 전송 동작 |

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

## 배포

`main` 브랜치 루트를 GitHub Pages로 게시합니다. 사이트 주소: <https://gosey2002.github.io/2square/>

## 확인 기준

- 구장 요금·예약 방식: 2026년 12월 공개된 운영기관·지자체 안내 대조
- 혜택: 궁능유적본부·국립중앙박물관·국립공원공단·코레일·문화누리카드·지자체 공식 안내 대조
- 확인하지 못한 항목은 비우고 "지자체 확인"으로 표시
