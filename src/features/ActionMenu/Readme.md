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
  title: formatMessage('DASHBOARD.CARD.SEND'),
  subTitle: formatMessage('DASHBOARD.CARD.SEND'),
  maxItem: 7,
  data: [
    {
      title: formatMessage('DASHBOARD.BUTTON.MONEY.TRANSFER.TO.PTT.ACCOUNT'),
      name: 'DASHBOARD.BUTTON.MONEY.TRANSFER.TO.PTT.ACCOUNT'.toSeoFriendly(),
      action: () => {
        redirect('PTTAccountTransferScreen')
      },
    },
    {
      title: formatMessage('DASHBOARD.BUTTON.MONEY.TRANSFER.TO.MOBILE'),
      name: 'DASHBOARD.BUTTON.MONEY.TRANSFER.TO.PTT.ACCOUNT'.toSeoFriendly(),
      action: () => {
        redirect('MobileTransferScreen')
      },
    },
  ],
})
```
