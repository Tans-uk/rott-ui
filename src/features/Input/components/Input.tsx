/* eslint-disable react-native/no-inline-styles */
import React, {memo, useState, type FC} from 'react'

import {useRottContext} from '../../../hooks'
import {formatMessage} from '../../../libs'
import {themeConfig} from '../../../providers'
import {colorFromVariant, display} from '../../../utils'
import {warnUnnamed} from '../../../utils/warnUnnamed'
import {Icon} from '../../Icon'
import {Item} from '../../Item'
import {Label} from '../../Label'
import {Pressable} from '../../Pressable'
import {Separator} from '../../Separator'
import type {InputProps} from '../models'
import {InputStyles} from '../styles'
import {INPUT_FIELD_PADDING} from '../utils/fieldPadding'
import {AmountInput} from './AmountInput/components/AmountInput'
import {CheckBoxInput} from './CheckBoxInput'
import {CreditCardInput} from './CreditCardInput'
import {CVCInfo} from './CVCInfo'
import {CVCInputField} from './CVCInputField'
import {DateInput} from './DateInput'
import {DefaultInput} from './DefaultInput'
import {EmailInput} from './EmailInput'
import {ExpireDateInput} from './ExpireDateInput'
import {IbanInput} from './IbanInput'
import {InputValidation} from './InputValidation'
import {NumericInput} from './NumericInput'
import {OtpInput} from './OtpInput'
import {PasswordInput} from './PasswordInput'
import {PhoneInputField, type PhoneMessage} from './PhoneInputField'
import {PinPasswordInput} from './PinPasswordInput'
import {PlateNumberInput} from './PlateNumberInput'
import {SelectInput} from './SelectInput'
import {StatementInput} from './StatementInput'
import {ToggleInput} from './ToggleInput'

