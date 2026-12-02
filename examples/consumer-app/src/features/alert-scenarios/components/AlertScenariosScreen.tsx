import React, { useState } from 'react';

import { Alert, Button, Container, Content, Item, Label } from '@tansuk/rott-ui';

/**
 * Device check for <Alert />. Each case states the expected result under its heading.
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

const TONES = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const;

export default function AlertScenariosScreen() {
  const [fullVisible, setFullVisible] = useState(true);
  const [autoVisible, setAutoVisible] = useState(true);
  const [announceVisible, setAnnounceVisible] = useState(false);
  const [lastPressed, setLastPressed] = useState('none');

  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Case
          title="1. Legacy"
          expected="Variant-coloured bar, white text, square corners, no animation."
        />
        <Alert
          size="full"
          testID="alert-case-1"
          text="Your session will expire in 5 minutes"
          variant="info"
          leftIcon={{ name: 'information-circle' }}
        />

        <Case
          title="2. Soft, every tone"
          expected="Six banners with a light tone background, dark text and 12 pt corners."
        />
        {TONES.map(tone => (
          <Item key={tone} marginBottom={8}>
            <Alert
              size="full"
              testID={`alert-case-2-${tone}`}
              appearance="soft"
              tone={tone}
              text={`Soft ${tone} banner`}
            />
          </Item>
        ))}

        <Case
          title="3. Solid with a title"
          expected="Strong tone background, bold title above the message, contrasting text."
        />
        <Alert
          size="full"
          testID="alert-case-3"
          appearance="solid"
          tone="danger"
          leftIcon={{ name: 'warning-error' }}
          title="Payment failed"
          text="Your card was declined."
        />

        <Case
          title="4. Title, action and close"
          expected="Action text under the message, X in the corner. Tapping the action updates the line below and keeps the banner. Tapping X fades it out."
        />
        <Label variant="white" fontSize="xs">{`Last action: ${lastPressed}`}</Label>
        {fullVisible ? (
          <Alert
            size="full"
            testID="alert-case-4"
            appearance="soft"
            tone="info"
            leftIcon={{ name: 'information-circle' }}
            title="Update available"
            text="A new version is ready to install."
            action={{ text: 'Update now', onPress: () => setLastPressed('update') }}
            onClose={() => setFullVisible(false)}
          />
        ) : (
          <Button variant="primary" onPress={() => setFullVisible(true)}>
            Show again
          </Button>
        )}

        <Case
          title="5. Auto-dismiss"
          expected="Banner fades out after 4 s. With VoiceOver or TalkBack on it stays; turning it off starts the 4 s again."
        />
        {autoVisible ? (
          <Alert
            size="full"
            testID="alert-case-5"
            appearance="soft"
            tone="success"
            text="Profile saved"
            onClose={() => setAutoVisible(false)}
            autoDismissMs={4000}
          />
        ) : (
          <Button variant="primary" onPress={() => setAutoVisible(true)}>
            Show again
          </Button>
        )}

        <Case
          title="6. Announce"
          expected="With a screen reader on, tapping the button reads 'Heads up. Check your connection.' once."
        />
        {announceVisible ? (
          <Alert
            size="full"
            testID="alert-case-6"
            appearance="solid"
            tone="warning"
            title="Heads up"
            text="Check your connection."
            announce
            onClose={() => setAnnounceVisible(false)}
          />
        ) : (
          <Button variant="primary" onPress={() => setAnnounceVisible(true)}>
            Show announced alert
          </Button>
        )}

        <Item marginBottom={80} />
      </Content>
    </Container>
  );
}
