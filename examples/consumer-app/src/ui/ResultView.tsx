import React, { useEffect } from 'react';

import { AccessibilityInfo } from 'react-native';

import { useRoute } from '@react-navigation/native';

import {
  Button,
  Content,
  EmptyState,
  Footer,
  Item,
  Label,
} from '@tansuk/rott-ui';

import { DogFace } from '../art/DogFace';
import { DISPLAY_TEXT_LIMIT } from './useLargeText';

interface ResultAction {
  text: string;
  onPress(): void;
}

interface ResultViewProps {
  title: string;
  text: string;
  /** The rust button. */
  primary: ResultAction;
  /** The outlined button under it. */
  secondary: ResultAction;
  /**
   * What this result is about, such as the workflow's draft once it is paid. A new value is a new
   * result, which is announced again; the same one after a remount is not.
   */
  about: object;
}

/**
 * The result each screen last announced. The screens remount when the coat or the language
 * changes, with the same route and the same draft, and must not say it again then.
 */
const announced = new Map<string, object>();

/**
 * The end of a workflow on `grey-800`: the happy dog, a large title, a sentence, then two buttons.
 * Screen readers hear the title and the sentence once, when the result appears.
 *
 * The library's `EmptyState`, with the dog and the title as its title. `ResultScreen` would not
 * do: it is a route screen that takes its texts from route params, shows only a bundled picture by
 * name, and brings a header of its own.
 */
export function ResultView({
  title,
  text,
  primary,
  secondary,
  about,
}: ResultViewProps) {
  const { key } = useRoute();

  // A screen reader hears the result once, as it appears: the title, then the sentence.
  useEffect(() => {
    if (announced.get(key) === about) {
      return;
    }
    announced.set(key, about);
    AccessibilityInfo.announceForAccessibility(`${title}. ${text}`);
    // Only a new result is announced; the texts change with the language, which says nothing new.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, about]);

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
                maxFontSizeMultiplier={DISPLAY_TEXT_LIMIT}
                letterSpacing={-1.5}
                textCenter
                marginTop={14}
                marginBottom={10}
                accessibilityRole="header"
              >
                {title}
              </Label>
            </Item>
          }
          description={{
            text,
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
        <Button variant="primary" size="full" onPress={primary.onPress}>
          {primary.text}
        </Button>
        <Button
          variant="secondary-outline"
          color="white"
          size="full"
          onPress={secondary.onPress}
        >
          {secondary.text}
        </Button>
      </Footer>
    </>
  );
}
