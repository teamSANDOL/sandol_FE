import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { WebView } from 'react-native-webview';
import { useHardwareBack } from '@/core/hooks/useHardwareBack';
import { openExternalLink } from '@/core/utils/externalLink';
import { AppTopBar, BarIconButton, ErrorRetryView, HText, LoadingIndicator, colors } from '@/design-system';
import { cachedNotice } from '../api';
import { RefreshIcon } from '../components/NoticeIcons';
import { keyOf } from '../model';
import { HIDE_SCHOOL_CHROME } from '../schoolPage';
import { useBookmarks } from '../storage';

const isWebUrl = (url: string): boolean => /^https?:\/\//i.test(url);

/** 공지 상세: 공지 원문 페이지를 WebView 로 연다. 상단에 뒤로가기 · 새로고침(제목은 원문에 있다). */
export default function NoticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const web = useRef<ComponentRef<typeof WebView>>(null);
  const [isLoading, setIsLoading] = useState(true);
  /** 오프라인 등으로 원문을 못 열었을 때. WebView 기본 오류 페이지 대신 앱의 '다시 시도' 화면을 덮는다 */
  const [hasError, setHasError] = useState(false);
  /** 원문 안에서 다른 페이지로 옮겨 갔으면 안드로이드 뒤로가기는 그 기록부터 되돌린다 */
  const canGoBack = useRef(false);
  const bookmarks = useBookmarks();
  const notice = cachedNotice(id) ?? bookmarks.find((n) => keyOf(n) === id);
  // 목록이 밑에 있으면 목록까지 닫고, 알림으로 바로 열려 상세뿐이면 상세를 목록으로 바꾼다
  const goBack = () => router.dismissTo('/notice');
  const reload = () => {
    setHasError(false);
    web.current?.reload();
  };

  useHardwareBack(() => {
    if (!canGoBack.current) return false;
    web.current?.goBack();
    return true;
  });

  return (
    <View style={styles.screen}>
      <AppTopBar
        title="공지사항"
        onBack={goBack}
        showUser={false}
        trailing={
          <BarIconButton label="새로고침" onPress={reload}>
            <RefreshIcon size={24} color={colors.text} />
          </BarIconButton>
        }
      />
      {notice && isWebUrl(notice.url) ? (
        <View style={styles.flex}>
          <WebView
            ref={web}
            source={{ uri: notice.url }}
            javaScriptEnabled
            injectedJavaScript={HIDE_SCHOOL_CHROME}
            // tel: · mailto: 도 아래에서 받는다. 라이브러리에 맡기면 iOS 는 canOpenURL 에서 막힌다
            originWhitelist={['https://*', 'http://*', 'tel:*', 'mailto:*']}
            onLoadStart={() => {
              setIsLoading(true);
              // 뒤로가기 등으로 다른 페이지를 불러오기 시작하면 이전 오류 덮개를 걷는다
              setHasError(false);
            }}
            onLoadEnd={() => setIsLoading(false)}
            onError={() => setHasError(true)}
            onNavigationStateChange={(s) => {
              canGoBack.current = s.canGoBack;
            }}
            onShouldStartLoadWithRequest={(req: { url: string; isTopFrame?: boolean }) => {
              if (isWebUrl(req.url)) return true;
              // iOS 는 원문 속 iframe 의 about:blank 로드도 여기로 보낸다(isTopFrame false). 최상위로 오면 공지가
              // 흰 화면이 되므로 막는다. 밖에서 열 주소가 아니라 알림도 띄우지 않는다. Android 는 최상위인지 구분해 주지 않는다
              if (req.url.startsWith('about:')) return req.url === 'about:blank' && req.isTopFrame === false;
              void openExternalLink(req.url);
              return false;
            }}
          />
          {isLoading && (
            <View style={styles.loading} pointerEvents="none">
              <LoadingIndicator />
            </View>
          )}
          {hasError && (
            <View style={styles.error}>
              <ErrorRetryView title="공지를 불러올 수 없습니다." onRetry={reload} />
            </View>
          )}
        </View>
      ) : (
        <HText variant="caption" tone="muted" style={styles.missing}>
          공지를 불러올 수 없습니다.
        </HText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  loading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  missing: { textAlign: 'center', paddingVertical: 60 },
  error: { ...StyleSheet.absoluteFill, backgroundColor: colors.background },
});
