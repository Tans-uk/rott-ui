import React from 'react';

import {
  Button,
  Content,
  EmptyState,
  Footer,
  Item,
  Label,
} from '@tansuk/rott-ui';

import { DogFace } from '../art/DogFace';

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
}

/**
 * The end of a workflow on `grey-800`: the happy dog, a large title, a sentence, then two buttons.
 *
 * The library's `EmptyState`, with the dog and the title as its title. `ResultScreen` would not
 * do: it is a route screen that takes its texts from route params, shows only a bundled picture by
 * name, and brings a header of its own.
 */
export function ResultView({ title, text, primary, secondary }: ResultViewProps) {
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
