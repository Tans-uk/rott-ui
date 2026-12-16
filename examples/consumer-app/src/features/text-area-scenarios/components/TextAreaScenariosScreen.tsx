import React, { type Ref, useRef, useState } from 'react';

import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import {
  Button,
  Container,
  Content,
  Input,
  Item,
  Label,
  type ContentScrollViewProps,
} from '@tansuk/rott-ui';

/**
 * Device check for multiline <Input />, label inset and Content scrollViewProps. Each case states
 * the expected result under its heading.
 */

const Case = ({ id, title, expected }: { id: string; title: string; expected: string }) => (
  <Item marginTop={24}>
    <Label testID={`${id}-title`} variant="white" fontSize="md" fontFamily="Markpro-Medium">
      {title}
    </Label>
    <Label testID={`${id}-expected`} variant="grey-200" fontSize="xs">
      {`Expected: ${expected}`}
    </Label>
  </Item>
);

const BORDER = { width: 1, variant: 'grey-200', radius: 8 } as const;
const ICON = { name: 'information-circle', variant: 'grey-900' } as const;

export default function TextAreaScenariosScreen() {
  const scrollRef = useRef<
    ContentScrollViewProps['ref'] extends Ref<infer T> | undefined ? T : never
  >(null);
  const [offset, setOffset] = useState(0);
  const [value1, setValue1] = useState('');
  const [value2, setValue2] = useState('');
  const [value3, setValue3] = useState('');
  const [value4, setValue4] = useState('');
  const [value4Single, setValue4Single] = useState('');
  const [value5a, setValue5a] = useState('');
  const [value5b, setValue5b] = useState('');
  const [value5c, setValue5c] = useState('');
  const [value6, setValue6] = useState('');

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
    setOffset(Math.round(event.nativeEvent.contentOffset.y));

  return (
    <Container>
      <Content
        flex={1}
        scrollEnabled
        paddingHorizontal={16}
        scrollViewProps={{ onScroll, ref: scrollRef }}
      >
        <Label testID="text-area-scroll-offset" variant="white" fontSize="md">
          {`Scroll offset: ${offset}`}
        </Label>

        <Case
          id="text-area-case-1"
          title="1. Multiline, numberOfLines 4, border, placeholder, label"
          expected="starts four lines tall; the label lines up with the placeholder text (on Android the text is 4dp further right); the text starts at the top."
        />
        <Input
          testID="text-area-case-1"
          name="textArea1"
          type="default"
          multiline
          numberOfLines={4}
          label="Notes"
          placeholder="Write a note"
          border={BORDER}
          value={value1}
          onChangeText={setValue1}
        />

        <Case
          id="text-area-case-2"
          title="2. Multiline, no row count"
          expected="starts one line tall and grows as you press return or type a long text."
        />
        <Input
          testID="text-area-case-2"
          name="textArea2"
          type="default"
          multiline
          placeholder="Keep typing"
          border={BORDER}
          value={value2}
          onChangeText={setValue2}
        />

        <Case
          id="text-area-case-3"
          title="3. Multiline, maxHeight 120"
          expected="grows up to 120, then the text scrolls inside the field."
        />
        <Input
          testID="text-area-case-3"
          name="textArea3"
          type="default"
          multiline
          maxHeight={120}
          placeholder="Type many lines"
          border={BORDER}
          value={value3}
          onChangeText={setValue3}
        />

        <Case
          id="text-area-case-4"
          title="4. Multiline and single-line, both with left and right icons"
          expected="the multiline icons sit on the first text line; the single-line icons stay vertically centred."
        />
        <Input
          testID="text-area-case-4-multiline"
          name="textArea4"
          type="default"
          multiline
          numberOfLines={3}
          placeholder="Multiline"
          border={BORDER}
          leftIcon={ICON}
          rightIcon={ICON}
          value={value4}
          onChangeText={setValue4}
        />
        <Item marginTop={12}>
          <Input
            testID="text-area-case-4-single"
            name="textArea4Single"
            type="default"
            placeholder="Single line"
            border={BORDER}
            leftIcon={ICON}
            rightIcon={ICON}
            value={value4Single}
            onChangeText={setValue4Single}
          />
        </Item>

        <Case
          id="text-area-case-5"
          title="5. Label inset: border, border, then the default"
          expected="the two labels side by side start at the left edge of their borders; the label below lines up with its text (on Android the text is 4dp further right)."
        />
        <Item row gap={8}>
          <Item flex={1}>
            <Input
              testID="text-area-case-5-a"
              name="textArea5a"
              type="default"
              label={{ text: 'First', inset: 'border' }}
              placeholder="Border inset"
              border={BORDER}
              value={value5a}
              onChangeText={setValue5a}
            />
          </Item>
          <Item flex={1}>
            <Input
              testID="text-area-case-5-b"
              name="textArea5b"
              type="default"
              label={{ text: 'Second', inset: 'border' }}
              placeholder="Border inset"
              border={BORDER}
              value={value5b}
              onChangeText={setValue5b}
            />
          </Item>
        </Item>
        <Input
          testID="text-area-case-5-c"
          name="textArea5c"
          type="default"
          label="Default inset"
          placeholder="Default inset"
          border={BORDER}
          value={value5c}
          onChangeText={setValue5c}
        />

        <Case
          id="text-area-case-6"
          title="6. Label with a number inset (40)"
          expected="the label starts 40 in from the left edge of the border."
        />
        <Input
          testID="text-area-case-6"
          name="textArea6"
          type="default"
          label={{ text: 'Inset 40', inset: 40 }}
          placeholder="Number inset"
          border={BORDER}
          value={value6}
          onChangeText={setValue6}
        />

        <Item marginTop={32} marginBottom={32}>
          <Label testID="text-area-scroll-offset-bottom" variant="white" fontSize="md">
            {`Scroll offset: ${offset}`}
          </Label>
          <Button
            variant="primary"
            testID="text-area-scroll-to-top"
            onPress={() => scrollRef.current?.scrollTo({ y: 0 })}
          >
            Scroll to top
          </Button>
          <Label testID="text-area-scroll-expected" variant="grey-200" fontSize="xs">
            Expected: scrolls to the top and the offset above returns to 0.
          </Label>
        </Item>
      </Content>
    </Container>
  );
}
