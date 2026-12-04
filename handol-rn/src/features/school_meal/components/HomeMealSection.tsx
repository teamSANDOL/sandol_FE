import { StyleSheet, View } from 'react-native';
import { HText, InlineErrorRow, LoadingIndicator, spacing } from '@/design-system';
import { useMeals, useRestaurants } from '../hooks';
import { buildRestaurantMenus, todayIso } from '../model';
import { HomeMealPager } from './HomeMealPager';

/**
 * 홈 학식 섹션 본문 (Flutter home_screen _buildMealSection + HomeMealSection).
 * 데이터 로딩 · 오류 · 빈 상태까지 스스로 처리한다. 계약: props 를 바꾸지 말 것
 */
export function HomeMealSection({ onPress }: { onPress?: () => void }) {
  const restaurants = useRestaurants();
  const meals = useMeals(todayIso());

  if (restaurants.isPending || meals.isPending) {
    return (
      <View style={styles.loading}>
        <LoadingIndicator />
      </View>
    );
  }
  if (restaurants.isError || meals.isError) {
    // 실패한 쪽만 다시 부른다 (재시도는 화면이 쥔 쿼리의 refetch 로 통일)
    const retry = () => {
      if (restaurants.isError) void restaurants.refetch();
      if (meals.isError) void meals.refetch();
    };
    return <InlineErrorRow message="학식 정보를 불러올 수 없습니다." onRetry={retry} />;
  }
  if (restaurants.data.length === 0) {
    return (
      <HText variant="caption" tone="muted" keepAll style={styles.empty}>
        등록된 식당이 없습니다
      </HText>
    );
  }
  return <HomeMealPager menus={buildRestaurantMenus(restaurants.data, meals.data)} onPress={onPress} />;
}

const styles = StyleSheet.create({
  loading: { height: 120, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingVertical: spacing.lg },
});
