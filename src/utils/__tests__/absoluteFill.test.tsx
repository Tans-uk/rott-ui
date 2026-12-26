import React from 'react'

import {StyleSheet} from 'react-native'

import LinearGradient from 'react-native-linear-gradient'

// React Native 0.85 removed it. A component may read it while its module loads, so it goes before
// anything that loads the components, which the test utils do as well.
delete (StyleSheet as {absoluteFillObject?: object}).absoluteFillObject
const {render} = require('../../__tests__/utils/testUtils')
const {OtpInput} = require('../../features/Input')
const {Skeleton} = require('../../features/Skeleton')

const FILL = {position: 'absolute', top: 0, right: 0, bottom: 0, left: 0}

describe('without StyleSheet.absoluteFillObject', () => {
  it('the hidden field of an OtpInput still covers the cells', async () => {
    const {getByTestId} = await render(<OtpInput name='otp' />)

    expect(StyleSheet.flatten(getByTestId('otp-input-test-id').props.style)).toMatchObject(FILL)
  })

  it('the moving view of a Skeleton still fills it', async () => {
    const {UNSAFE_getByType} = await render(<Skeleton show width={80} height={16} />)
    let view = UNSAFE_getByType(LinearGradient).parent!
    while (typeof view.type !== 'string') view = view.parent!

    expect(StyleSheet.flatten(view.props.style)).toMatchObject(FILL)
  })
})
