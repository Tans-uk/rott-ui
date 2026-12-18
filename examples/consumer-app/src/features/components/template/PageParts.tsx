import React from 'react';

import { Button, Item, Label } from '@tansuk/rott-ui';

import { useOpen } from '../../../navigation/useOpen';
import { CodeBlock } from '../../../ui/CodeBlock';
import type { ComponentPage, PageExample } from '../types';
import { Controls } from './Controls';
import { PageHeader } from './PageHeader';

interface HalfProps<State extends object> {
  page: ComponentPage<State>;
  state: State;
}

/**
 * The first half of a component page: the header, the live preview on the coat's tan, and the
 * controls. The preview and the code below come from the same state.
 */
export function PreviewHalf<State extends object>({
  page,
  state,
  set,
}: HalfProps<State> & { set: (next: Partial<State>) => void }) {
  return (
    <Item flex={0}>
      <PageHeader name={page.name} summary={page.summary} docs={page.docs} />
      <Item
        testID="component-preview"
        accessibilityLabel="Live preview"
        flex={0}
        minHeight={208}
        backgroundColor="secondary"
        borderBottomStartRadius={28}
        borderBottomEndRadius={28}
        paddingHorizontal={16}
        paddingVertical={20}
        justifyContentCenter
        alignItemsCenter
        overflowHidden
      >
        {/*
         * The preview stands in a row as wide as the box and as tall as itself. Many library
         * components default to `flex: 1`; in the box's column that would take the box's spare
         * height and override their own (a Button ignored its size.height). In a row it fills
         * the width only, and the height stays the component's.
         */}
        <Item
          testID="component-preview-stage"
          flex={0}
          row
          width="100%"
          justifyContentCenter
          alignItemsCenter
        >
          {page.preview(state, set)}
        </Item>
      </Item>
      <Item flex={0} paddingHorizontal={16} paddingTop={16}>
        <Controls controls={page.controls} state={state} set={set} />
      </Item>
    </Item>
  );
}

/** An example: its title, the example on a white card, and the way to a real screen if it has one. */
function Example({ example }: { example: PageExample }) {
  const open = useOpen();
  const target = example.open;

  return (
    <Item flex={0} gap={8}>
      <Label
        testID="example-title"
        flex={0}
        variant="neutral-alpha-900"
        fontSize={14}
        fontFamily="semiBold"
        accessibilityRole="header"
      >
        {example.title}
      </Label>
      <Item
        flex={0}
        backgroundColor="white"
        borderWidth={1}
        borderColor="grey-200"
        borderRadius={20}
        paddingHorizontal={16}
        paddingVertical={16}
        gap={12}
      >
        {example.render()}
        {target && (
          <Button
            testID="example-open"
            variant="primary-outline"
            size={{ width: 'full', height: 'md' }}
            rightIcon={{ name: 'arrow-right' }}
            accessibilityLabel={target.label}
            // The params are checked against the route where the example is written.
            onPress={() => open(target.screen, target.params as never)}
          >
            {target.label}
          </Button>
        )}
      </Item>
    </Item>
  );
}

/** The second half of a component page: the code with its copy button, and the examples. */
export function CodeHalf<State extends object>({
  page,
  state,
}: HalfProps<State>) {
  return (
    <Item flex={0} paddingHorizontal={16} paddingTop={16} paddingBottom={32}>
      <Item testID="page-code" flex={0}>
        <CodeBlock code={page.code(state)} />
      </Item>
      {page.examples.length > 0 && (
        <Item flex={0} gap={16} marginTop={26}>
          <Label
            testID="examples-heading"
            flex={0}
            variant="grey-900"
            fontFamily="display"
            fontSize={24}
            letterSpacing={-0.6}
            accessibilityRole="header"
          >
            Examples
          </Label>
          {page.examples.map(example => (
            <Example key={example.title} example={example} />
          ))}
        </Item>
      )}
    </Item>
  );
}
