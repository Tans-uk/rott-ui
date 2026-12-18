import React, { useState } from 'react';

import { Dimensions } from 'react-native';

import { Avatar, Item, Label, Skeleton, themeConfig } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface SkeletonState {
  show: boolean;
  animation: boolean;
}

/** The row the skeletons stand in for, and their sizes. Skeleton takes numbers only. */
const ROW = { width: 300, height: 84 } as const;
const AVATAR = { width: 48, height: 48, radius: 24 } as const;
const LINES = [
  { width: 168, height: 16, radius: 4 },
  { width: 104, height: 14, radius: 4 },
] as const;

/**
 * A row of the Inbox: grey shapes while it loads, the person and the line once it has. The
 * library keeps the shapes still when the phone asks for less motion.
 */
function SkeletonPreview({ show, animation }: SkeletonState) {
  // Written only when the shimmer is off, as the code writes it.
  const still = animation ? {} : { noAnimation: true };

  return (
    <Item
      flex={0}
      row
      alignItemsCenter
      gap={12}
      width={ROW.width}
      height={ROW.height}
      paddingHorizontal={16}
      borderRadius={12}
      backgroundColor="white"
    >
      {show ? (
        <>
          <Skeleton show {...AVATAR} {...still} />
          <Item flex={0} gap={8}>
            {LINES.map(line => (
              <Skeleton key={line.width} show {...line} {...still} />
            ))}
          </Item>
        </>
      ) : (
        <>
          <Avatar name="Jonas Okafor" tone="warning" size={AVATAR.width} />
          <Item flex={0} gap={2}>
            <Label
              flex={0}
              variant="grey-900"
              fontSize={16}
              fontFamily="semiBold"
            >
              Jonas Okafor
            </Label>
            <Label flex={0} variant="neutral-alpha-900" fontSize={14}>
              Paid you back
            </Label>
          </Item>
        </>
      )}
    </Item>
  );
}

const shape = (
  { width, height, radius }: { width: number; height: number; radius: number },
  animation: boolean,
  indent: string,
) =>
  `${indent}<Skeleton show width={${width}} height={${height}} radius={${radius}}${
    animation ? '' : ' noAnimation'
  } />`;

const codeOf = ({ show, animation }: SkeletonState) =>
  [
    `const loading = ${show};`,
    '',
    'return (',
    '  <Item',
    '    flex={0}',
    '    row',
    '    alignItemsCenter',
    '    gap={12}',
    `    width={${ROW.width}}`,
    `    height={${ROW.height}}`,
    '    paddingHorizontal={16}',
    '    borderRadius={12}',
    '    backgroundColor="white"',
    '  >',
    '    {loading ? (',
    '      <>',
    shape(AVATAR, animation, '        '),
    '        <Item flex={0} gap={8}>',
    ...LINES.map(line => shape(line, animation, '          ')),
    '        </Item>',
    '      </>',
    '    ) : (',
    '      <>',
    `        <Avatar name="Jonas Okafor" tone="warning" size={${AVATAR.width}} />`,
    '        <Item flex={0} gap={2}>',
    '          <Label flex={0} variant="grey-900" fontSize={16} fontFamily="semiBold">',
    '            Jonas Okafor',
    '          </Label>',
    '          <Label flex={0} variant="neutral-alpha-900" fontSize={14}>',
    '            Paid you back',
    '          </Label>',
    '        </Item>',
    '      </>',
    '    )}',
    '  </Item>',
    ');',
  ].join('\n');

/**
 * A width measured on the screen, for Skeleton. Skeleton takes numbers only, and scales each one by
 * the window's width over the reference device's, as every component scales sizes; a measured
 * width is in points already, so that scale is divided out first. Otherwise the shapes are too
 * wide on a phone wider than the reference (about 10% on a 430-point phone) and cross the card.
 */
const unscaled = (points: number) =>
  (points * themeConfig.referenceDevice.width) / Dimensions.get('window').width;

/**
 * Two product cards loading side by side. Skeleton takes no percentages, so each card measures
 * its column and sizes its shapes from it.
 */
function ProductCardColumn({ lines }: { lines: [number, number] }) {
  const [width, setWidth] = useState(0);

  return (
    <Item
      testID="product-card-column"
      flex={1}
      gap={8}
      onLayout={event => setWidth(Math.floor(event.nativeEvent.layout.width))}
    >
      {width > 0 && (
        <>
          <Skeleton show width={unscaled(width)} height={84} radius={12} />
          <Skeleton
            show
            width={unscaled(Math.floor(width * lines[0]))}
            height={14}
          />
          <Skeleton
            show
            width={unscaled(Math.floor(width * lines[1]))}
            height={14}
          />
        </>
      )}
    </Item>
  );
}

function AProductCard() {
  return (
    <Item
      flex={0}
      row
      gap={12}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading products"
      accessibilityState={{ busy: true }}
    >
      <ProductCardColumn lines={[0.8, 0.4]} />
      <ProductCardColumn lines={[0.64, 0.44]} />
    </Item>
  );
}

export const skeletonPage: ComponentPage<SkeletonState> = {
  name: 'Skeleton',
  category: 'Display',
  docs: 'skeleton',
  summary: 'Holds the shape of content while it loads.',
  keywords: ['loading', 'placeholder', 'shimmer'],
  tile: {
    span: 2,
    tone: 'grey-900',
    // Still in the tile: the gallery is no place for a shimmer that never ends.
    render: () => (
      <Item flex={0} row alignItemsCenter gap={12}>
        <Skeleton show width={56} height={56} radius={28} noAnimation />
        <Item flex={0} gap={10}>
          <Skeleton show width={104} height={14} radius={7} noAnimation />
          <Skeleton show width={70} height={14} radius={7} noAnimation />
        </Item>
      </Item>
    ),
  },
  initial: { show: true, animation: true },
  controls: [
    {
      label: 'show',
      key: 'show',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
    {
      label: 'animation',
      key: 'animation',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <SkeletonPreview {...state} />,
  code: codeOf,
  examples: [
    { title: 'A product card', render: () => <AProductCard /> },
    {
      title: 'While a list refreshes',
      render: () => (
        <Label flex={0} variant="grey-900" fontSize={15}>
          Press refresh in Inbox to see rows load.
        </Label>
      ),
      open: { label: 'Open Inbox', screen: 'Inbox' },
    },
  ],
};
