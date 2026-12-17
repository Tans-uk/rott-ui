import React from 'react';

import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Icon, Item, Label, Pressable, type IconProps } from '@tansuk/rott-ui';

import type { TabName } from './types';

/** How far the tab names grow with the system text, as a multiple of their size. */
const TAB_TEXT_LIMIT = 1.3;

const icons: Record<TabName, IconProps['name']> = {
  Components: 'bulleted-list',
  Apps: 'about-phone',
  Flows: 'arrow-transfer',
  Theme: 'filter',
};

/**
 * The main tab bar: a dark bar, the active tab a tan pill. The library's BottomMenu has no active
 * state, so the app builds its own from library parts.
 */
export function TabBar({
  state,
  descriptors,
  navigation,
  insets,
}: BottomTabBarProps) {
  return (
    <Item
      row
      accessibilityRole="tablist"
      backgroundColor="grey-900"
      paddingTop={8}
      paddingHorizontal={10}
      paddingBottom={Math.max(insets.bottom, 16)}
    >
      {state.routes.map((route, index) => {
        const selected = state.index === index;
        const label = descriptors[route.key].options.title ?? route.name;
        const ink = selected ? 'grey-900' : 'grey-100';

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!selected && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <Pressable
            key={route.key}
            testID={`tab-${route.name}`}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={onPress}
            onLongPress={() =>
              navigation.emit({ type: 'tabLongPress', target: route.key })
            }
            minHeight={54}
            gap={3}
            borderRadius={16}
            backgroundColor={selected ? 'secondary' : 'transparent'}
            justifyContentCenter
            alignItemsCenter
          >
            <Icon
              name={icons[route.name as TabName]}
              width={22}
              height={22}
              variant={ink}
            />
            <Label
              variant={ink}
              fontSize={12}
              fontWeight={selected ? 800 : 600}
              // One line, always inside the pill: the name grows with the system text up to 1.3
              // times, and shrinks a little where even that does not fit (a narrow phone).
              numberOfLines={1}
              maxFontSizeMultiplier={TAB_TEXT_LIMIT}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {label}
            </Label>
          </Pressable>
        );
      })}
    </Item>
  );
}
