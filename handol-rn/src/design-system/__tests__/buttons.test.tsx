import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { HandolIconButton } from '../components/HandolIconButton';
import { HandolTextButton } from '../components/HandolTextButton';
import { HandolChip } from '../components/HandolChip';
import { metrics } from '../tokens';

describe('HandolIconButton', () => {
  it('작은 아이콘은 보이는 크기를 두고 hitSlop 으로 44 를 채운다', async () => {
    await render(<HandolIconButton label="닫기" size={24} onPress={jest.fn()} icon={<Text>x</Text>} />);
    const button = screen.getByRole('button', { name: '닫기' });
    expect(button.props.hitSlop).toEqual({ top: 10, bottom: 10, left: 10, right: 10 });
  });
  it('44 이상이면 hitSlop 을 두지 않는다', async () => {
    await render(<HandolIconButton label="새로고침" size={44} onPress={jest.fn()} icon={<Text>r</Text>} />);
    expect(screen.getByRole('button', { name: '새로고침' }).props.hitSlop).toBeUndefined();
  });
  it('onPress 가 없으면 누를 수 없다', async () => {
    await render(<HandolIconButton label="표시" size={24} icon={<Text>i</Text>} />);
    expect(screen.getByRole('button', { name: '표시' })).toBeDisabled();
  });
});

describe('HandolTextButton', () => {
  it('글자를 누르면 onPress 를 부르고, 기본 최소 높이는 44', async () => {
    const onPress = jest.fn();
    await render(<HandolTextButton label="다시 시도" onPress={onPress} color="#000" weight={null} trailing={null} />);
    const button = screen.getByRole('button');
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(button).toHaveStyle({ minHeight: metrics.minTouch });
  });
  it('역할을 link 로 바꿀 수 있다', async () => {
    await render(<HandolTextButton label="웹에서 보기" onPress={jest.fn()} color="#000" weight={null} trailing={null} accessibilityRole="link" />);
    expect(screen.getByRole('link')).toBeTruthy();
  });
});

describe('HandolChip', () => {
  it('선택 상태를 알리고, 낮은 칩은 위아래 터치 여백을 더한다', async () => {
    await render(<HandolChip label="학식" isSelected onPress={jest.fn()} height={32} width="flex" borderRadius={12} />);
    const chip = screen.getByRole('button', { name: '학식' });
    expect(chip).toBeSelected();
    expect(chip).toHaveStyle({ paddingVertical: 6 });
  });
});
