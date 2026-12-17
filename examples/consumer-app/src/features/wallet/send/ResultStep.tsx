import React from 'react';

import {
  Button,
  Content,
  EmptyState,
  Footer,
  Item,
  Label,
} from '@tansuk/rott-ui';

import { DogFace } from '../../../art/DogFace';
import { formatMoney, parseAmount } from '../../../data/money';
import { useText } from '../../../i18n/LanguageProvider';
import { recipient, type SendDraft } from './draft';

interface ResultStepProps {
  draft: SendDraft;
  onDone(): void;
  onAgain(): void;
}

/**
 * The result on `grey-800`: the happy dog, "Payment sent", who received how much, then Done and
 * Send another.
 *
 * The library's `EmptyState`, with the dog and the title as its title. `ResultScreen` would not
 * do: it is a route screen that takes its texts from route params, shows only a bundled picture by
 * name, and brings a header of its own.
 */
export function ResultStep({ draft, onDone, onAgain }: ResultStepProps) {
  const t = useText().send;
  const amount = formatMoney(parseAmount(draft.amount) ?? 0);

  return (
    <>
      <Content
        flex={1}
        scrollEnabled
        noPadding
        paddingHorizontal={28}
        backgroundColor="grey-800"
      >
        <EmptyState
          flex={1}
          paddingVertical={24}
          title={
            <Item flex={0} alignItemsCenter>
              <DogFace width={300} head={false} />
              <Label
                flex={0}
                variant="white"
                fontFamily="display"
                fontSize={46}
                letterSpacing={-1.5}
                textCenter
                marginTop={14}
                marginBottom={10}
                accessibilityRole="header"
              >
                {t.sent}
              </Label>
            </Item>
          }
          description={{
            text: t.received(recipient(draft), amount),
            variant: 'white',
            fontSize: 'lg',
            fontFamily: 'regular',
          }}
        />
      </Content>
      <Footer
        flex={0}
        minHeight={0}
        gap={16}
        paddingHorizontal={24}
        backgroundColor="grey-800"
      >
        <Button variant="primary" size="full" onPress={onDone}>
          {t.done}
        </Button>
        <Button
          variant="secondary-outline"
          color="white"
          size="full"
          onPress={onAgain}
        >
          {t.again}
        </Button>
      </Footer>
    </>
  );
}
