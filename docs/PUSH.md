# 서버 푸시 알림 (앱 기반)

앱은 FCM 메시지를 받아 보여 주고, 탭하면 약속된 화면으로 이동하고, 기기를 서버에 등록한다.
서버(등록 API·발송)는 아직 없다. 요청 내용은 [BFF_APP_CONTENT.md](BFF_APP_CONTENT.md) 7장.

- 코드: `handol-rn/src/features/push/` (expo-notifications).
- Firebase 설정 파일 없이 빌드하면 **푸시만 꺼진 채** 앱은 정상 실행된다.
- 알림 권한은 탭 화면이 처음 뜰 때 한 번 묻는다. 거절하면 마이 > 푸시 알림이 꺼지고, 다시 켜면 다시 묻는다
  (다시 물을 수 없으면 기기 설정을 연다). Android 13+ 는 권한이 없으면 알림이 표시되지 않는다.

## 1. Firebase 프로젝트와 설정 파일

1. 팀 계정으로 Firebase 프로젝트를 만들고 Android 앱과 iOS 앱(둘 다 `app.handol.student`)을 등록한다.
2. 받은 파일을 `handol-rn/google-services.json`, `handol-rn/GoogleService-Info.plist` 에 둔다(둘 다 gitignore).
   파일이 있을 때만 `app.config.js` 가 Firebase(분석·FCM) 설정을 붙인다. 넣은 뒤 `npx expo prebuild` 를 다시 한다.
   같은 파일로 Firebase Analytics 도 켜진다(광고 ID 수집 안 함, `handol-rn/firebase.json`).
3. 배포 빌드 환경(CI·빌드 PC)에도 같은 파일을 넣어야 푸시가 켜진다.

## 2. 플랫폼 준비

- **Android**: 추가 작업 없음. 알림 채널 `sandol_default`(한돌이 알림)를 앱이 만든다.
- **iOS** (Windows 에서 빌드 검증 안 됨)
  - 발송은 Android 와 같은 **FCM** 이다(2026-11-26 결정). iOS 에서만 `@react-native-firebase/messaging` 으로
    FCM 등록 토큰을 받는다. Android 에는 이 모듈을 링크하지 않는다(`handol-rn/react-native.config.js`).
  - Apple Developer → Keys 에서 APNs 키(.p8)를 만들어 Firebase 콘솔 → 클라우드 메시징에 업로드. 없으면 알림이 오지 않는다.
  - Push Notifications 권한(entitlement)이 prebuild 결과에 들어갔는지 확인.

## 3. payload 형식

알림 내용은 `notification`(title/body), 이동 정보는 `data` 에 넣는다. `data` 값은 모두 문자열이다.
약속에 맞지 않는 `data` 는 무시한다(임의 딥링크 차단).

| 형태 | 키 | 이동 |
|---|---|---|
| 공지 상세 | `type`=`notice`, `id`, `url`, `title`, `author`(선택), `created_at`(선택) | 공지 상세(WebView). `url` 은 `https` + `tukorea.ac.kr` 또는 하위 도메인만 |
| 탭 | `route` = `/home` `/meal` `/bus` `/notice` `/map` 중 하나 | 해당 탭 |

```json
{
  "message": {
    "token": "<기기 토큰>",
    "notification": { "title": "새 공지", "body": "2026학년도 수강신청 안내" },
    "data": {
      "type": "notice",
      "id": "1234",
      "url": "https://www.tukorea.ac.kr/...",
      "title": "2026학년도 수강신청 안내",
      "author": "학사팀",
      "created_at": "2026-10-21"
    }
  }
}
```

종료 상태에서 알림으로 열면 스플래시 선로딩 뒤 그 화면으로 간다. 로그인 화면으로 가야 하는 경우(비로그인·둘러보기 만료)는 이동을 버린다.

## 4. 서버가 할 일

앱은 `PUT /app/v1/push/devices` 로 기기를 등록한다. 등록 API 와 발송 규칙은 [BFF_APP_CONTENT.md](BFF_APP_CONTENT.md) 7장.

## 5. 개인정보·스토어

푸시를 켜는 배포 전에 처리방침과 Data safety 에 기기 푸시 토큰이 반영됐는지 확인한다([PLAY_RELEASE.md](PLAY_RELEASE.md) 4·5장).
