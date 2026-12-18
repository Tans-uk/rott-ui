import React, { useState } from 'react';

import {
  Badge,
  Button,
  Container,
  Content,
  Item,
  Label,
  Pressable,
  Toggle,
  defaultThemeConfig,
  themeConfig,
  type Variant,
} from '@tansuk/rott-ui';

import { DogFace } from '../../art/DogFace';
import { useOpen } from '../../navigation/useOpen';
import { coatColors, coatNames, type CoatName } from '../../theme/coats';
import { useCoat } from '../../theme/CoatProvider';
import { CodeBlock } from '../../ui/CodeBlock';
import { Halves } from '../../ui/Halves';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { useLargeText } from '../../ui/useLargeText';
import { rottConfigCode } from './rottConfigCode';

/** One coat to pick: a swatch in that coat's own colours, whatever the current coat is. */
function CoatButton({
  name,
  picked,
  onPick,
}: {
  name: CoatName;
  picked: boolean;
  onPick(): void;
}) {
  const colors = coatColors(name);
  const dot = (
    <Item
      flex={0}
      width={18}
      height={12}
      borderRadius={9}
      backgroundColor={colors.secondary}
    />
  );

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={name}
      accessibilityState={{ checked: picked }}
      onPress={onPick}
      minHeight={60}
      paddingVertical={10}
      gap={8}
      borderRadius={16}
      borderWidth={2}
      borderColor={picked ? 'white' : 'neutral-grey-alpha-200'}
      backgroundColor={colors['grey-900']}
      alignItemsCenter
      justifyContentCenter
    >
      <Item flex={0} row gap={6}>
        {dot}
        {dot}
      </Item>
      {/* One line: shrunk a little where it would break, never broken inside the name. */}
      <Label
        flex={0}
        variant="white"
        fontSize={12}
        fontFamily="bold"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        paddingHorizontal={4}
      >
        {name}
      </Label>
    </Pressable>
  );
}

/** The coats in rows: four in one, or two by two with large text so the names stay whole. */
const rowsOf = <T,>(items: readonly T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  );

function CoatPicker() {
  const { coat, setCoat } = useCoat();
  const large = useLargeText();

  return (
    <ScreenHeader title="Pick a coat">
      <Item flex={0} alignItemsCenter marginTop={2} marginBottom={14}>
        <DogFace width={250} head={false} />
      </Item>
      <Item
        flex={0}
        gap={8}
        accessibilityRole="radiogroup"
        accessibilityLabel="Coat"
      >
        {rowsOf(coatNames, large ? 2 : 4).map(row => (
          <Item key={row.join()} testID="coat-row" flex={0} row gap={8}>
            {row.map(name => (
              <CoatButton
                key={name}
                name={name}
                picked={name === coat}
                onPick={() => setCoat(name)}
              />
            ))}
          </Item>
        ))}
      </Item>
    </ScreenHeader>
  );
}

/** A few components, so the coat shows on real ones. */
function Samples() {
  const [on, setOn] = useState(true);

  return (
    <Item flex={0} row alignItemsCenter gap={12}>
      <Button variant="primary" accessibilityLabel="Button">
        Button
      </Button>
      <Toggle
        isOn={on}
        onToggleChange={setOn}
        accessibilityLabel="Sample switch"
        // The track is 32 points high; this makes the target 48.
        hitSlop={8}
      />
      {/* Badge keeps to the top of its row by itself; this centres it. */}
      <Item flex={0} justifyContentCenter>
        <Badge label="Badge" tone="primary" size="md" />
      </Item>
    </Item>
  );
}

function Tones() {
  // The library's six tones, as the current coat sets them; the app's own tone is left out. Each
  // slot names a theme colour; the type of a slot is a plain string.
  const tones = Object.entries(themeConfig.tones ?? {})
    .filter(([name]) => name in defaultThemeConfig.tones)
    .map(
      ([name, slots]) =>
        [name, slots as Record<keyof typeof slots, Variant>] as const,
    );

  return (
    <Item flex={0} gap={14}>
      <Label
        flex={0}
        variant="grey-900"
        fontFamily="display"
        fontSize={24}
        accessibilityRole="header"
      >
        Tones
      </Label>
      <Item flex={0} borderRadius={20} overflowHidden>
        {tones.map(([name, slots]) => (
          <Item key={name} flex={0} row height={50}>
            <Item
              flex={2}
              justifyContentCenter
              paddingHorizontal={18}
              testID={`tone-${name}-soft`}
              backgroundColor={slots.background}
            >
              <Label
                flex={0}
                variant={slots.foreground}
                fontFamily="bold"
                fontSize={15}
              >
                {name}
              </Label>
            </Item>
            <Item
              flex={1}
              justifyContentCenter
              alignItemsCenter
              testID={`tone-${name}-solid`}
              backgroundColor={slots.solidBackground}
            >
              <Label
                flex={0}
                variant={slots.solidForeground}
                fontFamily="bold"
                fontSize={15}
              >
                solid
              </Label>
            </Item>
          </Item>
        ))}
      </Item>
    </Item>
  );
}

/**
 * Theme: pick one of four coats and the whole app takes its colours. Below, sample components, the
 * rott.config.ts for the coat, the six tones, and the way to the library checks. English only.
 */
export function ThemeScreen() {
  const { coat } = useCoat();
  const open = useOpen();

  return (
    // The Container gives the strip under the status bar the colour of the header.
    <Container noPadding backgroundColor="grey-900">
      <Content flex={1} scrollEnabled noPadding backgroundColor="white">
        <Halves
          first={
            <>
              <CoatPicker />
              <Item flex={0} paddingHorizontal={16} paddingTop={20}>
                <Samples />
              </Item>
            </>
          }
          second={
            <Item
              flex={0}
              gap={14}
              paddingHorizontal={16}
              paddingTop={14}
              paddingBottom={28}
            >
              <CodeBlock code={rottConfigCode(coat)} />
              <Tones />
              <Item flex={0} marginTop={10}>
                <Button variant="primary" onPress={() => open('Checks')}>
                  Library checks
                </Button>
              </Item>
            </Item>
          }
        />
      </Content>
    </Container>
  );
}
