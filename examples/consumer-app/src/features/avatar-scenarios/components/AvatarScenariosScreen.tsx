import React from 'react';

import { Avatar, Container, Content, Item, Label } from '@tansuk/rott-ui';

/**
 * Device check for <Avatar />. Each case states the expected result under its heading.
 * Avatar is display-only, so there is no onPress, status or badge case.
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
  <Item
    row
    flexWrap="wrap"
    alignItemsCenter
    paddingHorizontal={16}
    paddingVertical={16}
    borderRadius={12}
    backgroundColor="white"
    overflowHidden
  >
    {children}
  </Item>
);

const Gap = () => <Item width={12} height={12} />;

const photo = require('../../../../../../src/assets/images/entry/dummy-profile.png');

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const;
const TONES = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

export default function AvatarScenariosScreen() {
  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Case
          title="1. Initials from a name"
          expected="Ayşe: A. Ayşe Demir: AD. Çağrı Öztürk: ÇÖ (Turkish letters kept). Ali Veli Yılmaz: AY (first and last word)."
        />
        <Card>
          <Avatar testID="avatar-case-1-one" name="Ayşe" />
          <Gap />
          <Avatar testID="avatar-case-1-two" name="Ayşe Demir" />
          <Gap />
          <Avatar testID="avatar-case-1-tr" name="Çağrı Öztürk" />
          <Gap />
          <Avatar testID="avatar-case-1-three" name="Ali Veli Yılmaz" />
        </Card>

        <Case
          title="2. Sizes"
          expected="xs 24, sm 32, md 44 (default), lg 64, xl 88, xxl 120; the initials scale with the circle."
        />
        <Card>
          {SIZES.map((size) => (
            <Item key={size} marginRight={12} marginBottom={8}>
              <Avatar testID={`avatar-case-2-${size}`} name="Ayşe Demir" size={size} />
            </Item>
          ))}
          <Avatar testID="avatar-case-2-number" name="Ayşe Demir" size={72} />
        </Card>

        <Case
          title="3. Tones"
          expected="Six soft colour pairs (neutral, primary, success, warning, danger, info) with matching initials."
        />
        <Card>
          {TONES.map((tone) => (
            <Item key={tone} marginRight={12} marginBottom={8}>
              <Avatar testID={`avatar-case-3-${tone}`} name="Ayşe Demir" tone={tone} />
            </Item>
          ))}
        </Card>

        <Case
          title="4. Placeholder icon"
          expected="No name and no photo: a user icon. The second one shows a custom icon (lock) in the danger tone."
        />
        <Card>
          <Avatar testID="avatar-case-4-default" />
          <Gap />
          <Avatar testID="avatar-case-4-custom" icon="lock" tone="danger" />
        </Card>

        <Case
          title="5. Photo"
          expected="The bundled photo fills the circle, cropped to cover."
        />
        <Card>
          <Avatar testID="avatar-case-5" name="Ayşe Demir" source={photo} size="lg" />
        </Card>

        <Case
          title="6. Failed photo"
          expected="The remote photo cannot load (invalid host), so the circle shows the initials AD; without a name it would show the icon."
        />
        <Card>
          <Avatar
            testID="avatar-case-6-name"
            name="Ayşe Demir"
            source={{ uri: 'https://invalid.invalid/missing.png' }}
            size="lg"
          />
          <Gap />
          <Avatar
            testID="avatar-case-6-icon"
            source={{ uri: 'https://invalid.invalid/missing.png' }}
            size="lg"
          />
        </Card>

        <Case
          title="7. Colour overrides"
          expected="backgroundColor and color win over the tone: a dark circle with white initials."
        />
        <Card>
          <Avatar
            testID="avatar-case-7"
            name="Ayşe Demir"
            backgroundColor="grey-900"
            color="white"
          />
        </Card>

        <Item height={32} />
      </Content>
    </Container>
  );
}