export const Input: FC<InputProps> = memo((props) => {
  const {
    label,
    type,
    renderSeparator,
    size = 'md',
    errorMessage,
    disabled,
    theme = 'light',
    border,
    touched = null,
    name,
    placeholderTextColor = theme === 'light'
      ? themeConfig.colors['grey-200']
      : themeConfig.colors.white,
  } = props
  const {language} = useRottContext()
  const isOtp = type === 'otp'
  const resolvedRenderSeparator = isOtp ? renderSeparator === true : (renderSeparator ?? !border)
  // The otp cells draw their own border and background, so the wrapper adds neither, and
  // the error shows at once because a code has no blur-then-validate step.
  const hasError = isOtp ? !!errorMessage : !!props?.onBlur && !!touched && !!errorMessage

  // Why the phone field took no number. It answers what the person just did, so it goes before the
  // app's error. A field that becomes another type leaves it behind.
  const [phoneMessage, setPhoneMessage] = useState<PhoneMessage | null>(null)
  if (type !== 'phone' && phoneMessage) setPhoneMessage(null)
  const message = phoneMessage ? formatMessage(phoneMessage) : hasError ? errorMessage : undefined

  const outerSpacing = {
    marginTop: props.marginTop,
    marginBottom: props.marginBottom,
    marginLeft: props.marginLeft,
    marginRight: props.marginRight,
    marginVertical: props.marginVertical,
    marginHorizontal: props.marginHorizontal,
    flex: props.flex,
  }

  const fieldSpacingReset = {
    marginTop: undefined,
    marginBottom: undefined,
    marginLeft: undefined,
    marginRight: undefined,
    marginVertical: undefined,
    marginHorizontal: undefined,
    flex: undefined,
  }

  const getInputElement = () => {
    const initializedProps = {
      renderSeparator: resolvedRenderSeparator,
      size,
      theme,
      touched,
      placeholderTextColor,
    }

    switch (type) {
      case 'default':
        return <DefaultInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'cvc':
        return (
          <CVCInputField
            {...initializedProps}
            {...props}
            {...fieldSpacingReset}
            // The label row below draws the help when there is a label.
            helpInLabelRow={!!label}
          />
        )

      case 'expireDate':
        return <ExpireDateInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'numeric':
        return <NumericInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'password':
        return <PasswordInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'iban':
        return <IbanInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'phone':
        return (
          <PhoneInputField
            {...initializedProps}
            {...props}
            {...fieldSpacingReset}
            onMessage={setPhoneMessage}
          />
        )

      case 'email':
        return <EmailInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'creditCard':
        return <CreditCardInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'pinPassword':
        return <PinPasswordInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'plateNumber':
        return <PlateNumberInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'amount':
        return <AmountInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'date':
        return <DateInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'checkbox':
        return <CheckBoxInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'select':
      case 'multiSelect':
        return <SelectInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'otp':
        // The default placeholder colour is for text fields; otp keeps its own unless one is passed.
        return (
          <OtpInput
            {...initializedProps}
            placeholderTextColor={undefined}
            {...props}
            {...fieldSpacingReset}
          />
        )

      case 'toggle':
        return <ToggleInput {...initializedProps} {...props} {...fieldSpacingReset} />

      case 'statement':
        return <StatementInput {...initializedProps} {...props} {...fieldSpacingReset} />

      default:
        return
    }
  }

  const isLabelObject = typeof label === 'object'
  const variantCalculation = () => {
    if (isLabelObject && label?.icon?.variant) return label?.icon?.variant
    else if (
      (isLabelObject && label.theme && label.theme === 'dark') ||
      (theme && theme === 'dark')
    ) {
      return 'grey-900'
    } else if (disabled) return 'grey-900'
    else return 'grey-200'
  }
  const variant = variantCalculation()

  const fieldPadding = type !== 'toggle' && !isOtp ? INPUT_FIELD_PADDING : 0
  const labelInset = isLabelObject ? label.inset : undefined
  // Item normalizes spacing props, so the row gets the raw value.
  const labelPadding =
    labelInset === 'border' ? 0 : typeof labelInset === 'number' ? labelInset : fieldPadding

  // The space above the label row; Item normalizes it.
  const labelMarginTop = (isLabelObject ? label.marginTop : undefined) ?? 16

  const labelUppercase = !isLabelObject || label.uppercase !== false
  const labelCase = (text?: string) =>
    labelUppercase ? text?.toLocaleUpperCase(language?.name) : text

  // The lock is decoration, and so is an icon without a name that cannot be pressed: it has no
  // onPress, or the field is disabled. With a name it says something, so it is read, but is no button.
  const labelIcon = isLabelObject ? label?.icon : undefined
  const labelIconPressable = !!labelIcon?.onPress && !disabled
  if (labelIconPressable && type !== 'toggle' && labelIcon?.accessibilityLabel == null) {
    warnUnnamed(
      'Input',
      'label.icon has onPress but no accessibilityLabel, so a screen reader cannot name it; pass label.icon.accessibilityLabel.'
    )
  }

  return (
    <Item {...outerSpacing}>
      <Item
        paddingTop={label && type !== 'toggle' ? labelMarginTop : 0}
        style={InputStyles({disabled}).textInputContainer}>
        {label && type !== 'toggle' && (
          <Item
            testID='input-label-row-test-id'
            row
            paddingHorizontal={labelPadding}
            marginBottom={isLabelObject ? label.gap : undefined}
            alignItemsCenter>
            <Label
              testID='input-label-test-id'
              fontSize={isLabelObject && label.size ? label.size : 'xs'}
              fontFamily={isLabelObject && label.fontFamily ? label.fontFamily : 'bold'}
              // On cvc the help sits after the label, so the label shrinks and wraps to leave
              // room for its icon.
              style={{letterSpacing: 0.5, ...(type === 'cvc' ? {flexShrink: 1} : null)}}
              variant={
                isLabelObject
                  ? (label.variant ?? (label.theme === 'dark' ? 'grey-900' : 'grey-200'))
                  : theme === 'dark'
                    ? 'grey-200'
                    : 'grey-900'
              }>
              {labelCase(typeof label === 'string' ? label : label.text)}
            </Label>

            {isLabelObject && label.description && (
              <Label
                testID='input-label-description-test-id'
                fontSize={label.descriptionSize ?? 'xs'}
                fontFamily={label.fontFamily ?? 'medium'}
                variant={label.descriptionVariant ?? 'grey-200'}
                style={type === 'cvc' ? {flexShrink: 1} : undefined}
                marginLeft={4}>
                {`(${labelCase(label.description)})`}
              </Label>
            )}

            {((isLabelObject && label.icon) || disabled) && (
              <Pressable
                testID='input-label-description-icon-test-id'
                {...(labelIconPressable || labelIcon?.accessibilityLabel
                  ? {
                      accessibilityRole: labelIconPressable
                        ? 'button'
                        : labelIcon?.accessibilityRole,
                      accessibilityLabel: labelIcon?.accessibilityLabel,
                    }
                  : {
                      accessible: false,
                      accessibilityElementsHidden: true,
                      importantForAccessibility: 'no-hide-descendants',
                    })}
                flex={0}
                disabled={disabled}
                width={isLabelObject ? label?.icon?.width && label.icon.width + 4 : 22}
                height={isLabelObject ? label?.icon?.height && label.icon.height + 4 : 22}
                justifyContentCenter
                alignItemsCenter
                onPress={isLabelObject ? label?.icon?.onPress : null}>
                <Icon
                  name={isLabelObject ? (label?.icon?.name as any) : ('lock' as any)}
                  width={isLabelObject ? label?.icon?.width : 18}
                  height={isLabelObject ? label?.icon?.height : 18}
                  variant={variant}
                  mode={isLabelObject ? label?.icon?.mode : 'stroke'}
                  strokeWidth={isLabelObject ? label?.icon?.strokeWidth : 2}
                  noStroke={isLabelObject ? label?.icon?.noStroke : false}
                />
              </Pressable>
            )}

            {type === 'cvc' && <CVCInfo reachUp={display.normalize(labelMarginTop, 'width')} />}
          </Item>
        )}

        <Item
          paddingHorizontal={fieldPadding}
          borderWidth={isOtp ? undefined : border?.width}
          borderRadius={isOtp ? undefined : border?.radius}
          borderColor={isOtp ? undefined : colorFromVariant(border?.variant)}
          backgroundColor={
            isOtp
              ? undefined
              : theme === 'light'
                ? themeConfig.colors.white
                : themeConfig.colors['grey-800']
          }>
          {getInputElement()}
        </Item>
      </Item>

      {!!message && <InputValidation name={name} message={message} />}

      {!message && resolvedRenderSeparator && (
        <Separator
          testID='input-separator-test-id'
          size='full'
          orientation='horizontal'
          variant='neutral-alpha-200'
        />
      )}
    </Item>
  )
})
