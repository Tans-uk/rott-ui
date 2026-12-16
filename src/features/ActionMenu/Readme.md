## Action Menu

| Params   | Type                  | Description                                                                                                                    |
| -------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| title    | string                | Başlık alanı                                                                                                                   |
| subTitle | string                | Alt başlık alanı                                                                                                               |
| data     | ActionMenuDataProps[] | veri listesi                                                                                                                   |
| maxItem  | number                | Ekranda gorunmesi istenen item sayisi                                                                                          |

#### State Örneği

```tsx
const [showActionMenu, setShowActionMenu] = useState<boolean>(false)
```

#### Data Örneği

```tsx
const actionMenuData: ActionMenuDataProps[] = [
  {
    name: 'para-gonder',
    title: 'Para Gonder',
    action: () => {
      // eslint-disable-next-line no-console
      console.log('Para Gonder')
    },
  },
  {
    name: 'hesap-hareketleri-incele',
    title: 'Hesap Hareketleri Incele',
    action: () => {
      // eslint-disable-next-line no-console
      console.log('Hesap Hareketleri Incele')
    },
  },
  {
    name: 'fatura-ode',
    title: 'Fatura Öde',
    action: () => {
      // eslint-disable-next-line no-console
      console.log('Fatura Öde')
    },
  },
]
```

#### Örnek Kullanım - 1

```ts
// Action Menu Kullanımı. Komponent yerleştirilmez; kodun herhangi bir yerinden açılır.
ActionMenu.showActionMenu({
  title: 'Test Title',
  subTitle: 'Test Sub Title',
  data: actionMenuData,
})
```

#### Örnek Kullanım - 2

```ts
ActionMenu.showActionMenu({
  title: formatMessage('ACTION.MENU.TITLE'),
  subTitle: formatMessage('ACTION.MENU.TITLE'),
  maxItem: 7,
  data: [
    {
      title: formatMessage('ACTION.MENU.OPEN.PROFILE'),
      name: 'ACTION.MENU.OPEN.PROFILE'.toSeoFriendly(),
      action: () => {
        redirect('ProfileScreen')
      },
    },
    {
      title: formatMessage('ACTION.MENU.OPEN.SETTINGS'),
      name: 'ACTION.MENU.OPEN.SETTINGS'.toSeoFriendly(),
      action: () => {
        redirect('SettingsScreen')
      },
    },
  ],
})
```
