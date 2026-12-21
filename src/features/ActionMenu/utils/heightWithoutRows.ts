/** The height of the menu without its rows, in reference units: the title, the button, the spaces. */
export const heightWithoutRows = (hasTitle: boolean) => {
  const headerHeight = 56
  const cancelButtonHeight = 56
  const cancelButtonMarginTop = 16
  const listBottomPosition = 24

  return (
    (hasTitle ? headerHeight : 0) + cancelButtonHeight + cancelButtonMarginTop + listBottomPosition
  )
}
