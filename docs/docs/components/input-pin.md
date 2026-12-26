---
title: PIN Input
description: "PIN Input is a React Native field for a fixed-length PIN, with secure entry and a numeric keyboard."
---

# PIN Input

PIN input with secure entry. For one-time verification codes, use the [OTP Input](/docs/components/input-otp).

## Basic Usage

```tsx
<Input name='pin' type='pinPassword' maxLength={6} placeholder='Enter PIN' />
```

## OTP codes

For SMS verification codes use `type='otp'`, which shows one cell per character and supports autofill. See the [OTP Input](/docs/components/input-otp) page.

## Features

- Secure text entry
- Numeric keyboard
- Fixed length

## Related

- **[OTP Input](/docs/components/input-otp)**
- **[Password Input](/docs/components/input-password)**
