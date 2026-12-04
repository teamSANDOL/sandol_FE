import { useState } from 'react';
import { HandolIconButton, Icon, colors } from '@/design-system';
import { BuildingSortSheet } from './BuildingSortSheet';

const ICON_SIZE = 18;

/** 홈 빈 강의실 섹션 제목 오른쪽 '정렬 설정' 아이콘 버튼 + 정렬 시트. 계약: props 없음 */
export function BuildingSortButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* 아이콘 18, 누르는 칸은 HandolIconButton 이 44 로 넓힌다 */}
      <HandolIconButton
        label="정렬 설정"
        onPress={() => setOpen(true)}
        size={ICON_SIZE}
        icon={<Icon name="emptyClassSetting" size={ICON_SIZE} color={colors.muted} />}
      />
      <BuildingSortSheet visible={open} onClose={() => setOpen(false)} />
    </>
  );
}
