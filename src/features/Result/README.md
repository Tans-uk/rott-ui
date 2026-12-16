# ResultScreen

A full screen that shows the outcome of an operation: a header, an image, a title, a description
and action buttons. For the full reference see
[docs/docs/components/result.md](../../../docs/docs/components/result.md).

`ResultScreen` reads everything from `route.params` (`ResultScreenParamModel`):

| Param       | Type                   | Required | Description                                          |
| ----------- | ---------------------- | -------- | ---------------------------------------------------- |
| state       | `ImageTypes`           | yes      | Name of the image to show, for example `rott-happy`. |
| header      | `string`               | no       | Header title.                                        |
| title       | `string`               | no       | Title under the image.                               |
| description | `string`               | no       | Text above the action buttons.                       |
| actions     | `ResultActionModel[]`  | no       | Buttons: `title`, `action`, and optional `variant`.  |
| fontSize    | `Size`                 | no       | Font size of the texts.                              |

## Example

```tsx
import {ResultScreen} from '@tansuk/rott-ui'
import type {ResultActionModel} from '@tansuk/rott-ui'

const actions: ResultActionModel[] = [
  {title: 'Done', variant: 'primary', action: () => navigation.navigate('Home')},
  {title: 'View details', variant: 'secondary-outline', action: () => showDetails()},
]

<ResultScreen
  route={{
    params: {
      state: 'rott-happy',
      header: 'Order',
      title: 'Order confirmed',
      description: 'We sent the details to your email',
      actions,
    },
  }}
/>
```
