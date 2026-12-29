---
sidebar_position: 5
title: Testing
description: "Test React Native screens built with Rott UI using Jest and React Native Testing Library, with mocks and snapshot tests."
---

# Testing

Learn how to test components built with Rott UI using Jest and React Native Testing Library.

## Setup

Rott UI components work seamlessly with React Native Testing Library.

### Install Dependencies

```bash npm2yarn
npm install --save-dev @testing-library/react-native @testing-library/jest-native
```

### Jest Configuration

```js title="jest.config.js"
module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@tansuk/rott-ui)/)',
  ],
};
```

### Fake Timers on Node 20 {#fake-timers-on-node-20}

Add this guard to a file in `setupFilesAfterEnv` if your tests run on Node 20 and one of them goes
from `jest.useFakeTimers()` back to real timers; without it the run can hang.

```js title="jest.setup.js"
const clearRealImmediate = global.clearImmediate;

global.clearImmediate = (immediate) => {
  // Only a real handle has this field; one of the fake clock does not.
  if (immediate?._onImmediate) clearRealImmediate(immediate);
};
```

React Native's `StatusBar`, which every `Container` renders, keeps a `setImmediate` handle and clears
it later. On Node 20, clearing a handle that the fake clock made stops every later `setImmediate`. A
mock of `react-native-edge-to-edge` kept the `Container` away from that code. Node 24 does not need
the guard.

## Testing Components

### Button Tests

```tsx
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '@tansuk/rott-ui';

describe('Button', () => {
  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button variant="primary" onPress={onPress}>
        Click Me
      </Button>
    );

    fireEvent.press(getByText('Click Me'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button variant="primary" disabled onPress={onPress}>
        Click Me
      </Button>
    );

    fireEvent.press(getByText('Click Me'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows loading state', () => {
    const { getByText } = render(
      <Button variant="primary" isLoading loadingText="Loading...">
        Submit
      </Button>
    );

    expect(getByText('Loading...')).toBeTruthy();
  });
});
```

### Input Tests

```tsx
import { render, fireEvent } from '@testing-library/react-native';
import { Input } from '@tansuk/rott-ui';

describe('Input', () => {
  it('updates value on text change', () => {
    const onChangeText = jest.fn();
    const { getByPlaceholderText } = render(
      <Input
        name="email"
        type="email"
        placeholder="Email"
        onChangeText={onChangeText}
      />
    );

    const input = getByPlaceholderText('Email');
    fireEvent.changeText(input, 'test@example.com');
    
    expect(onChangeText).toHaveBeenCalledWith('test@example.com');
  });

  it('shows error message when provided', () => {
    const { getByText } = render(
      <Input
        name="email"
        type="email"
        errorMessage="Invalid email"
        touched
        onBlur={() => {}}
      />
    );

    expect(getByText('Invalid email')).toBeTruthy();
  });
});
```

### Form Tests

```tsx
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';

const LoginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid').required('Required'),
  password: Yup.string().min(8, 'Too short').required('Required'),
});

describe('LoginForm', () => {
  it('validates form on submit', async () => {
    const onSubmit = jest.fn();
    const { getByPlaceholderText, getByText } = render(
      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={LoginSchema}
        onSubmit={onSubmit}
      >
        {({ handleChange, handleSubmit, errors }) => (
          <>
            <Input
              name="email"
              type="email"
              placeholder="Email"
              onChangeText={handleChange('email')}
            />
            <Input
              name="password"
              type="password"
              placeholder="Password"
              onChangeText={handleChange('password')}
            />
            <Button onPress={handleSubmit}>Submit</Button>
          </>
        )}
      </Formik>
    );

    fireEvent.press(getByText('Submit'));

    await waitFor(() => {
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });
});
```

## Mocking

### Mock RottProvider

```tsx
import { RottProvider } from '@tansuk/rott-ui';

const wrapper = ({ children }) => (
  <RottProvider>{children}</RottProvider>
);

const { getByText } = render(<MyComponent />, { wrapper });
```

### Mock Navigation

```tsx
const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
};

<MyScreen navigation={mockNavigation} />
```

## Toasts {#toasts}

A toast with `onPress`, and a mock of `AccessibilityInfo` of your own, need a little care; see
[Notification](../components/notification.md#jest-tests).

## Snapshot Testing

```tsx
import { render } from '@testing-library/react-native';

it('matches snapshot', () => {
  const { toJSON } = render(
    <Button variant="primary">Click Me</Button>
  );
  
  expect(toJSON()).toMatchSnapshot();
});
```

## Screen Reader Names

Rott UI names its controls for screen readers and hides decoration from them (see the
[Accessibility Guide](/docs/guides/accessibility#names-for-screen-readers)). Tests may notice this:

- A control that only your app can name may print a `[rott-ui]` warning. Give the control a name.
- React Native Testing Library hides elements that are hidden from screen readers. A decorative
  icon, the lock of a disabled field, the check box of a selectable row and a scrim that closes
  nothing are found only by `testID`, with `{includeHiddenElements: true}`.
- An open sheet whose outside tap closes it has an element named "Close", the scrim. A query for
  the label or name "Close" can find two elements when the sheet has your own Close button too.
- A `Header` `rightIcon` with `onPress` beside a `rightElement` draws nothing, and is hidden from
  screen readers.
- Snapshots of screens with library inputs change: new `accessibilityLabel`, role and hidden props.

```tsx
it('draws the decorative icon', () => {
  const { getByTestId } = render(
    <Input name="user" type="default" label="User" leftIcon={{ name: 'user' }} />
  );

  expect(getByTestId('input-field-left-icon', { includeHiddenElements: true })).toBeTruthy();
});
```

To check for the warnings, spy on `console.warn`. Each text is logged once, so a second render of the
same control in the same test file does not log it again.

```tsx
it('warns about a button without a name', () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

  render(<Button circle leftIcon={{ name: 'remove' }} />);

  expect(warn).toHaveBeenCalledWith(expect.stringContaining('[rott-ui] Button:'));
  warn.mockRestore();
});
```

## Best Practices

### Do's ✅

- Test user interactions, not implementation
- Use `testID` for complex queries
- Test error states and edge cases
- Mock external dependencies
- Use snapshot tests sparingly

### Don'ts ❌

- Don't test implementation details
- Don't forget to test accessibility
- Don't skip error scenarios
- Don't over-rely on snapshots

## Related

- [Accessibility Guide](/docs/guides/accessibility)
- [Forms Guide](/docs/guides/forms)
