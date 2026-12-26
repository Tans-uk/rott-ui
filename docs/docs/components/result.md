---
sidebar_position: 6
title: Result
description: "ResultScreen shows the outcome of an operation on a full React Native screen with an image, title, text and actions."
---

# Result

`ResultScreen` is a full screen that shows the outcome of an operation, with an image, a title, a description and action buttons.

## Features

- ✅ A bundled image or one of your own
- 📝 Title and description
- 🔘 Action buttons
- 🧭 Works as a navigation screen

## Basic Usage

```tsx
import { ResultScreen } from '@tansuk/rott-ui';

<ResultScreen
  route={{
    params: {
      state: 'rott-happy',
      header: 'Payment',
      title: 'Success',
      description: 'Your payment was processed successfully',
      actions: [
        {
          title: 'Done',
          variant: 'primary',
          action: () => navigation.navigate('Home'),
        },
      ],
    },
  }}
/>
```

`ResultScreen` reads everything from `route.params`, so it takes no other props.

## As a Navigation Screen

Register it in your navigator, then pass the content as route params:

```tsx
import { ResultScreen } from '@tansuk/rott-ui';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Result" component={ResultScreen} />
    </Stack.Navigator>
  );
}
```

```tsx
import type { ResultScreenParamModel } from '@tansuk/rott-ui';

const params: ResultScreenParamModel = {
  state: 'rott-happy',
  title: 'Payment Successful',
  description: 'Your order has been confirmed',
  actions: [
    { title: 'View Order', variant: 'primary', action: viewOrder },
    { title: 'Continue Shopping', variant: 'secondary-outline', action: continueShopping },
  ],
};

navigation.navigate('Result', params);
```

`actions` holds functions, which React Navigation reports as non-serializable params in development. To avoid that, render `ResultScreen` from a screen of your own and build `route` there, as in [Basic Usage](#basic-usage).

## States

`state` is the name of the image to show. Use one of the four [bundled images](/docs/components/image#bundled-images), or one of your own from [`rott.config`](/docs/theming/rott-config#asset-auto-discovery):

```tsx
<ResultScreen route={{ params: { state: 'rott-happy', title: 'Success', description: 'Operation completed' } }} />
<ResultScreen route={{ params: { state: 'rott-sad', title: 'Error', description: 'Something went wrong' } }} />
<ResultScreen route={{ params: { state: 'rott-curious', title: 'Warning', description: 'Please review' } }} />
<ResultScreen route={{ params: { state: 'rott-asleep', title: 'Nothing yet', description: 'Check back later' } }} />
```

The bundled images are not registered with an [empty `rott.config`](/docs/theming/rott-config#empty-config); `Image` then logs a warning in development and the screen shows no picture.

## Props

| Prop | Type | Description |
|------|------|-------------|
| `route` | `{ params: ResultScreenParamModel }` | **Required** - The navigation route; only `params` is read |

### ResultScreenParamModel

| Param | Type | Description |
|------|------|-------------|
| `state` | `ImageTypes` | **Required** - Image name, for example `'rott-happy'` |
| `header` | `string` | Title in the header bar |
| `title` | `string` | Result title |
| `description` | `string` | Result description |
| `actions` | `ResultActionModel[]` | Action buttons, stacked at the bottom |

### ResultActionModel

| Prop | Type | Description |
|------|------|-------------|
| `title` | `string` | **Required** - Button text |
| `action` | `() => void` | **Required** - Called when the button is pressed |
| `variant` | `Variant` | Button variant. Default `'primary'` |
| `name` | `string` | Accepted by the type; `ResultScreen` does not read it |
| `testID` | `string` | Test identifier of the button |

## Examples

### Payment Success

```tsx
<ResultScreen
  route={{
    params: {
      state: 'rott-happy',
      title: 'Payment Successful',
      description: 'Your payment of $99.99 has been processed',
      actions: [
        {
          title: 'View Receipt',
          variant: 'primary',
          action: () => navigation.navigate('Receipt'),
        },
        {
          title: 'Back to Home',
          variant: 'secondary-outline',
          action: () => navigation.navigate('Home'),
        },
      ],
    },
  }}
/>
```

### Error Screen

```tsx
<ResultScreen
  route={{
    params: {
      state: 'rott-sad',
      title: 'Payment Failed',
      description: "We couldn't process your payment. Please try again.",
      actions: [
        {
          title: 'Retry',
          variant: 'primary',
          action: retryPayment,
        },
        {
          title: 'Cancel',
          variant: 'secondary-outline',
          action: () => navigation.goBack(),
        },
      ],
    },
  }}
/>
```

### Verification Pending

```tsx
<ResultScreen
  route={{
    params: {
      state: 'rott-curious',
      title: 'Verification Pending',
      description: 'Please check your email to verify your account',
      actions: [
        {
          title: 'Resend Email',
          variant: 'primary',
          action: resendVerification,
        },
        {
          title: 'Change Email',
          variant: 'secondary-outline',
          action: changeEmail,
        },
      ],
    },
  }}
/>
```
