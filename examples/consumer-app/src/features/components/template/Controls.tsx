import React from 'react';

import { Item, Label } from '@tansuk/rott-ui';

import { EdgeChips } from '../../../ui/EdgeChips';
import type { Control } from '../types';

interface ControlsProps<State extends object> {
  controls: Control<State>[];
  state: State;
  set: (next: Partial<State>) => void;
}

/**
 * The controls of a page, one row of chips each, under its label. A chip stands for a value by
 * its place in the list, so any value can be a control's, not only text and numbers.
 */
export function Controls<State extends object>({
  controls,
  state,
  set,
}: ControlsProps<State>) {
  return (
    <Item testID="page-controls" flex={0} gap={8}>
      {controls.map(control => {
        const key = String(control.key);
        const values = control.values as readonly unknown[];
        const name = control.name as ((value: unknown) => string) | undefined;
        const chosen = values.indexOf(state[control.key]);

        return (
          <Item key={key} flex={0} gap={2}>
            <Label
              flex={0}
              variant="neutral-alpha-900"
              fontSize={14}
              fontFamily="semiBold"
            >
              {control.label}
            </Label>
            <EdgeChips
              testID={`control-${key}`}
              accessibilityLabel={control.label}
              size="sm"
              items={values.map((value, index) => ({
                value: index,
                label: name ? name(value) : String(value),
              }))}
              value={chosen}
              onChange={index =>
                set({ [control.key]: values[index] } as Partial<State>)
              }
            />
          </Item>
        );
      })}
    </Item>
  );
}
