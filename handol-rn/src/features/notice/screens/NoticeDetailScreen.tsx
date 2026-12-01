import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { WebView } from 'react-native-webview';
import { openExternalLink } from '@/core/utils/externalLink';
import { AppTopBar, BarIconButton, HText, LoadingIndicator, colors, metrics } from '@/design-system';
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
  const bookmarks = useBookmarks();
  const notice = cachedNotice(id) ?? bookmarks.find((n) => keyOf(n) === id);
  // 목록이 밑에 있으면 목록까지 닫고, 알림으로 바로 열려 상세뿐이면 상세를 목록으로 바꾼다
  const goBack = () => router.dismissTo('/notice');

  return (
    <View style={styles.screen}>
      <AppTopBar
        title="공지사항"
        onBack={goBack}
        showUser={false}
        horizontalPadding={metrics.pageGutter - 10}
        trailing={
          <BarIconButton label="새로고침" onPress={() => web.current?.reload()}>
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
            originWhitelist={['https://*', 'http://*']}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={() => setIsLoading(false)}
            onShouldStartLoadWithRequest={(req: { url: string }) => {
              if (isWebUrl(req.url)) return true;
              void openExternalLink(req.url);
              return false;
            }}
          />
          {isLoading && (
            <View style={styles.loading} pointerEvents="none">
              <LoadingIndicator />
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
});
