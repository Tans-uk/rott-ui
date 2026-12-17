import React from 'react';

import { Item } from '@tansuk/rott-ui';

import { DogFace, type DogMood } from '../../../art/DogFace';

/** How the dog looks on each step: watching, looking away while the code is typed, glad. */
const moods: DogMood[] = ['calm', 'asleep', 'happy'];

/**
 * The first half of Sign in: the dog on the coat's dark colour, under the step header. His head is
 * the colour of the band, so only his ears and markings show, as on the canvas. Decoration only.
 */
export function SignInDog({ step }: { step: number }) {
  return (
    <Item
      flex={0}
      alignItemsCenter
      paddingTop={4}
      paddingBottom={12}
      backgroundColor="grey-800"
    >
      {/* Fills the gap the scroll view shows when it is pulled down past the top. */}
      <Item
        absolute
        top={-600}
        left={0}
        right={0}
        height={600}
        backgroundColor="grey-800"
      />
      <DogFace width={220} head={false} mood={moods[step - 1] ?? 'happy'} />
    </Item>
  );
}
