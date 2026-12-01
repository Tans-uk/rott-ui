import React, { useState } from 'react';

import { Button, Chip, ChipGroup, Container, Content, Item, Label } from '@tansuk/rott-ui';

/**
 * Device check for <Chip /> and <ChipGroup />. Each case states the expected result under its heading.
 */

const Case = ({ title, expected }: { title: string; expected: string }) => (
  <Item marginTop={24}>
    <Label variant="white" fontSize="md" fontFamily="Markpro-Medium">
      {title}
    </Label>
    <Label variant="grey-200" fontSize="xs">
      {`Expected: ${expected}`}
    </Label>
  </Item>
);

const ANIMALS = [
  { value: 'cat', label: 'Cats' },
  { value: 'dog', label: 'Dogs' },
  { value: 'bird', label: 'Birds' },
  { value: 'fish', label: 'Fish' },
  { value: 'horse', label: 'Horses' },
  { value: 'rabbit', label: 'Rabbits' },
  { value: 'hamster', label: 'Hamsters' },
  { value: 'turtle', label: 'Turtles' },
];

const FILTER_ITEMS = [
  { value: null, label: 'All', count: 124 },
  ...ANIMALS.map((item, index) => ({ ...item, count: index * 17 })),
];

export default function ChipScenariosScreen() {
  const [filter, setFilter] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>(['cat']);
  const [appearance, setAppearance] = useState<string>('cat');
  const [small, setSmall] = useState<string>('dog');
  const [removeItems, setRemoveItems] = useState(ANIMALS.slice(0, 4));
  const [removeValue, setRemoveValue] = useState<string>('cat');
  const [disabledValue, setDisabledValue] = useState<string>('cat');
  const [wrapTags, setWrapTags] = useState<string[]>(['dog', 'fish']);
  const [scrollValue, setScrollValue] = useState<string | null>(null);
  const [standalone, setStandalone] = useState(false);

  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Case
          title="1. Single with All and counts"
          expected="All is selected first; tapping a chip selects it, tapping the selected chip keeps it."
        />
        <ChipGroup
          testID="chip-case-1"
          accessibilityLabel="Pet filter"
          items={FILTER_ITEMS}
          value={filter}
          onChange={setFilter}
        />
        <Label variant="grey-200" fontSize="xs">
          {`Value: ${JSON.stringify(filter)}`}
        </Label>

        <Case
          title="2. Multiple with checkmark"
          expected="check mark shows on selected chips; selection follows the item order."
        />
        <ChipGroup
          multiple
          showCheckmark
          testID="chip-case-2"
          items={ANIMALS}
          value={tags}
          onChange={setTags}
        />
        <Label variant="grey-200" fontSize="xs">
          {`Value: ${JSON.stringify(tags)}`}
        </Label>

        <Case
          title="3. Outline, soft and solid (selected)"
          expected="three selected looks; unselected chips look the same in all three."
        />
        <ChipGroup
          testID="chip-case-3-outline"
          appearance="outline"
          items={ANIMALS}
          value={appearance}
          onChange={setAppearance}
        />
        <Item marginTop={8}>
          <ChipGroup
            testID="chip-case-3-soft"
            appearance="soft"
            tone="success"
            items={ANIMALS}
            value={appearance}
            onChange={setAppearance}
          />
        </Item>
        <Item marginTop={8}>
          <ChipGroup
            testID="chip-case-3-solid"
            appearance="solid"
            tone="danger"
            items={ANIMALS}
            value={appearance}
            onChange={setAppearance}
          />
        </Item>

        <Case title="4. Size sm" expected="32pt high chips." />
        <ChipGroup
          testID="chip-case-4"
          size="sm"
          items={ANIMALS}
          value={small}
          onChange={setSmall}
        />

        <Case
          title="5. Remove"
          expected="x removes the chip from the list and keeps the selection; Dogs has no x. Removing the selected chip leaves the selection to the consumer (here: nothing is selected)."
        />
        <ChipGroup
          testID="chip-case-5"
          items={removeItems.map(item =>
            item.value === 'dog' ? { ...item, removable: false } : item,
          )}
          value={removeValue}
          onChange={setRemoveValue}
          onRemove={value =>
            setRemoveItems(prev => prev.filter(item => item.value !== value))
          }
        />
        <Item marginTop={8}>
          <Button
            variant="primary"
            testID="chip-case-5-reset"
            onPress={() => setRemoveItems(ANIMALS.slice(0, 4))}
          >
            Reset items
          </Button>
        </Item>

        <Case
          title="6. Disabled item"
          expected="Dogs is dimmed, cannot be pressed and has no x."
        />
        <ChipGroup
          testID="chip-case-6"
          items={[
            { value: 'cat', label: 'Cats' },
            { value: 'dog', label: 'Dogs', disabled: true },
            { value: 'bird', label: 'Birds' },
          ]}
          value={disabledValue}
          onChange={setDisabledValue}
          onRemove={() => undefined}
        />

        <Case
          title="7. Wrapping (scrollable=false)"
          expected="chips wrap onto several lines, no horizontal scroll."
        />
        <ChipGroup
          multiple
          scrollable={false}
          testID="chip-case-7"
          items={ANIMALS}
          value={wrapTags}
          onChange={setWrapTags}
        />

        <Case
          title="8. Set the value from code"
          expected="the row scrolls to Turtles (off-screen) with the button, and back to All."
        />
        <ChipGroup
          testID="chip-case-8"
          items={FILTER_ITEMS}
          value={scrollValue}
          onChange={setScrollValue}
        />
        <Item marginTop={8}>
          <Button
            variant="primary"
            testID="chip-case-8-set"
            onPress={() => setScrollValue('turtle')}
          >
            Select Turtles
          </Button>
        </Item>
        <Item marginTop={8}>
          <Button
            variant="primary"
            testID="chip-case-8-reset"
            onPress={() => setScrollValue(null)}
          >
            Select All
          </Button>
        </Item>

        <Case
          title="9. Standalone Chip"
          expected="tapping toggles selected; the x fires its own press only."
        />
        <Item marginTop={8} style={{ flexDirection: 'row' }}>
          <Chip
            testID="chip-case-9"
            label="Standalone"
            selected={standalone}
            onPress={() => setStandalone(prev => !prev)}
            onRemove={() => setStandalone(false)}
          />
        </Item>
        <Item marginBottom={32} />
      </Content>
    </Container>
  );
}
