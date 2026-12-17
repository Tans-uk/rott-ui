import {readdirSync, readFileSync} from 'fs'
import {join, relative} from 'path'

/**
 * The SVG transformer (`.svgrrc`) turns `#000` into the `fill` prop and `#999` into the `stroke`
 * prop; any other spelling of a colour stays as it is and ignores the colour the app asks for.
 *
 * In stroke mode Icon passes `fill={undefined}` to the root, which overrides a root
 * `fill="none"`, so a shape that draws a stroke and has no `fill` of its own is painted black.
 * Every such shape therefore needs its own `fill`, whatever colour its stroke has.
 */
const svgRoot = join(__dirname, '..', 'assets', 'icons', 'svg')
const SHAPES = ['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']

/**
 * Pictures whose stroked shape takes the fill colour on purpose. The plate's body is filled with
 * the icon's fill colour (white by default) and framed in its own colour; it is not a line icon.
 */
const FILLED_ON_PURPOSE = ['licensePlates/TR.svg']

const svgFiles = (dir: string): string[] =>
  readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return svgFiles(path)

    return entry.name.endsWith('.svg') ? [path] : []
  })

const icons = svgFiles(svgRoot).map((path) => ({
  name: relative(svgRoot, path),
  source: readFileSync(path, 'utf8'),
}))

/** The opening tags of the shapes, attributes included, across line breaks. */
const shapeTags = (source: string) =>
  [...source.matchAll(new RegExp(`<(${SHAPES.join('|')})\\b[^>]*>`, 'g'))].map((m) => m[0])

const stroked = icons.filter(({source}) => shapeTags(source).some((tag) => /\sstroke="/.test(tag)))

describe('icons with stroked shapes give each of them its own fill', () => {
  it('finds the stroked icons, whatever their stroke colour', () => {
    expect(stroked.map(({name}) => name)).toEqual(
      expect.arrayContaining([
        'interface/money-transfer.svg',
        'menu/menu-circle-test.svg',
        'interface/help.svg',
        'interface/id-card.svg',
        'interface/share.svg',
        'licensePlates/TR.svg',
      ])
    )
  })

  it.each(
    stroked
      .filter(({name}) => !FILLED_ON_PURPOSE.includes(name))
      .map(({name, source}) => [name, source])
  )('%s: every stroked shape has a fill', (_name, source) => {
    const withoutFill = shapeTags(source).filter(
      (tag) => /\sstroke="/.test(tag) && !/\sfill="/.test(tag)
    )
    expect(withoutFill).toEqual([])
  })
})

describe('icons draw in colours the SVG transformer maps', () => {
  it.each(icons.map(({name, source}) => [name, source]))(
    '%s: no black or grey spelled another way',
    (_name, source) => {
      const unmapped = [
        ...source.matchAll(/\s(fill|stroke)="(black|#000000|#999999|grey|gray)"/gi),
      ].map((m) => m[0].trim())
      expect(unmapped).toEqual([])
    }
  )
})
