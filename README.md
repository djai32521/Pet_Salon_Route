# 🛁 댕댕이 미용차 (Pet Salon Route)

지도 위에 손가락으로 길을 그리면 이동식 미용차가 그 길로 달려 강아지와 고양이 손님을 씻겨 주는 경로 퍼즐 게임입니다. API 키 없이 끝까지 플레이할 수 있습니다.

**바로 플레이:** https://djai32521.github.io/Pet_Salon_Route/
**데모 모드(AI 배차원과 손님 사연을 사전 준비된 예시로 체험):** https://djai32521.github.io/Pet_Salon_Route/?demo

![댕댕이 미용차 게임 화면](docs/game_ko.png)

> 동네, 지명, 손님은 모두 지어낸 것입니다. 지도와 동물은 외부 이미지 없이 코드로 그립니다.

## 주요 기능

| 기능 | 설명 |
|---|---|
| ✏️ 길 그리기 | 미용차에서 길을 따라 끌면 선이 교차로에 달라붙습니다. 지나가는 순서가 곧 방문 순서이고, 도착 예상 시각이 바로 바뀝니다 |
| 🚐 주행과 목욕 | 출발하면 차가 그린 길 그대로 달립니다. 손님은 욕조에서 거품 목욕을 하고 리본을 달고 나옵니다 |
| 🚧 돌발 상황 | 공사, 늦잠, 비. 차가 멈추면 남은 길을 다시 그립니다. 남은 손님을 모두 만날 수 있는 사건만 냅니다 |
| 📅 영업일 열흘 | 예약 시간, 일방통행, 물탱크, 겁 많은 고양이, 차 두 대처럼 날마다 규칙이 하나씩 늘어납니다. 별 세 개와 결말 |
| 🗺️ 길 비교 | 하루가 끝나면 내 길과 탐색으로 찾은 가장 빠른 길을 같은 지도에서 비교합니다 |
| ♾️ 무한 영업 | 날마다 새 동네를 만들고, 풀 수 있는지 확인한 뒤 내놓습니다. 늦은 손님마다 하트가 줄어듭니다 |
| 🐾 손님 수첩과 구름이 | 손님 열다섯 마리를 모으고, 발자국을 지나며 떠돌이 구름이에게 간식을 남깁니다 |
| 🤖 AI 배차원 | 키가 있으면 Gemini가 같은 예약표로 방문 순서를 짜서 대결합니다. 새 손님의 이름과 사연도 지어 줍니다 |

## 플레이 방법

1. **첫 출근하기**를 누르고, 미용차를 누른 채 길을 따라 손님까지 끕니다.
2. 손님을 모두 지나면 **출발!** 을 누릅니다.
3. 차가 멈추고 노란 안내가 나오면 남은 길을 다시 그립니다.

| 조작 | 마우스 · 터치 | 키보드 |
|---|---|---|
| 길 그리기 | 미용차나 선 끝에서 끌기 | 방향키 |
| 한 번에 잇기 | 손님 얼굴이나 먼 교차로 누르기 | |
| 고치기 | 그린 선의 중간을 누르면 거기까지 남음, 끌던 길을 되짚으면 지워짐 | Backspace |
| 왔던 길로 되돌아가기 | 손을 뗐다가 선 끝에서 다시 끌기 | 방향키 |
| 차 바꾸기 | 1호차, 2호차 버튼 또는 그 차 누르기 | 지도에서 Tab |
| 출발 / 다시 | 버튼 | Enter / R |

휴대폰에서는 손가락 위쪽에 확대 창이 떠서 길이 가려지지 않습니다. 세로 화면에서는 동네가 세로로 돌아갑니다.

별 세 개: 모두 만남 / 모두 제시간 / 목표 시각 안에 마감.

## 가장 빠른 길은 어떻게 찾나

- 길 한 칸은 5분입니다. 상태를 (자리, 들른 손님, 남은 물, 직전이 큰 개인지)로 두고 이른 시각부터 넓혀 갑니다.
- 일찍 도착하면 문 앞에서 기다리므로, 늦게 도착해서 이로운 경우가 없습니다. 그래서 상태마다 가장 이른 시각만 남겨도 답이 바뀌지 않습니다.
- **차 한 대**인 날은 이 방법으로 모든 경우를 살피므로 '가장 빠른 길'이라고 부릅니다.
- **차 두 대**인 날은 손님을 나누는 경우를 모두 비교하지만 두 차가 서로 도와주는 길까지는 보지 않아 '참고 경로'라고 부릅니다.
- 시간, 물 사용량, 교통 규칙은 놀이에 맞게 단순화했습니다. 실제 배차나 반려동물 미용 안내가 아닙니다.

## Gemini API 키 (선택)

[Google AI Studio](https://aistudio.google.com/apikey)에서 키를 만들어 앱의 **API 키** 창에 붙여 넣습니다. 키는 이 브라우저의 localStorage에만 저장되고 Google Gemini API로만 전송됩니다. 기본 모델은 `gemini-4-neon`이며 창에서 바꿀 수 있습니다.

## 로컬 실행

```bash
git clone https://github.com/djai32521/Pet_Salon_Route.git
cd Pet_Salon_Route
npx serve .        # 또는 python -m http.server 8080
```

## 파일 구조

```
index.html   화면 구조와 메타 정보
logic.js     동네 만들기, 길 시뮬레이션, 가장 빠른 길 탐색, 돌발 상황, 영업일 10일
art.js       지도, 미용차, 동물 얼굴, 욕조, 거품 그리기
app.js       화면 흐름, 길 그리기 입력, 주행, 정산, AI 배차원
core.js      공통: 언어, Gemini REST 호출, 키 대화상자, WebAudio 효과음
i18n.js      한국어/영어 문구
styles.css   화면 모양(데스크톱, 세로·가로 휴대폰)
```

## 라이선스

MIT. 외부 라이브러리는 없고, 제목 글꼴 Jua(SIL OFL)만 Google Fonts에서 불러옵니다.

---

**Pet Salon Route** is a route-drawing puzzle. Trace a road on the map and the salon van drives exactly that path, washing each pet in the order you pass them. Ten work days add appointments, one-way roads, water tanks, shy cats, rain, roadworks and a second van, followed by an endless mode with solver-checked towns. Works without an API key; with one, Gemini plans a rival route and invents new guests. Korean and English. Everything is invented and drawn by code.
