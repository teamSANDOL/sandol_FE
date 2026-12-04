import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTopBar, ErrorRetryView, GradientScrollView, HandolCard, HText, LoadingIndicator, colors, metrics, spacing } from '@/design-system';
import { openExternalLink } from '@/core/utils/externalLink';
import { usePolicy } from '../policyApi';
import { POLICY_DOCS, toPolicyDocId } from '../policyDocs';
import { DocBlocks } from '../components/DocBlocks';

/** 서비스 이용약관 · 개인정보처리방침 · 국외 이전 안내를 앱 안에서 보여 준다. */
export default function PolicyScreen() {
  const { doc: rawDoc } = useLocalSearchParams<{ doc?: string | string[] }>();
  const doc = toPolicyDocId(rawDoc);
  const { label, url } = POLICY_DOCS[doc];
  const policy = usePolicy(doc);
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppTopBar
        title={label}
        titleNode={<HText variant="title">{label}</HText>}
        backFallback="/user"
        showUser={false}
      />
      {policy.data ? (
        <GradientScrollView
          contentContainerStyle={{
            paddingHorizontal: metrics.pageGutter,
            paddingTop: spacing.md,
            paddingBottom: spacing.xl + insets.bottom,
          }}
        >
          {policy.data.intro ? (
            <HText variant="body" tone="muted" keepAll style={{ marginBottom: spacing.md }}>
              {policy.data.intro}
            </HText>
          ) : null}
          <HandolCard
            contentStyle={{
              paddingHorizontal: metrics.cardInset,
              paddingTop: spacing.sm,
              paddingBottom: spacing.lg,
            }}
          >
            <DocBlocks blocks={policy.data.blocks} />
          </HandolCard>
        </GradientScrollView>
      ) : policy.isError ? (
        <ErrorRetryView
          title="문서를 불러오지 못했어요"
          onRetry={() => void policy.refetch()}
          secondary={{ label: '웹에서 보기', onPress: () => void openExternalLink(url), accessibilityRole: 'link' }}
        />
      ) : (
        <View style={styles.center}>
          <LoadingIndicator />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
