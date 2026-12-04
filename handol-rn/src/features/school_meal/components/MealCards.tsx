import { StyleSheet, View } from 'react-native';
import { HText, HandolIconLabel, Icon, LoadingIndicator, ErrorRetryView, type IconName } from '@/design-system';
import { buildRestaurantMenus, cardsFor, MEAL_LABEL, type MealType, type Restaurant } from '../model';
import { useMeals } from '../hooks';
import { ChevronDownIcon } from './MealIcons';
import { RestaurantCard } from './RestaurantCard';

const MEAL_ICON: Record<MealType, IconName> = {
  breakfast: 'mealBreakfast',
  brunch: 'mealBreakfast',
  lunch: 'mealLunch',
  dinner: 'mealDinner',
};

/** 끼니 헤더 + 식당 카드들. 식사 목록(날짜별)을 여기서 불러온다. */
export function MealCards({ restaurants, mealType, day }: { restaurants: Restaurant[]; mealType: MealType; day: string }) {
  const meals = useMeals(day);
  if (meals.isPending) {
    return (
      <View style={styles.loading}>
        <LoadingIndicator />
      </View>
    );
  }
  if (meals.isError) {
    return (
      <ErrorRetryView title="식단 정보를 불러올 수 없습니다." onRetry={() => void meals.refetch()} />
    );
  }
  const cards = cardsFor(buildRestaurantMenus(restaurants, meals.data), mealType);
  return (
    // 다른 날짜를 받는 동안엔 이전 날 카드를 흐리게 둔다(빈 강의실 카드와 같은 방식)
    <View style={meals.isPlaceholderData && styles.stale}>
      <View style={styles.header}>
        <View style={styles.titleWrap}>
          <HandolIconLabel
            icon={
              <View style={styles.icon}>
                <Icon name={MEAL_ICON[mealType]} />
              </View>
            }
            label={MEAL_LABEL[mealType]}
            variant="headline"
            weight="bold"
            tone="accent"
          />
          {/* 시안은 라벨과 식당 수 사이에 목록 점(•)이 있다 (Figma 2:6546) */}
          <View style={styles.bullet}>
            <HText variant="caption" tone="secondary" style={styles.lineHeight20}>
              •
            </HText>
          </View>
          <HText variant="caption" tone="secondary" style={styles.lineHeight20}>
            {`식당 ${cards.length}곳`}
          </HText>
        </View>
        {/* ponytail: 서버에 좋아요·인기 데이터가 없어 정렬은 동작하지 않는다(표시만). */}
        <View style={styles.sort}>
          <HText variant="caption" weight="bold" tone="secondary" style={styles.lineHeight20}>
            인기순
          </HText>
          <ChevronDownIcon />
        </View>
      </View>
      {cards.length === 0 ? (
        <HText variant="caption" tone="muted" keepAll style={styles.empty}>
          등록된 식단이 없어요
        </HText>
      ) : (
        <View style={styles.list}>
          {cards.map(({ menu, slot }) => (
            <RestaurantCard key={`${menu.restaurant.id}-${slot.mealType}`} menu={menu} slot={slot} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { paddingVertical: 40, alignItems: 'center' },
  stale: { opacity: 0.5 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 13 },
  titleWrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  bullet: { width: 23, alignItems: 'center' },
  lineHeight20: { lineHeight: 20 },
  sort: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', paddingVertical: 60 },
  list: { gap: 20 },
});