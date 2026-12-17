import React from 'react';

import { Item, Label } from '@tansuk/rott-ui';
import { DISPLAY_TEXT_LIMIT } from '../../../ui/useLargeText';

/** The large title of a step and the sentence under it. */
export function StepTitle({ title, text }: { title: string; text?: string }) {
  return (
    <Item flex={0} gap={8}>
      <Label
        flex={0}
        variant="grey-900"
        fontFamily="display"
        fontSize={32}
        maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
        letterSpacing={-1}
        accessibilityRole="header"
      >
        {title}
      </Label>
      {text ? (
        <Label flex={0} variant="grey-900" fontSize={16}>
          {text}
        </Label>
      ) : null}
    </Item>
  );
}
