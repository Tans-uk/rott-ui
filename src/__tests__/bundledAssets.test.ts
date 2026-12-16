import {defaultThemeConfig} from '../providers/defaultThemeConfig'

import * as fs from 'fs'
import * as path from 'path'

const ASSETS_DIR = path.resolve(__dirname, '../assets')

const filesUnder = (dir: string): string[] =>
  fs.readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name)

    return entry.isDirectory() ? filesUnder(full) : [full]
  })

const relative = (files: string[], base: string) =>
  files.map((file) => path.relative(base, file)).sort()

// Allow-lists: anything bundled has to be named here, so an artwork or font that is not part of
// the Rottweiler identity cannot slip back in unnoticed.
const ICON_KEYS = [
  'TR',
  'about-phone',
  'account-activite',
  'add-circle',
  'alarm-check',
  'arrow-down',
  'arrow-left',
  'arrow-right',
  'arrow-share',
  'arrow-transfer',
  'banking',
  'bill',
  'bulleted-list',
  'burgermenu',
  'calendar',
  'calendar-delete',
  'calling',
  'camera',
  'car-time',
  'card-user',
  'check-circle',
  'check-fill',
  'chevron-left',
  'chevron-right',
  'circle-help',
  'copy',
  'copy-check',
  'credit-card',
  'ellipse',
  'euro',
  'external-link',
  'eye',
  'eye-disable',
  'fast-delivery',
  'filter',
  'gallery',
  'gbp',
  'help',
  'id-card',
  'information',
  'information-circle',
  'information-fill',
  'line',
  'loading',
  'location',
  'location-map',
  'lock',
  'mail',
  'menu-abroad',
  'menu-car',
  'menu-card-i',
  'menu-circle-test',
  'menu-circle-vertical',
  'menu-document-text',
  'menu-donate',
  'menu-dot',
  'menu-exit',
  'menu-line-horizontal',
  'menu-money-add',
  'menu-oldies',
  'menu-placeholder',
  'menu-qrscan',
  'menu-shield',
  'menu-wallet',
  'minus',
  'mobile-payment',
  'money-add',
  'money-arrow-right',
  'money-check',
  'money-coin',
  'money-remove',
  'money-transfer',
  'money-user',
  'notification',
  'packaging-location',
  'phone-book',
  'plus',
  'plus-circle-remove',
  'qr',
  'qr-alternative',
  'qr-iban',
  'qr-transfer',
  'refresh',
  'remove',
  'remove-big',
  'remove-circle',
  'search',
  'sendmoney',
  'settings',
  'share',
  'share-rectangle',
  'social-asist',
  'star',
  'star-fill',
  'tick',
  'tl',
  'transfer-two',
  'usd',
  'user',
  'vibrate-mode',
  'warning-circle',
  'warning-error',
]

describe('bundled assets', () => {
  it('ships only the fonts, icons and images folders', () => {
    const folders = fs
      .readdirSync(ASSETS_DIR, {withFileTypes: true})
      .map((entry) => (entry.isDirectory() ? entry.name : `${entry.name} (file)`))
      .sort()

    expect(folders).toEqual(['fonts', 'icons', 'images'])
  })

  it('ships exactly the Public Sans and Bricolage Grotesque fonts with their licences', () => {
    const fonts = relative(
      filesUnder(path.join(ASSETS_DIR, 'fonts')),
      path.join(ASSETS_DIR, 'fonts')
    )

    expect(fonts).toEqual(
      [
        'BricolageGrotesque-ExtraBold.ttf',
        'OFL-BricolageGrotesque.txt',
        'OFL-PublicSans.txt',
        'PublicSans-Bold.ttf',
        'PublicSans-ExtraBold.ttf',
        'PublicSans-Light.ttf',
        'PublicSans-Medium.ttf',
        'PublicSans-Regular.ttf',
        'PublicSans-SemiBold.ttf',
      ].sort()
    )
  })

  it('ships only the four Rottweiler illustrations as images', () => {
    expect(Object.keys(defaultThemeConfig.images).sort()).toEqual([
      'rott-asleep',
      'rott-curious',
      'rott-happy',
      'rott-sad',
    ])

    const imagesDir = path.join(ASSETS_DIR, 'images')
    const folders = fs
      .readdirSync(imagesDir, {withFileTypes: true})
      .map((entry) => (entry.isDirectory() ? entry.name : `${entry.name} (file)`))

    expect(folders).toEqual(['rott'])
    expect(relative(filesUnder(imagesDir), imagesDir)).toEqual(
      ['asleep', 'curious', 'happy', 'sad']
        .flatMap((name) => ['', '@2x', '@3x'].map((density) => `rott/rott-${name}${density}.png`))
        .sort()
    )
  })

  it('registers exactly the listed icons', () => {
    expect(Object.keys(defaultThemeConfig.icons).sort()).toEqual(ICON_KEYS)
  })

  it('has an svg file for every listed icon and no other svg', () => {
    const iconFiles = filesUnder(path.join(ASSETS_DIR, 'icons'))
      .map((file) => path.basename(file, '.svg'))
      .sort()

    expect(iconFiles).toEqual(ICON_KEYS)
  })

  it('points every generated require at an existing file', () => {
    const providersDir = path.resolve(__dirname, '../providers')
    const source = fs.readFileSync(path.join(providersDir, 'defaultThemeConfig.ts'), 'utf8')
    const required = [...source.matchAll(/require\('([^']+)'\)/g)].map(
      (match) => match[1] as string
    )

    expect(required).toHaveLength(
      Object.keys(defaultThemeConfig.images).length + Object.keys(defaultThemeConfig.icons).length
    )
    expect(required.filter((file) => !fs.existsSync(path.resolve(providersDir, file)))).toEqual([])
  })
})
