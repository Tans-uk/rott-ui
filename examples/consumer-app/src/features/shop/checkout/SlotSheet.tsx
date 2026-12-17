import React from 'react';

import {
  CommonItem,
  Icon,
  Item,
  Label,
  Pressable,
} from '@tansuk/rott-ui';

import { slots, type SlotId } from '../../../data/seed';
import { useText } from '../../../i18n/LanguageProvider';
import { SpokenRow } from '../../../ui/SpokenRow';

interface SlotSheetProps {
  chosen: SlotId;
  /** Called with the slot picked; the sheet closes after it. */
  onPick(slot: SlotId): void;
  onClose(): void;
}

/** The sheet of delivery times: the four slots of the canvas, one chosen. Picking one closes it. */
export function SlotSheet({ chosen, onPick, onClose }: SlotSheetProps) {
  const texts = useText();
  const t = texts.checkout;

  const pick = (slot: SlotId) => {
    onPick(slot);
    onClose();
  };

  return (
    <Item flex={0} paddingHorizontal={16} paddingTop={12} paddingBottom={24}>
      <Item flex={0} row alignItemsCenter justifyContentSpaceBetween>
        <Label
          flex={0}
          variant="grey-900"
          fontSize={18}
          fontFamily="bold"
          accessibilityRole="header"
        >
          {t.time}
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.close}
          flex={0}
          width={44}
          height={44}
          justifyContentCenter
          alignItemsCenter
          onPress={onClose}
        >
          <Icon name="remove-big" width={20} height={20} variant="grey-900" />
        </Pressable>
      </Item>
      {slots.map(slot => {
        const label = texts.seed.slot[slot];

        return (
          <SpokenRow
            key={slot}
            label={label}
            checked={slot === chosen}
            onActivate={() => pick(slot)}
          >
            <CommonItem
              // Outside a group a row is grey-200 by default; here it is part of the white sheet.
              backgroundColor="transparent"
              minHeight={56}
              paddingHorizontal={0}
              title={{ text: label, fontSize: 'md', fontWeight: 400 }}
              showSelected
              selectedPosition="right"
              selectedIconType="radio"
              selected={slot === chosen}
              onPress={() => pick(slot)}
            />
          </SpokenRow>
        );
      })}
    </Item>
  );
}
