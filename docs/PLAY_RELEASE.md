# Google Play 출시 체크리스트

대상은 RN 앱(`handol-rn/`)이다. Android 패키지명·iOS 번들 ID 는 `app.handol.student`.

## 1. 서명

- 키는 저장소에 없다. 루트의 `android/key.properties` 와 키스토어(`android/upload-keystore.jks`, alias `upload`)를 빌드 PC 에 둔다(둘 다 gitignore).
- `handol-rn/plugins/withSharedSigning.js` 가 prebuild 때 이 키로 debug·release 를 서명하도록 넣는다.
  **`key.properties` 가 없으면 빌드는 실패하지 않고 Expo 기본 debug 키로 서명된다.** 업로드 전에 서명자를 꼭 확인한다.
- 업로드 키 SHA-256: `A3:80:EA:E4:13:CE:D3:2D:9B:A6:93:09:AE:8E:46:EB:A2:22:11:2A:5F:B0:B3:24:C9:29:78:E5:E4:81:E6:50`

## 2. 빌드

```bash
cd handol-rn
npx expo prebuild -p android
cd android && ./gradlew bundleRelease
keytool -printcert -jarfile app/build/outputs/bundle/release/app-release.aab   # 위 SHA-256 과 같은지 확인
```

버전은 [VERSIONING.md](VERSIONING.md), 푸시·Firebase 설정 파일은 [PUSH.md](PUSH.md) 를 본다.

## 3. 정책 주소

앱이 여는 주소는 `handol-rn/src/core/env.ts` 에 있다. 본문은 사이트에서 관리한다.

| 용도 | URL |
|---|---|
| 개인정보처리방침 | https://handol.app/policies/privacy/ |
| 서비스 이용약관 | https://handol.app/policies/terms/ |
| 개인정보 국외 이전 안내 | https://handol.app/policies/overseas-transfer/ |
| 계정 삭제 요청 | 아직 없음. 초안은 [account-deletion.html](account-deletion.html) |

앱 안 진입점: 마이페이지 → 약관 및 정책 / 개인정보처리방침 / 개인정보 국외 이전 안내.
앱 안 계정 삭제: 마이페이지 → 회원탈퇴.

## 4. Data safety 답변

| 질문 | 답 |
|---|---|
| 데이터 수집/공유 | 수집함, 공유 안 함 (Firebase 는 처리 위탁) |
| 전송 중 암호화 | 예 (HTTPS) |
| 삭제 요청 방법 | 예 (앱 안 + 웹) |
| 위치 | 앱 서버로 보내지 않고 기기 안에서 거리 계산에만 쓴다. 네이버 지도 SDK 의 수집 항목은 SDK 안내를 확인해 답한다 |
| 이름 · 이메일 주소 · 사용자 ID | 수집, 계정 관리, 로그인 시 필수 |
| 기기 또는 기타 ID (푸시 토큰, Firebase 앱 인스턴스 ID) | 수집, 알림·분석. 둘 다 필수(푸시 토큰은 알림 권한과 관계없이 등록) |
| 앱 활동 → 앱 상호작용 (화면 조회) | 수집, 분석, 필수 |
| 광고 ID · 광고 목적 사용 | 수집 안 함 (AD_ID 권한 차단, `firebase.json`) |
| 진단 (충돌 로그) | 수집 안 함 |

## 5. 남은 일

**정책·스토어**
- [ ] Firebase 콘솔(Google Analytics) 데이터 보관 기간을 14개월로 설정(처리방침 문구와 맞춘다).
- [ ] 처리방침에 선택 항목(생년월일·성별)과 닉네임 필수·선택 여부를 가입 화면과 맞춰 반영.
- [ ] 계정 삭제 웹 페이지 게시(탈퇴 기능과 함께) 후 Play Console 에 입력.
- [ ] Play Console → 앱 콘텐츠: 개인정보처리방침 URL, 데이터 보안, 계정 삭제.
- [ ] 회원가입(Keycloak) 폼이 처리방침의 수집 항목, 약관의 만 14세 이상 확인과 맞는지 확인.
- [ ] 탈퇴 화면의 "30일 재가입 제한" 문구가 서버 동작과 맞는지 확인(약관·처리방침에는 근거 없음).
- [ ] 개인 개발자 계정이면 비공개 테스트 12명 × 14일.

**설정·운영**
- [ ] 키스토어와 `key.properties` 를 팀 비밀 저장소에 백업. 첫 업로드 때 Play App Signing 등록.
- [ ] NCP 콘솔 Maps 에 `app.handol.student`(Android·iOS) 등록.
- [ ] 릴리스 빌드를 실기기에 설치해 지도 타일, 카카오·아이디 로그인 확인.
- [ ] 공공데이터포털 GBIS 인증키 재발급. 옛 키가 공개 git 기록(커밋 `a37b9d8`)에 있다. 새 키는 앱에 넣지 않는다.
- [ ] 크래시 리포팅 연결(Crashlytics 또는 Sentry).
- [ ] 백엔드: `GET /notice-notification/notice` 응답에서 `html`·`content` 제외(항목당 100~280KB).
- [ ] 매년 월력요항 발표 후 `handol-rn/src/features/bus/holidays.ts` 에 다음 해 공휴일 추가(테스트가 180일 전에 알린다).
