import { screen } from '@testing-library/react-native';

/** The area around an open sheet, which the library names "Close" too: a tap on it closes. */
const AROUND = 'outside-tap-area-test-id';

/** The one button of that name in an open sheet, not the area around the sheet. */
export function sheetButton(name: string) {
  const [button, ...others] = screen
    .getAllByRole('button', { name })
    .filter(node => node.props.testID !== AROUND);
  if (!button || others.length > 0) {
    throw new Error(`expected one "${name}" button in the sheet`);
  }

  return button;
}
