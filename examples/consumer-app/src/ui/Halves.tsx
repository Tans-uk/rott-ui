import React, { type ReactNode } from 'react';

/**
 * The two halves of a screen that belong together. Today they stand one under the other; this is
 * the one place that will place them side by side on a two-screen phone. Each half must work on
 * its own: no half reads the other's state or the window size.
 */
export function Halves({
  first,
  second,
}: {
  first: ReactNode;
  second: ReactNode;
}) {
  return (
    <>
      {first}
      {second}
    </>
  );
}
