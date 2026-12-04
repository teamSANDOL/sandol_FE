# 한돌이

한국공학대학교 학생을 위한 캠퍼스 생활 정보 앱. Expo(React Native) 프로젝트는 [`handol-rn/`](handol-rn/)에 있다.

```bash
cp .env.example .env   # 네이버 지도 키 등
cd handol-rn
npm install
npx expo run:android
npm test
npx tsc --noEmit
```

- 구조·디자인 규칙: [handol-rn/MIGRATION_GUIDE.md](handol-rn/MIGRATION_GUIDE.md)
- 배포·푸시·OTA 문서: [docs/](docs/)
- 옛 Flutter 앱은 저장소에서 제거했다. 필요하면 git 기록에서 본다. 코드 주석과 문서에 남은 `*.dart` 경로는 그 기록을 가리킨다.
