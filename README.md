# Amobe English

**아이가 모국어를 배우듯이 자연스럽게 영어를 학습하는 웹 애플리케이션**

## 🎯 프로젝트 개요

Amobe English는 사용자가 자신의 Google Gemini API Key를 사용하여 영어를 학습할 수 있는 웹 애플리케이션입니다.

**핵심 철학**: 자연스러운 학습 순서
**듣기 (Listening) → 읽기 (Reading) → 쓰기 (Writing) → 말하기 (Speaking)**

## ✨ 주요 기능

### 📚 4가지 학습 모듈

1. **듣기 (Listening)** 👂
   - AI가 생성한 콘텐츠를 음성으로 듣기
   - 받아쓰기 연습
   - 정확도 피드백

2. **읽기 (Reading)** 📖
   - 레벨별 읽기 자료
   - 주요 어휘 설명
   - 독해 질문 및 채점

3. **쓰기 (Writing)** ✍️
   - 다양한 주제로 글쓰기
   - AI 첨삭 및 피드백
   - 문법/표현/철자 교정

4. **말하기 (Speaking)** 🗣️
   - AI와 실시간 대화
   - 상황별 롤플레이
   - 발음 및 유창성 피드백

### 📝 추가 기능

- **단어장**: 학습한 단어 저장 및 복습
- **진도 추적**: 학습 통계 및 진행 상황 확인
- **로컬 저장**: 모든 데이터는 브라우저에 안전하게 저장

## 🚀 시작하기

### 1. 설치

```bash
npm install
```

### 2. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

### 3. 빌드

```bash
npm run build
```

### 4. 프리뷰

```bash
npm run preview
```

## 🔑 API Key 발급

1. [Google AI Studio](https://aistudio.google.com/app/apikey)에 접속
2. "Create API Key" 클릭
3. 발급받은 API Key를 복사
4. 앱 실행 시 API Key 입력

## 🛠 기술 스택

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **AI**: Google Gemini API
- **Storage**: Local Storage
- **Audio**: Web Speech API
- **Routing**: React Router DOM
- **Icons**: Lucide React

## 📂 프로젝트 구조

```
amobe-english/
├── src/
│   ├── components/
│   │   ├── layout/         # 레이아웃 컴포넌트
│   │   ├── auth/           # API Key 설정
│   │   ├── learning/       # 학습 모듈
│   │   ├── vocabulary/     # 단어장
│   │   ├── progress/       # 진도 추적
│   │   └── common/         # 공통 컴포넌트
│   ├── services/           # API 서비스
│   ├── types/              # TypeScript 타입
│   └── App.tsx
├── public/
└── package.json
```

## 🎨 화면 구성

### 메인 대시보드
- 4개 학습 모듈 빠른 접근
- 오늘의 학습 팁
- 레벨 표시

### 각 학습 모듈
- 레벨별 콘텐츠 자동 생성
- 인터랙티브 학습 UI
- 실시간 피드백

### 단어장 & 진도
- 저장된 단어 관리
- 학습 통계 시각화
- 연속 학습 일수 추적

## 🔒 개인정보 보호

- API Key는 로컬에만 저장됩니다
- 모든 학습 데이터는 브라우저 Local Storage에 저장됩니다
- 외부 서버로 데이터가 전송되지 않습니다

## 📝 사용 팁

1. **처음 시작**: 듣기부터 시작하여 자연스럽게 단계를 밟으세요
2. **꾸준한 학습**: 매일 조금씩 학습하는 것이 효과적입니다
3. **복습**: 단어장을 활용하여 학습한 어휘를 복습하세요
4. **피드백 활용**: AI의 첨삭과 피드백을 꼼꼼히 확인하세요

## 🐛 알려진 이슈

- 음성 인식 기능은 현재 텍스트 입력으로 대체되어 있습니다
- TTS는 브라우저 내장 Web Speech API를 사용합니다
- 일부 브라우저에서 음성 기능이 제한될 수 있습니다

## 📄 라이선스

MIT License

## 👥 기여

이슈와 풀 리퀘스트는 언제나 환영합니다!

## 🙏 감사의 말

- Google Gemini API를 제공해주신 Google에 감사드립니다
- React, Vite, TailwindCSS 등 오픈소스 커뮤니티에 감사드립니다

---

**Happy Learning! 🎉**
