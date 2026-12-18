import { useState } from 'react';

import {
  Button,
  Container,
  Content,
  Header,
  Image,
  Input,
  Item,
  Label,
} from '@tansuk/rott-ui';

export default function EntryScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <Container noPadding>
      <Header title="Sign in" />

      <Content flex={1} scrollEnabled paddingHorizontal={24} backgroundColor="white">
        <Item alignItemsCenter marginTop={24} marginBottom={24}>
          <Image name="rott-happy" width={160} height={160} />
        </Item>

        <Input
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
        />

        <Input
          name="password"
          type="password"
          label="Password"
          placeholder="Şifreni mi unuttun? İğdır, çığ, gömüş"
          value={password}
          onChangeText={setPassword}
          marginTop={16}
        />

        <Label variant="grey-900" fontSize="xs" marginTop={8}>
          Şifreni mi unuttun? İğdır, çığ, gömüş
        </Label>

        <Button
          testID="login-button-test-id"
          size="full"
          variant="primary"
          fontSize="lg"
          marginTop={24}
          rightIcon={{ name: 'paw', mode: 'fill', noStroke: true }}
          onPress={() => {}}
        >
          Sign in
        </Button>
      </Content>
    </Container>
  );
}
