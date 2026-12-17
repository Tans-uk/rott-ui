import React from 'react';

import { Header, Item } from '@tansuk/rott-ui';

import { useText } from '../i18n/LanguageProvider';
import { BackButton } from './BackButton';
import type { Steps } from './useSteps';

/** As wide as the back control, so the title stays in the middle. */
const SIDE = 56;

/**
 * The top of a workflow on `grey-800`: the back control, the title, "Step n of 4" and a bar per
 * step, filled up to the current one. On the result there is only the title: no step count and no
 * way back into the steps.
 */
export function StepHeader({ title, steps }: { title: string; steps: Steps }) {
  const t = useText().steps;
  const { step, count, done, back } = steps;

  if (done) {
    return (
      <Header backgroundColor="grey-800" paddingHorizontal={8} title={title} />
    );
  }

  return (
    <Item flex={0} backgroundColor="grey-800">
      <Header
        backgroundColor="grey-800"
        paddingHorizontal={8}
        title={title}
        subTitle={{
          text: t.of(step, count),
          accessibilityLabel: t.ofSpoken(step, count),
        }}
        leftElement={
          <BackButton label={step === 1 ? t.back : t.previous} onPress={back} />
        }
        rightElement={<Item flex={0} width={SIDE} />}
      />
      {/* The step count above says the same to screen readers. */}
      <Item
        flex={0}
        row
        gap={4}
        paddingHorizontal={24}
        paddingBottom={12}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {Array.from({ length: count }, (_, i) => (
          <Item
            key={i}
            testID={i < step ? 'step-bar-on' : 'step-bar-off'}
            flex={1}
            height={4}
            borderRadius={2}
            backgroundColor={i < step ? 'secondary' : 'neutral-grey-alpha-200'}
          />
        ))}
      </Item>
    </Item>
  );
}
