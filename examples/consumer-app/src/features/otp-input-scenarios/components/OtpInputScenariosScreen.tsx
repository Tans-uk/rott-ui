import React, { useState } from 'react';

import { Button, Container, Content, Input, Item, Label } from '@tansuk/rott-ui';

/**
 * Device check for <Input type="otp" />. Each case states the expected result under its heading.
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

export default function OtpInputScenariosScreen() {
  const [value1, setValue1] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const [value2, setValue2] = useState('');
  const [value3, setValue3] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [value4, setValue4] = useState('');
  const [value8, setValue8] = useState('');

  const onComplete = (value: string) => {
    const line = `complete: ${value}`;
    // eslint-disable-next-line no-console
    console.log(`[otp] ${line}`);
    setLog(prev => [line, ...prev].slice(0, 8));
  };

  return (
    <Container>
      <Content flex={1} scrollEnabled paddingHorizontal={16}>
        <Case
          title="1. Default 6 digits, controlled"
          expected="boxes fill left to right, tapping any box puts the caret at the end, completing logs once."
        />
        <Input
          testID="otp-case-1"
          name="otp1"
          type="otp"
          value={value1}
          onChangeText={setValue1}
          onComplete={onComplete}
        />
        <Label variant="grey-200" fontSize="xs">
          {`Value: "${value1}"`}
        </Label>
        <Label variant="grey-200" fontSize="xs">
          {log.length ? log.join('\n') : 'Log: (empty)'}
        </Label>
        <Item marginTop={8}>
          <Button
            variant="primary"
            testID="otp-case-1-set"
            onPress={() => setValue1('123456')}
          >
            Set 123456 programmatically
          </Button>
          <Label variant="grey-200" fontSize="xs">
            Expected: onComplete does NOT fire.
          </Label>
        </Item>

        <Case title="2. Alphanumeric, length 4" expected="letters uppercase." />
        <Input
          testID="otp-case-2"
          name="otp2"
          type="otp"
          label="Voucher code"
          length={4}
          characters="alphanumeric"
          value={value2}
          onChangeText={setValue2}
        />

        <Case title="3. secureTextEntry" expected="● in filled boxes." />
        <Input
          testID="otp-case-3"
          name="otp3"
          type="otp"
          secureTextEntry
          value={value3}
          onChangeText={setValue3}
        />

        <Case
          title="4. Error"
          expected="red boxes; message only on the first."
        />
        <Input
          testID="otp-case-4"
          name="otp4"
          type="otp"
          errorMessage={error}
          value={value4}
          onChangeText={text => {
            setValue4(text);
            setError(undefined);
          }}
        />
        <Item marginTop={8}>
          <Button
            variant="primary"
            testID="otp-case-4-set-error"
            onPress={() => setError('Wrong code')}
          >
            Set error
          </Button>
        </Item>
        <Item marginTop={8}>
          <Input testID="otp-case-4b" name="otp4b" type="otp" hasError />
        </Item>

        <Case
          title="5. Sizing"
          expected="fixed-size centred boxes."
        />
        <Input
          testID="otp-case-5"
          name="otp5"
          type="otp"
          cellWidth={44}
          cellGap={12}
          cellAlign="center"
        />

        <Case
          title="6. Disabled with value 12"
          expected="dimmed once (readable), not focusable."
        />
        <Input
          testID="otp-case-6"
          name="otp6"
          type="otp"
          disabled
          value="12"
        />

        <Case
          title="7. blurOnComplete"
          expected="keyboard closes on the 6th digit."
        />
        <Input testID="otp-case-7" name="otp7" type="otp" blurOnComplete />

        <Case
          title="8. Centred parent (cells at minimum width)"
          expected="the first tap on any box, or between boxes, opens the keyboard."
        />
        <Content noPadding scrollEnabled={false} alignItemsCenter gap={20}>
          <Input
            testID="otp-case-8"
            name="otp8"
            type="otp"
            value={value8}
            onChangeText={setValue8}
          />
        </Content>

        <Item marginBottom={96} />
      </Content>
    </Container>
  );
}
