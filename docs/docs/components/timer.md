---
sidebar_position: 7
title: Timer
description: "TimerComponent shows seconds as m:ss in React Native, and the useTimer hook counts down once or restarts in a loop."
---

# Timer

`TimerComponent` shows a number of seconds as `m:ss`. The `useTimer` hook does the counting.

## Features

- ⏱️ Countdown display
- 🎨 Customizable colors
- 🔄 Circle and countdown modes
- 🎯 Custom styling

## Basic Usage

```tsx
import { useEffect } from 'react';
import { TimerComponent, useTimer } from '@tansuk/rott-ui';

function Countdown() {
  const { time, start } = useTimer(60);

  useEffect(() => {
    start();
  }, [start]);

  return <TimerComponent time={time} />;
}
```

`TimerComponent` only draws the `time` it is given, and `useTimer` does not count until you call `start()`.

## Custom Styling

```tsx
<TimerComponent
  time={120}
  color="#F65353"
  style={{ paddingVertical: 8 }}
/>
```

`color` is a literal color, not a theme color name. `style` applies to the container, not to the text.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `time` | `number` | **Required** | Time to show, in seconds |
| `color` | `string` | - | Text color |
| `style` | `ViewStyle` | - | Container style |

## useTimer Hook

Use the hook on its own to draw the time yourself:

```tsx
import { Button, Label, useTimer } from '@tansuk/rott-ui';

function CustomTimer() {
  const { time, start, stop, restart, finished } = useTimer(120);
  const minutes = Math.floor(time / 60);
  const seconds = (time % 60).toString().padStart(2, '0');

  return (
    <>
      <Label text={finished ? 'Stopped' : `${minutes}:${seconds}`} />
      <Button onPress={start}>Start</Button>
      <Button onPress={stop}>Stop</Button>
      <Button onPress={restart}>Restart</Button>
    </>
  );
}
```

`useTimer(initialTime, type?)` takes the time in seconds and a `type`: `'countdown'` (default) stops at zero, `'circle'` starts again from `initialTime`.

| Returned value | Type | Description |
|------|------|-------------|
| `time` | `number` | Remaining seconds |
| `finished` | `boolean` | `true` when the countdown has ended, and after `stop()` or `reset()` |
| `start` | `() => void` | Starts or resumes counting |
| `stop` | `() => void` | Stops counting and keeps `time` |
| `restart` | `() => void` | Counts again from `initialTime` |
| `reset` | `() => void` | Stops counting and sets `time` to `0` |
| `setTime` | `(newTime: number) => void` | Sets the remaining seconds |

## Examples

### OTP Timer

```tsx
function OTPScreen() {
  const { time, start, restart, finished } = useTimer(60);

  useEffect(() => {
    start();
  }, [start]);

  const handleResend = () => {
    resendOTP();
    restart();
  };

  return (
    <>
      <Label text="Enter OTP sent to your phone" marginBottom={16} />
      <Input name="otp" type="pinPassword" maxLength={6} />

      {!finished && (
        <Item row alignItemsCenter marginTop={12}>
          <Label text="Resend code in " fontSize="sm" variant="grey-800" />
          <TimerComponent time={time} />
        </Item>
      )}

      {finished && (
        <Button variant="primary-outline" marginTop={12} onPress={handleResend}>
          Resend Code
        </Button>
      )}
    </>
  );
}
```

### Session Timeout

```tsx
function SessionWarning() {
  const { time, start } = useTimer(300);

  useEffect(() => {
    start();
  }, [start]);

  return (
    <Item row alignItemsCenter>
      <Label text="Session expires in " />
      <TimerComponent time={time} color="#FF7518" />
    </Item>
  );
}
```
