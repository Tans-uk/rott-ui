import React from 'react';

import { StyleSheet } from 'react-native';

import { ImageBackground, Item, Label } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface ImageBackgroundState {
  overlay: boolean;
}

/** Hills at dusk, a picture bundled with the app. */
const hills = require('../../../assets/images/hills.png');

/** The preview's height. */
const HEIGHT = 200;
const OVERLAY = 'neutral-alpha-400';

const styles = StyleSheet.create({
  // ImageBackground grows to fill its parent (`flex: 1`), so the parent gives it its size: a
  // height in its own style would give way to that flex in a screen's column.
  fill: { width: '100%', height: '100%' },
});

const codeOf = ({ overlay }: ImageBackgroundState) =>
  [
    `<Item width="100%" height={${HEIGHT}}>`,
    "  <ImageBackground source={hills} style={{width: '100%', height: '100%'}}>",
    '    <Item',
    '      flex={1}',
    '      justifyContentFlexEnd',
    '      paddingHorizontal={20}',
    '      paddingVertical={18}',
    ...(overlay ? [`      backgroundColor="${OVERLAY}"`] : []),
    '    >',
    '      <Label flex={0} variant="white" fontSize={24} fontFamily="bold">',
    '        Weekend trails',
    '      </Label>',
    '      <Label flex={0} variant="white" fontSize={14}>',
    '        Six walks under an hour',
    '      </Label>',
    '    </Item>',
    '  </ImageBackground>',
    '</Item>',
  ].join('\n');

/** The picture with its words, and, with the overlay on, a see-through dark layer between them. */
function ImageBackgroundPreview({ overlay }: ImageBackgroundState) {
  return (
    <Item width="100%" height={HEIGHT}>
      <ImageBackground source={hills} style={styles.fill}>
        <Item
          flex={1}
          justifyContentFlexEnd
          paddingHorizontal={20}
          paddingVertical={18}
          backgroundColor={overlay ? OVERLAY : undefined}
        >
          <Label flex={0} variant="white" fontSize={24} fontFamily="bold">
            Weekend trails
          </Label>
          <Label flex={0} variant="white" fontSize={14}>
            Six walks under an hour
          </Label>
        </Item>
      </ImageBackground>
    </Item>
  );
}

/** A card drawn on the picture: the words at its corners, over a dark layer. */
function PaymentCard() {
  return (
    <Item height={176} borderRadius={16} overflowHidden>
      <ImageBackground source={hills} style={styles.fill}>
        <Item
          flex={1}
          justifyContentSpaceBetween
          paddingHorizontal={20}
          paddingVertical={18}
          backgroundColor={OVERLAY}
        >
          <Label flex={0} variant="white" fontSize={16} fontFamily="bold">
            Everyday
          </Label>
          <Item gap={4}>
            <Label flex={0} variant="white" fontSize={20} fontFamily="semiBold">
              •••• 4821
            </Label>
            <Label flex={0} variant="white" fontSize={14}>
              Mara Lindqvist
            </Label>
          </Item>
        </Item>
      </ImageBackground>
    </Item>
  );
}

export const imageBackgroundPage: ComponentPage<ImageBackgroundState> = {
  name: 'ImageBackground',
  category: 'Data & utility',
  docs: 'image-background',
  summary: 'Puts content on top of a picture.',
  keywords: ['picture', 'hero', 'cover'],
  tile: {
    span: 2,
    tone: 'grey-900',
    render: () => <ImageBackground source={hills} style={styles.fill} />,
  },
  initial: { overlay: true },
  controls: [
    {
      label: 'dark overlay',
      key: 'overlay',
      values: [true, false],
      name: on => (on ? 'on' : 'off'),
    },
  ],
  preview: state => <ImageBackgroundPreview {...state} />,
  code: codeOf,
  setup: "declare const hills: import('react-native').ImageSourcePropType;",
  examples: [
    {
      title: 'Centred content',
      render: () => (
        <Item height={130} borderRadius={12} overflowHidden>
          <ImageBackground source={hills} style={styles.fill}>
            <Item
              flex={1}
              justifyContentCenter
              alignItemsCenter
              backgroundColor={OVERLAY}
            >
              <Label flex={0} variant="white" fontSize={18} fontFamily="bold">
                Good evening
              </Label>
            </Item>
          </ImageBackground>
        </Item>
      ),
    },
    {
      title: 'As a payment card',
      // Cards draws its card with the dog's markings, not on a picture: no screen to open.
      render: () => <PaymentCard />,
    },
  ],
};
