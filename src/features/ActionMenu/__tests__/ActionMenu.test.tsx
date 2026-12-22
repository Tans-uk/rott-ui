import React from 'react'

import {fireEvent, render, waitFor} from '../../../__tests__/utils/testUtils'
import {ActionMenuComponent, ActionMenuHeaderComponent} from '../components'

const testId = {
  actionMenuTestId: 'action-menu-test-id',
  actionMenuHeaderId: 'action-menu-header-test-id',
  modalTestId: 'action-menu-modal-test-id',
  childrenTestId: (name: string) => `action-menu-data-${name}-test-id`,
  closeButtonTestId: 'action-menu-cancel-test-id',
}

const mockDetailElement = {
  titleMock: 'Test Title',
  subTitleMock: 'Test Sub Title',
}

let mockCountCheck = 0
const mockExampleList = [
  {
    name: 'para-gonder',
    title: 'Para Gonder',
    action: () => {
      mockCountCheck++
    },
  },
  {
    name: 'hesap-hareketleri-incele',
    title: 'Hesap Hareketleri Incele',
    action: () => {
      mockCountCheck++
    },
  },
  {
    name: 'fatura-ode',
    title: 'Fatura Öde',
    action: () => {
      mockCountCheck++
    },
  },
  {
    name: 'hesap-bilgilerini-paylas',
    title: 'Hesap Bilgilerini Paylaş',
    action: () => {
      mockCountCheck++
    },
  },
]

describe('ActionMenu -> Custom Component', () => {
  it('matches the snapshot on first render', async () => {
    const {actionMenuTestId} = testId
    const {titleMock, subTitleMock} = mockDetailElement

    const rendered = await render(
      <ActionMenuComponent
        testID={actionMenuTestId}
        title={titleMock}
        subTitle={subTitleMock}
        data={mockExampleList}
      />
    )

    expect(rendered).toMatchSnapshot()
  })

  it('renders the given data', async () => {
    const {actionMenuTestId, childrenTestId} = testId
    const {titleMock, subTitleMock} = mockDetailElement

    const {getByTestId} = await render(
      <ActionMenuComponent
        testID={actionMenuTestId}
        title={titleMock}
        subTitle={subTitleMock}
        data={mockExampleList}
        visible
      />
    )

    await waitFor(() => {
      mockExampleList.map((item: {name: string; title: string; action: () => void}) => {
        const element = getByTestId(childrenTestId(item.name))
        expect(element).toHaveTextContent(item.title)
      })
    })
  })

  it('runs the actions for the given data', async () => {
    const {actionMenuTestId, childrenTestId} = testId
    const {titleMock, subTitleMock} = mockDetailElement

    const {getByTestId} = await render(
      <ActionMenuComponent
        testID={actionMenuTestId}
        title={titleMock}
        subTitle={subTitleMock}
        data={mockExampleList}
        visible
      />
    )

    mockExampleList.map((item: {name: string; title: string; action: () => void}, index) => {
      const element = getByTestId(childrenTestId(item.name))
      fireEvent.press(element)

      expect(mockCountCheck).toBe(index + 1)
    })
  })

  it('hands the press event to the action, and still calls one that takes nothing', async () => {
    const withEvent = jest.fn()
    let calls = 0
    const {getByTestId} = await render(
      <ActionMenuComponent
        data={[
          {name: 'event', title: 'Event', action: withEvent},
          {name: 'plain', title: 'Plain', action: () => void calls++},
        ]}
        itemHeight={56}
        maxItem={5}
      />
    )
    const event = {nativeEvent: {pageX: 12, pageY: 34}}

    fireEvent.press(getByTestId(testId.childrenTestId('event')), event)
    fireEvent.press(getByTestId(testId.childrenTestId('plain')), event)

    expect(withEvent.mock.calls).toEqual([[event]])
    expect(calls).toBe(1)
  })
})

describe('ActionMenuHeader -> Custom Component', () => {
  it('renders the title and subtitle correctly', async () => {
    const {actionMenuHeaderId} = testId
    const {titleMock, subTitleMock} = mockDetailElement

    const {getByTestId} = await render(
      <ActionMenuHeaderComponent title={titleMock} subTitle={subTitleMock} />
    )

    const container = getByTestId(actionMenuHeaderId)

    expect(container).toHaveTextContent(titleMock + subTitleMock)
  })

  it('announces each item as a button named by its title', async () => {
    const {getByRole} = await render(
      <ActionMenuComponent title='Menu' data={mockExampleList} itemHeight={56} maxItem={5} />
    )

    for (const {title} of mockExampleList) {
      expect(getByRole('button', {name: title})).toBeTruthy()
    }
  })
})
