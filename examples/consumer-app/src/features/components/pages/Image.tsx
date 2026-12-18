import React from 'react';

import { Image, Item, Label } from '@tansuk/rott-ui';

import type { ComponentPage } from '../types';

interface ImageState {
  resizeMode: 'cover' | 'contain';
  borderRadius: 0 | 12 | 40;
}

/**
 * A wide frame for a square picture, so `cover` and `contain` look different: `cover` fills the
 * frame and crops, `contain` shows all of it with the white background beside it.
 */
const FRAME = { name: 'rott-happy', width: 260, height: 164 } as const;

/** The four pictures the library bundles, each by the name it is registered under. */
const BUNDLED = [
  'rott-happy',
  'rott-curious',
  'rott-sad',
  'rott-asleep',
] as const;

/**
 * Every bundled picture with its name under it, two to a row. The caption names the picture for a
 * screen reader; a label on the picture too would read the name twice.
 */
function BundledImages() {
  return (
    <Item flex={0} row flexWrap="wrap" justifyContentSpaceBetween gap={12}>
      {BUNDLED.map(name => (
        <Item key={name} flex={0} alignItemsCenter gap={6}>
          <Image name={name} width={112} height={112} />
          <Label flex={0} variant="grey-900" fontSize={13}>
            {name}
          </Label>
        </Item>
      ))}
    </Item>
  );
}

export const imagePage: ComponentPage<ImageState> = {
  name: 'Image',
  category: 'Display',
  docs: 'image',
  summary: 'Bundled images by name, or any source you pass.',
  keywords: ['picture', 'photo', 'illustration'],
  tile: {
    span: 1,
    tone: 'grey-900',
    render: () => <Image name="rott-curious" width={104} height={104} />,
  },
  initial: { resizeMode: 'cover', borderRadius: 12 },
  controls: [
    { label: 'resizeMode', key: 'resizeMode', values: ['cover', 'contain'] },
    { label: 'borderRadius', key: 'borderRadius', values: [0, 12, 40] },
  ],
  preview: ({ resizeMode, borderRadius }) => (
    <Image
      name={FRAME.name}
      width={FRAME.width}
      height={FRAME.height}
      resizeMode={resizeMode}
      borderRadius={borderRadius}
      backgroundColor="white"
    />
  ),
  code: ({ resizeMode, borderRadius }) =>
    [
      '<Image',
      `  name="${FRAME.name}"`,
      `  width={${FRAME.width}}`,
      `  height={${FRAME.height}}`,
      `  resizeMode="${resizeMode}"`,
      `  borderRadius={${borderRadius}}`,
      '  backgroundColor="white"',
      '/>',
    ].join('\n'),
  examples: [{ title: 'Bundled images', render: () => <BundledImages /> }],
};
