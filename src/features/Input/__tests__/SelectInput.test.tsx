import React from 'react'

import {StyleSheet} from 'react-native'

import {fireEvent, render, waitFor, within} from '../../../__tests__/utils/testUtils'
import {setActiveLanguage} from '../../../libs/i18n/utils/activeLanguage'
import {RottProvider, themeConfig} from '../../../providers'
import {SelectInput} from '../components'

// The setup's useIntl keeps one language, so a SelectInput would not render again on a switch.
jest.unmock('react-intl')

/** The nearest view around a node that paints a ground: the built-in empty state's frame. */
const groundAround = (node: {parent: any}) => {
  for (let current = node.parent; current; current = current.parent) {
    const style = StyleSheet.flatten(current.props.style)
    if (typeof current.type === 'string' && style?.backgroundColor !== undefined) {
      return style.backgroundColor
    }
  }

  return undefined
}

describe('Select Input -> Custom Input', () => {
  const testId = {
    select: {
      selectTestId: 'select-test-id',
      selectSelectionTestId: 'select-input-selection-test-id',
      modalTestId: 'select-modal-test-id',
      listTestId: 'select-list-test-id',
      selectedTestId: 'select-input-selected-item-test-id',
      selectedDescriptionTestId: 'selected-description-test-id',
    },
    search: {
      searchInputTestId: 'select-search-input-test-id',
      searchClearTestId: 'select-search-clear-test-id',
    },
  }

  const defaultLabel = 'Label Text'

  const mockData = [
    {label: 'Apple', value: 'apple', description: 'Apple Desc'},
    {label: 'Samsung', value: 'samsung', description: 'Samsung Desc'},
    {label: 'Huawei', value: 'huawei', description: 'Huawei Desc'},
    {label: 'Oppo', value: 'oppo', description: 'Oppo Desc'},
    {label: 'Realme', value: 'realme', description: 'Realme Desc'},
    {label: 'LG', value: 'lg', description: 'LG Desc'},
    {label: 'Vestel', value: 'vestel', description: 'Vestel Desc'},
    {label: 'Motorola', value: 'motorola', description: 'Motorola Desc'},
    {label: 'Panasonic', value: 'panasonic', description: 'Panasonic Desc'},
    {label: 'Ericson', value: 'ericson', description: 'Ericson Desc'},
    {label: 'HTC', value: 'htc', description: 'HTC Desc'},
    {label: 'ASUS', value: 'asus', description: 'ASUS Desc'},
    {label: 'Lenovo', value: 'lenovo', description: 'Lenovo Desc'},
  ]

  it('matches the snapshot on first render', async () => {
    const {
      select: {selectTestId},
    } = testId
    const rendered = await render(
      <SelectInput name='test' testID={selectTestId} list={mockData} label={defaultLabel} />
    )

    expect(rendered).toMatchSnapshot()
  })

  it('opens the select input as a modal when tapped', async () => {
    const {
      select: {selectTestId, selectSelectionTestId, modalTestId},
    } = testId
    const {getByTestId} = await render(
      <SelectInput name='test' testID={selectTestId} list={mockData} label={defaultLabel} />
    )

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    fireEvent.press(selectInputValueContainer)

    const selectInputModal = getByTestId(modalTestId)
    expect(selectInputModal).toBeVisible()
  })

  it('shows the list when the select input is chosen', async () => {
    const {
      select: {selectTestId, selectSelectionTestId, listTestId},
    } = testId
    const {getByTestId} = await render(
      <SelectInput name='test' testID={selectTestId} list={mockData} label={defaultLabel} />
    )

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    fireEvent.press(selectInputValueContainer)

    const listElement = await waitFor(() => getByTestId(listTestId))
    mockData.forEach((item) => {
      expect(listElement).toHaveTextContent(new RegExp(item.label))
    })
  })

  it('picks up the default value when one is given', async () => {
    const {
      select: {selectedTestId},
    } = testId
    const onSelectChangeMock = jest.fn()
    const {getByTestId} = await render(
      <SelectInput
        name='test'
        list={mockData}
        defaultValue='apple'
        label={defaultLabel}
        value='apple'
        onSelectChange={onSelectChangeMock}
      />
    )

    const selectedItemElement = getByTestId(selectedTestId)

    expect(selectedItemElement.children[0]).toBe('Apple')
  })

  it('does not crash when a selection is made without onSelectChange', async () => {
    const {
      select: {selectTestId, selectSelectionTestId},
    } = testId
    const {getByTestId, getByText} = await render(
      <SelectInput name='test' testID={selectTestId} list={mockData} label={defaultLabel} />
    )

    fireEvent.press(getByTestId(selectSelectionTestId))

    const item = getByText('Apple')
    expect(() => fireEvent.press(item)).not.toThrow()
  })

  it('assigns the value correctly on selection', async () => {
    const onSelectChangeMock = jest.fn()
    const {
      select: {selectTestId, selectSelectionTestId, selectedTestId},
    } = testId
    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        list={mockData}
        label={defaultLabel}
        onSelectChange={onSelectChangeMock}
      />
    )

    const {getByTestId, getByText} = rendered

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    await waitFor(() => {
      fireEvent.press(selectInputValueContainer)
    })

    const listElement = getByText('Apple')
    await waitFor(() => {
      fireEvent.press(listElement)
    })

    const selectedElement = getByTestId(selectedTestId)
    expect(selectedElement.children[0]).toBe('Apple')
  })

  it('shows the search input when searchable is enabled', async () => {
    const onSelectChangeMock = jest.fn()
    const {
      select: {selectTestId, selectSelectionTestId},
      search: {searchInputTestId},
    } = testId
    const {getByTestId, queryByTestId} = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        label={defaultLabel}
        list={mockData}
        onSelectChange={onSelectChangeMock}
        searchable
      />
    )

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    waitFor(() => {
      fireEvent.press(selectInputValueContainer)
    })

    const searchInputElement = queryByTestId(searchInputTestId)

    expect(searchInputElement).toBeOnTheScreen()
  })

  it('hides the search input while search is disabled', async () => {
    const onSelectChangeMock = jest.fn()
    const {
      select: {selectTestId, selectSelectionTestId},
      search: {searchInputTestId},
    } = testId
    const {getByTestId, queryByTestId} = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        label={defaultLabel}
        list={mockData}
        onSelectChange={onSelectChangeMock}
      />
    )

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    waitFor(() => {
      fireEvent.press(selectInputValueContainer)
    })

    const searchInputElement = queryByTestId(searchInputTestId)

    expect(searchInputElement).not.toBeOnTheScreen()
  })

  it('shows the search input while search is enabled', async () => {
    const onSelectChangeMock = jest.fn()
    const {
      select: {selectTestId, selectSelectionTestId},
      search: {searchInputTestId},
    } = testId
    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        label={defaultLabel}
        list={mockData}
        onSelectChange={onSelectChangeMock}
        searchable
      />
    )
    const {getByTestId} = rendered

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    waitFor(() => {
      fireEvent.press(selectInputValueContainer)
    })

    const searchInputElement = getByTestId(searchInputTestId)

    expect(searchInputElement).toBeOnTheScreen()
  })

  it('filters correctly on search', async () => {
    const onSelectChangeMock = jest.fn()
    const {
      select: {selectTestId, selectSelectionTestId, listTestId},
      search: {searchInputTestId},
    } = testId
    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        label={defaultLabel}
        list={mockData}
        onSelectChange={onSelectChangeMock}
        searchable
      />
    )
    const {getByTestId} = rendered

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    fireEvent.press(selectInputValueContainer)

    // Arama islemi
    const searchInputElement = getByTestId(searchInputTestId)
    fireEvent.changeText(searchInputElement, 'App')

    // Grab the list element
    const listElement = getByTestId(listTestId)

    //Aranan kelimeye ait veri ekranda olmali
    expect(listElement).toHaveTextContent('Apple')
    //Aramayla alakasiz olan veri ekranda olmamali
    expect(listElement).not.toHaveTextContent('Oppo')
  })

  it('applies the selection correctly when one is made after a search', async () => {
    const onSelectChangeMock = jest.fn()
    const {
      select: {selectTestId, selectSelectionTestId, listTestId, selectedTestId},
      search: {searchInputTestId},
    } = testId
    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        label={defaultLabel}
        list={mockData}
        onSelectChange={onSelectChangeMock}
        searchable
      />
    )
    const {getByTestId, getByText} = rendered

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    fireEvent.press(selectInputValueContainer)

    // Arama islemi
    const searchInputElement = getByTestId(searchInputTestId)
    fireEvent.changeText(searchInputElement, 'App')

    // Aranilan Degere Ait Text Ekranda Olmali
    const listElement = getByTestId(listTestId)
    expect(listElement).toHaveTextContent('Apple')

    // Aranilan veriyi secme islemi
    const item = getByText('Apple')
    fireEvent.press(item)

    const selectedItem = getByTestId(selectedTestId)
    expect(selectedItem.children[0]).toBe('Apple')
  })

  it('shows the clear icon once search text is typed', async () => {
    const {
      select: {selectTestId, selectSelectionTestId},
      search: {searchInputTestId, searchClearTestId},
    } = testId
    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        label={defaultLabel}
        list={mockData}
        searchable
      />
    )
    const {getByTestId} = rendered

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    fireEvent.press(selectInputValueContainer)

    // Arama islemi
    const searchInputElement = getByTestId(searchInputTestId)
    fireEvent.changeText(searchInputElement, 'App')

    // Temizleme Butonu
    let clearInputElement = getByTestId(searchClearTestId)

    expect(clearInputElement).toBeTruthy()
    expect((clearInputElement?.children[0] as any).props.name).toMatch(/remove-circle/i)
  })

  it('clears the search text when the clear icon is tapped', async () => {
    const {
      select: {selectTestId, selectSelectionTestId},
      search: {searchInputTestId, searchClearTestId},
    } = testId
    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        label={defaultLabel}
        list={mockData}
        searchable
      />
    )
    const {getByTestId} = rendered

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    fireEvent.press(selectInputValueContainer)

    // Arama islemi
    const searchInputElement = getByTestId(searchInputTestId)
    fireEvent.changeText(searchInputElement, 'App')

    // Arama islemini temizler
    let clearInputElement = getByTestId(searchClearTestId)
    fireEvent.press(clearInputElement)

    const searchInputElementAfterRender = getByTestId(searchInputTestId)
    expect(searchInputElementAfterRender).toHaveProp('value', '')
  })

  it('restores the original list when the clear icon empties the search', async () => {
    const {
      select: {selectTestId, selectSelectionTestId, listTestId},
      search: {searchInputTestId, searchClearTestId},
    } = testId
    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        label={defaultLabel}
        list={mockData}
        searchable
      />
    )
    const {getByTestId} = rendered

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    fireEvent.press(selectInputValueContainer)

    // Arama islemi
    const searchInputElement = getByTestId(searchInputTestId)
    fireEvent.changeText(searchInputElement, 'App')

    // Arama islemini temizler
    let clearInputElement = getByTestId(searchClearTestId)
    fireEvent.press(clearInputElement)

    // Tum liste ekranda var mi yok mu kiyaslar
    const listElement = getByTestId(listTestId)
    mockData.slice(0, 10).forEach((item) => {
      expect(listElement).toHaveTextContent(new RegExp(item.label))
    })
  })

  it('renders the description on selection when one is given', async () => {
    const onSelectChangeMock = jest.fn()
    const {
      select: {selectTestId, selectSelectionTestId, selectedDescriptionTestId},
    } = testId
    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        list={mockData}
        label={defaultLabel}
        description
        onSelectChange={onSelectChangeMock}
      />
    )
    const {getByTestId, getByText} = rendered

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    fireEvent.press(selectInputValueContainer)
    const listElement = getByText('Apple')
    fireEvent.press(listElement)

    const selectedDescElement = getByTestId(selectedDescriptionTestId)
    expect(selectedDescElement.children[0]).toBe('Apple Desc')
  })

  it('renders the description when the prop is a string', async () => {
    const {
      select: {selectTestId, selectedDescriptionTestId},
    } = testId
    const mockDesc = 'Test Desc'

    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        list={mockData}
        label={defaultLabel}
        description={mockDesc}
      />
    )

    const {getByTestId} = rendered
    const selectedDescElement = getByTestId(selectedDescriptionTestId)

    expect(selectedDescElement.children[0]).toBe(mockDesc)
  })

  it('uses the props description while nothing is selected and the item description once a selection is made, when both are given', async () => {
    const onSelectChangeMock = jest.fn()
    const {
      select: {selectTestId, selectedTestId, selectSelectionTestId, selectedDescriptionTestId},
    } = testId
    const mockDesc = 'Test Desc'

    const rendered = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        list={mockData}
        label={defaultLabel}
        description={mockDesc}
        showDescription
        onSelectChange={onSelectChangeMock}
      />
    )

    const {getByTestId, getByText} = rendered

    // Mock Description Text Control
    const selectedDescElement = getByTestId(selectedDescriptionTestId)
    expect(selectedDescElement.children[0]).toBe(mockDesc)

    // Select Modal Acilir
    const selectInputValueContainer = getByTestId(selectSelectionTestId)
    await waitFor(() => {
      fireEvent.press(selectInputValueContainer)
    })

    // Bir Deger Secilir
    const listElement = getByText('Apple')
    await waitFor(() => {
      fireEvent.press(listElement)
    })

    const selectedElement = getByTestId(selectedTestId)
    const selectedDescElementRerender = getByTestId(selectedDescriptionTestId)

    expect(selectedElement.children[0]).toBe('Apple')
    expect(selectedDescElementRerender.children[0]).toBe('Apple Desc')
  })

  it('shows the rott-curious image when the list is empty', async () => {
    const {
      select: {selectTestId, selectSelectionTestId},
    } = testId
    const {getByTestId} = await render(
      <SelectInput name='test' testID={selectTestId} list={[]} label={defaultLabel} />
    )

    fireEvent.press(getByTestId(selectSelectionTestId))

    const image = await waitFor(() => getByTestId('empty-state-image-test-id'))

    expect(JSON.stringify(image.props.source)).toContain('rott-curious')
  })

  it("hands the app's empty state title, description and background on, each once", async () => {
    const {
      select: {selectTestId, selectSelectionTestId},
    } = testId
    const {getByTestId, getAllByText, queryAllByText} = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        list={[]}
        label={defaultLabel}
        emptyState={{
          title: 'No match',
          description: 'Try another word',
          backgroundColor: 'grey-100',
          testID: 'select-empty',
        }}
      />
    )

    fireEvent.press(getByTestId(selectSelectionTestId))

    await waitFor(() => getByTestId('select-empty'))

    expect(getAllByText('No match')).toHaveLength(1)
    expect(queryAllByText('Try another word')).toHaveLength(1)
    expect(getByTestId('empty-state-desc-test-id')).toHaveTextContent('Try another word')
    // The built-in empty state's frame, around the EmptyState itself, takes the background.
    expect(groundAround(getByTestId('select-empty'))).toBe(themeConfig.colors['grey-100'])
  })

  it('keeps a transparent ground and no description by default', async () => {
    const {
      select: {selectTestId, selectSelectionTestId},
    } = testId
    const {getByTestId, queryByTestId} = await render(
      <SelectInput
        name='test'
        testID={selectTestId}
        list={[]}
        label={defaultLabel}
        emptyState={{title: 'No match', testID: 'select-empty'}}
      />
    )

    fireEvent.press(getByTestId(selectSelectionTestId))

    await waitFor(() => getByTestId('select-empty'))

    expect(queryByTestId('empty-state-desc-test-id')).toBeNull()
    expect(groundAround(getByTestId('select-empty'))).toBe(themeConfig.colors.transparent)
  })

  describe('names for screen readers', () => {
    const inLanguage = (name: string, ui: React.ReactElement) => (
      <RottProvider config={{options: {language: {name}}}}>{ui}</RottProvider>
    )

    afterEach(() => setActiveLanguage('en-US'))

    it('names the back button of the sheet, which closes it', async () => {
      const {getByTestId, getByRole, queryByTestId} = await render(
        <SelectInput name='test' list={mockData} label={defaultLabel} />
      )
      fireEvent.press(getByTestId(testId.select.selectSelectionTestId))

      fireEvent.press(getByRole('button', {name: 'Back'}))

      await waitFor(() => expect(queryByTestId(testId.select.modalTestId)).toBeNull())
    })

    it('names the clear button of the search', async () => {
      const {getByTestId, getByRole} = await render(
        <SelectInput name='test' list={mockData} label={defaultLabel} searchable />
      )
      fireEvent.press(getByTestId(testId.select.selectSelectionTestId))
      fireEvent.changeText(getByTestId(testId.search.searchInputTestId), 'App')

      fireEvent.press(getByRole('button', {name: 'Clear'}))

      expect(getByTestId(testId.search.searchInputTestId)).toHaveProp('value', '')
    })

    it('leaves an open sheet alone when the language changes, also with a second select', async () => {
      // Without a modalId both sheets have the same id, so an update of one would reach the other.
      const ui = (
        <>
          <SelectInput
            name='city'
            testID='city'
            placeholder='City'
            list={[{label: 'Ankara', value: 'ankara'}]}
          />
          <SelectInput
            name='country'
            testID='country'
            placeholder='Country'
            list={[{label: 'Turkey', value: 'turkey'}]}
          />
        </>
      )
      const {getByTestId, rerenderAsync} = await render(inLanguage('en-US', ui), {
        wrapper: undefined,
      })
      fireEvent.press(within(getByTestId('city')).getByTestId(testId.select.selectSelectionTestId))

      await rerenderAsync(inLanguage('tr-TR', ui))

      const sheet = within(getByTestId(testId.select.modalTestId))
      expect(sheet.getByText('City')).toBeOnTheScreen()
      expect(sheet.queryByText('Country')).toBeNull()
      expect(sheet.getByText('Ankara')).toBeOnTheScreen()
      expect(sheet.queryByText('Turkey')).toBeNull()
    })

    it('uses the language of the app, also after a switch', async () => {
      const ui = <SelectInput name='test' list={mockData} label={defaultLabel} searchable />
      const {getByTestId, getByRole, rerenderAsync} = await render(inLanguage('en-US', ui), {
        wrapper: undefined,
      })

      await rerenderAsync(inLanguage('tr-TR', ui))
      fireEvent.press(getByTestId(testId.select.selectSelectionTestId))
      fireEvent.changeText(getByTestId(testId.search.searchInputTestId), 'App')

      expect(getByRole('button', {name: 'Geri'})).toBeOnTheScreen()
      expect(getByRole('button', {name: 'Temizle'})).toBeOnTheScreen()
    })
  })
})
