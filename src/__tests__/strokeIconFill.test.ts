import {readdirSync, readFileSync} from 'fs'
import {join, relative} from 'path'

/**
 * Icons drawn with strokes use `#999`, which the SVG transformer turns into the `stroke` prop.
 * In stroke mode Icon passes `fill={undefined}` to the root, which overrides a root
 * `fill="none"`, so a shape without its own `fill` is painted black. Every shape in such an icon
 * therefore needs its own `fill`.
 */
const svgRoot = join(__dirname, '..', 'assets', 'icons', 'svg')
const SHAPES = ['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']

const svgFiles = (dir: string): string[] =>
  readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return svgFiles(path)

    return entry.name.endsWith('.svg') ? [path] : []
  })

const strokeIcons = svgFiles(svgRoot)
  .map((path) => ({name: relative(svgRoot, path), source: readFileSync(path, 'utf8')}))
  .filter(({source}) => source.includes('#999'))

/** The opening tags of the shapes, attributes included, across line breaks. */
const shapeTags = (source: string) =>
  [...source.matchAll(new RegExp(`<(${SHAPES.join('|')})\\b[^>]*>`, 'g'))].map((m) => m[0])

describe('stroke icons (#999) give every shape its own fill', () => {
  it('finds the stroke icons', () => {
    expect(strokeIcons.map(({name}) => name)).toEqual(
      expect.arrayContaining(['interface/money-transfer.svg', 'menu/menu-circle-test.svg'])
    )
  })

  it.each(strokeIcons.map(({name, source}) => [name, source]))(
    '%s: every shape has a fill',
    (_name, source) => {
      const shapes = shapeTags(source)
      expect(shapes.length).toBeGreaterThan(0)

      const withoutFill = shapes.filter((tag) => !/\sfill="/.test(tag))
      expect(withoutFill).toEqual([])
    }
  )
})
