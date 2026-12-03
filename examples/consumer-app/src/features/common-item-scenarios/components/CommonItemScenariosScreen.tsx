import React, { useState } from 'react';

import {
  Avatar,
  CommonItem,
  CommonItemGroup,
  Container,
  Content,
  Item,
  Label,
} from '@tansuk/rott-ui';

/**
 * Device check for <CommonItem /> and <CommonItemGroup />. Each case states the expected result
 * under its heading.
 */

const Case = ({ title, expected }: { title: string; expected: string }) => (
  <Item marginTop={24} marginBottom={8}>
    <Label variant="white" fontSize="md" fontFamily="Markpro-Medium">
      {title}
    </Label>
    <Label variant="grey-200" fontSize="xs">
      {`Expected: ${expected}`}
    </Label>
  </Item>
);

const Card = ({ children }: { children: React.ReactNode }) => (
  <Item borderRadius={12} backgroundColor="white" overflowHidden>
    {children}
  </Item>
);

export default function CommonItemScenariosScreen() {
  const [lastPress, setLastPress] = useState('none');
  const [radio, setRadio] = useState('b');
  const [check, setCheck] = useState('a');
  const [checkLeft, setCheckLeft] = useState('a');

  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Item marginTop={16}>
          <Label variant="white" fontSize="md" testID="common-item-last-press">
            {`Last press: ${lastPress}`}
          </Label>
        </Item>

        <Case title="1. Title only" expected="One line of text, no icon, no chevron." />
        <Card>
          <CommonItem testID="common-item-case-1" title="Profile" backgroundColor="white" />
        </Card>

        <Case
          title="2. Title, subTitle and description"
          expected="Title, a smaller subtitle under it and a description below that."
        />
        <Card>
          <CommonItem
            testID="common-item-case-2"
            backgroundColor="white"
            title="Dr. Ayşe Demir"
            subTitle="Internal medicine"
            description="Mon to Fri, 09:00 - 17:00"
          />
        </Card>

        <Case
          title="3. Left icon"
          expected="A user icon on the left of the title and subtitle."
        />
        <Card>
          <CommonItem
            testID="common-item-case-3"
            backgroundColor="white"
            leftIcon="user"
            title="Account"
            subTitle="Personal details"
          />
        </Card>

        <Case
          title="4. Avatar as left content"
          expected="A small round avatar with the initials AD on the left."
        />
        <Card>
          <CommonItem
            testID="common-item-case-4"
            backgroundColor="white"
            leftIcon={<Avatar name="Ayşe Demir" size="sm" />}
            title="Ayşe Demir"
            subTitle="Designer"
          />
        </Card>

        <Case
          title="5. trailingText and chevron"
          expected="Amount on the right and a chevron after it. Tapping logs a press."
        />
        <Card>
          <CommonItem
            testID="common-item-case-5"
            backgroundColor="white"
            title="Invoice #1042"
            subTitle="Due 12 Dec"
            trailingText="$240.00"
            showChevron
            value="invoice-1042"
            onPress={(value) => setLastPress(`case 5 (${value})`)}
          />
        </Card>

        <Case
          title="6. Badges below"
          expected="Two badges (Pending, Overdue) in a row under the text."
        />
        <Card>
          <CommonItem
            testID="common-item-case-6"
            backgroundColor="white"
            title="Invoice #1043"
            badge={[
              { label: 'Pending', tone: 'warning' },
              { label: 'Overdue', tone: 'danger' },
            ]}
          />
        </Card>

        <Case
          title="7. Badge on the right"
          expected="A Paid badge on the right, before the trailing amount."
        />
        <Card>
          <CommonItem
            testID="common-item-case-7"
            backgroundColor="white"
            title="Ayşe Demir"
            badge={{ label: 'Paid', tone: 'success' }}
            badgePosition="right"
            trailingText="$120.00"
          />
        </Card>

        <Case
          title="8. Radio selection"
          expected="Radio on the left; tapping an option selects it and unselects the others."
        />
        <Card>
          {['a', 'b', 'c'].map((key) => (
            <CommonItem
              key={key}
              testID={`common-item-case-8-${key}`}
              backgroundColor="white"
              title={`Option ${key.toUpperCase()}`}
              showSelected
              selectedPosition="left"
              selectedIconType="radio"
              selected={radio === key}
              onPress={() => {
                setRadio(key);
                setLastPress(`case 8 (${key})`);
              }}
            />
          ))}
        </Card>

        <Case
          title="9. Check selection on the right"
          expected="Checkbox on the right; selection is toggled between options as tapped."
        />
        <Card>
          {['a', 'b'].map((key) => (
            <CommonItem
              key={key}
              testID={`common-item-case-9-${key}`}
              backgroundColor="white"
              title={`Choice ${key.toUpperCase()}`}
              showSelected
              selectedPosition="right"
              selectedIconType="check"
              selected={check === key}
              onPress={() => {
                setCheck(key);
                setLastPress(`case 9 (${key})`);
              }}
            />
          ))}
        </Card>

        <Case
          title="9b. Check selection on the left"
          expected="Checkbox on the left, fully visible; toggles between options on tap."
        />
        <Card>
          {['a', 'b'].map((key) => (
            <CommonItem
              key={key}
              testID={`common-item-case-9b-${key}`}
              backgroundColor="white"
              title={`Choice ${key.toUpperCase()}`}
              showSelected
              selectedPosition="left"
              selectedIconType="check"
              selected={checkLeft === key}
              onPress={() => {
                setCheckLeft(key);
                setLastPress(`case 9b (${key})`);
              }}
            />
          ))}
        </Card>

        <Case
          title="10. selectionDisabled"
          expected="A greyed-out radio; tapping does nothing and logs nothing."
        />
        <Card>
          <CommonItem
            testID="common-item-case-10"
            backgroundColor="white"
            title="Unavailable option"
            showSelected
            selectedPosition="left"
            selectedIconType="radio"
            selectionDisabled
            onPress={() => setLastPress('case 10 (should not happen)')}
          />
        </Card>

        <Case
          title="11. CommonItemGroup"
          expected="Uppercased title, three rows with hairlines between them, none after the last."
        />
        <Card>
          <CommonItemGroup testID="common-item-case-11" title="Account">
            <CommonItem
              title="Profile"
              leftIcon="user"
              showChevron
              onPress={() => setLastPress('group: Profile')}
            />
            <CommonItem
              title="Appointments"
              subTitle="2 upcoming"
              showChevron
              onPress={() => setLastPress('group: Appointments')}
            />
            <CommonItem
              title="Balance"
              trailingText="$240.00"
              badge={{ label: 'Due', tone: 'warning' }}
              badgePosition="right"
              onPress={() => setLastPress('group: Balance')}
            />
          </CommonItemGroup>
        </Card>

        <Case
          title="12. CommonItemGroup inset"
          expected="The group draws its own bordered white card with the rows inside."
        />
        <CommonItemGroup testID="common-item-case-12" title="Settings" inset>
          <CommonItem title="Language" trailingText="English" showChevron />
          <CommonItem title="Notifications" showChevron />
        </CommonItemGroup>

        <Item height={32} />
      </Content>
    </Container>
  );
}
