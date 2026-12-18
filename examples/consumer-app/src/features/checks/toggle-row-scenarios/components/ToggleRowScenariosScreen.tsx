import React, { useState } from 'react';

import { Container, Content, Item, Label, ToggleInput, ToggleRow } from '@tansuk/rott-ui';

/**
 * Device check for <ToggleRow /> and the new <ToggleInput /> props. Each case states the expected
 * result under its heading.
 */

const Case = ({ title, expected }: { title: string; expected: string }) => (
  <Item marginTop={24} marginBottom={8}>
    <Label variant="white" fontSize="md" fontFamily="medium">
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

const useFlag = (initial = false) => useState(initial);

export default function ToggleRowScenariosScreen() {
  const [plain, setPlain] = useFlag();
  const [described, setDescribed] = useFlag(true);
  const [switchOnly, setSwitchOnly] = useFlag();
  const [email, setEmail] = useFlag(true);
  const [push, setPush] = useFlag();
  const [sms, setSms] = useFlag(true);
  const [info, setInfo] = useFlag();
  const [inputOn, setInputOn] = useFlag(true);
  const [inputValue, setInputValue] = useState('120');
  const [infoPresses, setInfoPresses] = useState(0);

  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Case
          title="1. Plain"
          expected="Title and a switch. Tapping anywhere on the row toggles it."
        />
        <Card>
        <ToggleRow testID="toggle-row-case-1" title="Dark mode" checked={plain} onToggle={setPlain} />
        </Card>

        <Case
          title="2. With description"
          expected="A smaller grey description under the title. Tapping the row toggles it."
        />
        <Card>
        <ToggleRow
          testID="toggle-row-case-2"
          title="Appointment reminders"
          description="We notify you the day before"
          checked={described}
          onToggle={setDescribed}
        />
        </Card>

        <Case
          title="3. Locked with a label"
          expected="Lock icon, a neutral Required badge next to the title and a dimmed switch. Tapping does nothing."
        />
        <Card>
        <ToggleRow
          testID="toggle-row-case-3"
          title="Security alerts"
          description="Always on for your account"
          checked
          locked
          lockedLabel="Required"
        />
        </Card>

        <Case
          title="4. Locked without a label"
          expected="Lock icon and a dimmed switch, no badge. Tapping does nothing."
        />
        <Card>
        <ToggleRow testID="toggle-row-case-4" title="Billing notices" checked locked />
        </Card>

        <Case
          title="5. Disabled"
          expected="Dimmed switch, no lock icon. Tapping does nothing."
        />
        <Card>
        <ToggleRow testID="toggle-row-case-5" title="Newsletter" checked={false} disabled />
        </Card>

        <Case
          title="6. pressableRow={false}"
          expected="Only the switch toggles; tapping the title does nothing. The switch is easy to hit."
        />
        <Card>
        <ToggleRow
          testID="toggle-row-case-6"
          title="Share usage data"
          description="Only the switch responds"
          pressableRow={false}
          checked={switchOnly}
          onToggle={setSwitchOnly}
        />
        </Card>

        <Case
          title="7. Grouped settings list"
          expected="Three rows in one card with a hairline between them; the last row has no line."
        />
        <Card>
          <ToggleRow
            testID="toggle-row-case-7-email"
            title="E-mail"
            description="Appointment reminders"
            checked={email}
            onToggle={setEmail}
            bottomSeparator
          />
          <ToggleRow
            testID="toggle-row-case-7-push"
            title="Push"
            checked={push}
            onToggle={setPush}
            bottomSeparator
          />
          <ToggleRow
            testID="toggle-row-case-7-sms"
            title="SMS"
            checked={sms}
            onToggle={setSms}
            locked
            lockedLabel="Required"
          />
        </Card>

        <Case
          title="8. ToggleInput with description and locked"
          expected="Wide row with description, lock icon and badge; the switch cannot change, but the input below is still editable."
        />
        <Card>
        <ToggleInput
          type="toggle"
          name="toggle-row-case-8"
          label="Spending limit"
          description="Applies to card payments"
          locked
          lockedLabel="Required"
          checked={inputOn}
          onToggle={setInputOn}
          inputLabel="Limit"
          value={inputValue}
          onChangeText={setInputValue}
        />
        </Card>
        <Case
          title="9. Pressable info icon"
          expected="An info icon before the switch. Tapping it counts a press under the row and does not toggle; tapping elsewhere on the row toggles. With VoiceOver the row offers an info action."
        />
        <Card>
        <ToggleRow
          testID="toggle-row-case-9"
          title="Marketing messages"
          description="Tap the icon for details"
          checked={info}
          onToggle={setInfo}
          rightIcon={{
            name: 'information',
            accessibilityLabel: 'More information',
            onPress: () => setInfoPresses(n => n + 1),
          }}
        />
        </Card>
        <Label variant="grey-200" fontSize="xs" marginTop={8}>
          {`Info pressed: ${infoPresses}`}
        </Label>
        <Item marginBottom={48} />
      </Content>
    </Container>
  );
}
