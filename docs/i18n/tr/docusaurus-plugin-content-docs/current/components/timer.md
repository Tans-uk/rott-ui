---
sidebar_position: 7
title: Timer
description: "TimerComponent süreyi m:ss olarak gösterir; React Native'de useTimer hook'u geri sayımda sıfırda durur ya da baştan başlar."
---

# Timer

`TimerComponent`, saniye cinsinden bir süreyi `m:ss` olarak gösterir. Sayma işini `useTimer` hook'u yapar.

## Özellikler {#features}

- ⏱️ Geri sayım gösterimi
- 🎨 Özelleştirilebilir renkler
- 🔄 Daire ve geri sayım modları
- 🎯 Özel style

## Temel Kullanım {#basic-usage}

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

`TimerComponent` yalnızca kendisine verilen `time` değerini çizer; `useTimer` ise siz `start()` çağırana kadar saymaz.

## Özel Style {#custom-styling}

```tsx
<TimerComponent
  time={120}
  color="#F65353"
  style={{ paddingVertical: 8 }}
/>
```

`color` bir theme renk adı değil, doğrudan renk değeridir. `style` metne değil container'a uygulanır.

## Props {#props}

| Prop | Tip | Default | Açıklama |
|------|------|---------|-------------|
| `time` | `number` | **Zorunlu** | Gösterilecek süre (saniye) |
| `color` | `string` | - | Metin rengi |
| `style` | `ViewStyle` | - | Container style'ı |

## useTimer Hook'u {#usetimer-hook}

Süreyi kendiniz çizmek için hook'u tek başına kullanın:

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

`useTimer(initialTime, type?)`, saniye cinsinden süreyi ve bir `type` alır: `'countdown'` (varsayılan) sıfırda durur, `'circle'` `initialTime`'dan yeniden başlar.

| Dönen değer | Tip | Açıklama |
|------|------|-------------|
| `time` | `number` | Kalan saniye |
| `finished` | `boolean` | Geri sayım bittiğinde ve `stop()` ya da `reset()` sonrasında `true` olur |
| `start` | `() => void` | Saymayı başlatır ya da sürdürür |
| `stop` | `() => void` | Saymayı durdurur, `time` değerini korur |
| `restart` | `() => void` | `initialTime`'dan yeniden sayar |
| `reset` | `() => void` | Saymayı durdurur ve `time` değerini `0` yapar |
| `setTime` | `(newTime: number) => void` | Kalan saniyeyi ayarlar |

## Örnekler {#examples}

### OTP Zamanlayıcısı {#otp-timer}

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

### Oturum Zaman Aşımı {#session-timeout}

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
