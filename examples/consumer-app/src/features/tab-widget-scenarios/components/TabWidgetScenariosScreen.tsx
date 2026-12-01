import React, { useState } from 'react';

import { Button, Container, Content, Item, Label, TabWidget } from '@tansuk/rott-ui';

/**
 * Device check for <TabWidget />. Each case states the expected result under its heading.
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

const Page = ({ text }: { text: string }) => (
  <Content paddingHorizontal={16} paddingVertical={16}>
    <Label variant="white">{text}</Label>
  </Content>
);

const TITLES = ['Today', 'All', 'Pending (3)'];
const PAGES = [
  <Page key="today" text="Today page" />,
  <Page key="all" text="All page" />,
  <Page key="pending" text="Pending page" />,
];
const FIVE_TITLES = ['Today', 'All', 'Pending (3)', 'Done', 'Archived'];

export default function TabWidgetScenariosScreen() {
  const [filter, setFilter] = useState(0);
  const [lockedIndex, setLockedIndex] = useState(0);
  const [locked, setLocked] = useState(true);

  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Case
          title="1. Segmented, outline"
          expected="White indicator with a light shadow slides to the tapped segment."
        />
        <TabWidget
          testID="tab-case-1"
          variant="segmented"
          pager={false}
          titles={TITLES}
          tabs={PAGES}
        />

        <Case
          title="2. Segmented, soft"
          expected="Soft tone background on the indicator, no shadow."
        />
        <TabWidget
          testID="tab-case-2"
          variant="segmented"
          appearance="soft"
          pager={false}
          titles={TITLES}
          tabs={PAGES}
        />

        <Case
          title="3. Segmented, solid"
          expected="Solid neutral indicator with a contrasting label."
        />
        <TabWidget
          testID="tab-case-3"
          variant="segmented"
          appearance="solid"
          pager={false}
          titles={TITLES}
          tabs={PAGES}
        />

        <Case
          title="4. Segmented, tone primary"
          expected="Primary-coloured indicator in outline, soft and solid."
        />
        <TabWidget
          testID="tab-case-4a"
          variant="segmented"
          tone="primary"
          pager={false}
          titles={TITLES}
        />
        <Item marginTop={8} />
        <TabWidget
          testID="tab-case-4b"
          variant="segmented"
          tone="primary"
          appearance="soft"
          pager={false}
          titles={TITLES}
        />
        <Item marginTop={8} />
        <TabWidget
          testID="tab-case-4c"
          variant="segmented"
          tone="primary"
          appearance="solid"
          pager={false}
          titles={TITLES}
        />

        <Case
          title="5. Segmented, fit content"
          expected="Segments are as wide as their label and left-aligned."
        />
        <TabWidget
          testID="tab-case-5"
          variant="segmented"
          fit="content"
          pager={false}
          titles={TITLES}
        />

        <Case
          title="6. Five titles"
          expected="The bar scrolls horizontally; fit is ignored; a tap does not scroll the bar."
        />
        <TabWidget
          testID="tab-case-6"
          variant="segmented"
          pager={false}
          titles={FIVE_TITLES}
          tabs={FIVE_TITLES.map(title => (
            <Page key={title} text={`${title} page`} />
          ))}
        />

        <Case
          title="7. Filter bar with a controlled index"
          expected="No tabs are rendered. Jump to Pending moves the indicator to Pending (3)."
        />
        <TabWidget
          testID="tab-case-7"
          variant="segmented"
          pager={false}
          titles={TITLES}
          index={filter}
          onTabChange={setFilter}
        />
        <Label variant="grey-200" fontSize="xs">
          {`Index: ${filter}`}
        </Label>
        <Item marginTop={8}>
          <Button variant="primary" testID="tab-case-7-jump" onPress={() => setFilter(2)}>
            Jump to Pending
          </Button>
        </Item>

        <Case
          title="8. Segmented with a pager"
          expected="Swiping the page moves the indicator; tapping a segment moves the page."
        />
        <Item height={160}>
          <TabWidget testID="tab-case-8" variant="segmented" titles={TITLES} tabs={PAGES} />
        </Item>

        <Case
          title="9. Plain underline (pager off)"
          expected="Underline bar with no swiping; visited tabs keep their state."
        />
        <Item height={160}>
          <TabWidget testID="tab-case-9" pager={false} titles={TITLES} tabs={PAGES} />
        </Item>

        <Case
          title="10. Controlled index with a pager, parent rejects changes"
          expected="While locked, swiping away snaps back to the current page and the index stays. Unlocked, swiping and tapping move normally."
        />
        <Label variant="grey-200" fontSize="xs">
          {`Index: ${lockedIndex} (${locked ? 'locked' : 'unlocked'})`}
        </Label>
        <Item marginTop={8}>
          <Button variant="primary" testID="tab-case-10-lock" onPress={() => setLocked(value => !value)}>
            {locked ? 'Unlock' : 'Lock'}
          </Button>
        </Item>
        <Item height={160} marginTop={8} marginBottom={32}>
          <TabWidget
            testID="tab-case-10"
            titles={TITLES}
            tabs={PAGES}
            index={lockedIndex}
            onTabChange={next => {
              if (!locked) setLockedIndex(next);
            }}
          />
        </Item>
      </Content>
    </Container>
  );
}
