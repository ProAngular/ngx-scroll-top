<div align="center">
  <a href="https://www.ProAngular.com" target="_blank">
    <img alt="Pro Angular" src="https://raw.githubusercontent.com/ProAngular/ngx-scroll-top/refs/heads/main/public/images/pro-angular-logo.png" />
  </a>
  <h1 align="center">@proangular/ngx-scroll-top</h1>
  <p align="center">
    A small button for Angular that goes back to the top of the page.
  </p>
  <p align="center">
    <a href="https://www.ProAngular.com/demos/ngx-scroll-top">Demo</a>
    &nbsp;|&nbsp;
    <a href="https://www.npmjs.com/package/@proangular/ngx-scroll-top">npm</a>
    &nbsp;|&nbsp;
    <a href="https://github.com/ProAngular/ngx-scroll-top">GitHub</a>
  </p>
  <p align="center">
    <a href="https://www.npmjs.com/package/@proangular/ngx-scroll-top">
      <img alt="Version on npm" src="https://img.shields.io/npm/v/@proangular/ngx-scroll-top.svg" />
    </a>
    <a href="https://bundlephobia.com/package/@proangular/ngx-scroll-top">
      <img alt="Size" src="https://img.shields.io/bundlephobia/minzip/@proangular/ngx-scroll-top.svg" />
    </a>
    <a href="https://github.com/ProAngular/ngx-scroll-top/blob/main/LICENSE">
      <img alt="License" src="https://img.shields.io/npm/l/@proangular/ngx-scroll-top.svg" />
    </a>
  </p>
  <img alt="The button appears while the page scrolls down and leads back to the top" src="https://raw.githubusercontent.com/ProAngular/ngx-scroll-top/refs/heads/main/public/images/demo-scroll-top.gif" />
</div>

## Install

```sh
npm install @proangular/ngx-scroll-top
```

It only needs Angular itself. The major version matches the Angular major:

| Angular  | Install                                        |
| -------- | ---------------------------------------------- |
| 22       | `npm install @proangular/ngx-scroll-top@22`    |
| 21       | `npm install @proangular/ngx-scroll-top@21`    |
| 20       | `npm install @proangular/ngx-scroll-top@20`    |
| 19       | `npm install @proangular/ngx-scroll-top@19`    |
| 15 to 18 | Not tested                                     |
| 12 to 14 | `npm install @proangular/ngx-scroll-top@1.1.8` |

## Use

Add the component to the `imports` of the one that's on every page, usually the
root component:

```ts
import { NgxScrollTopComponent } from '@proangular/ngx-scroll-top';

@Component({
  imports: [NgxScrollTopComponent],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
```

Then put it in the template. Without any input it's a blue button with a white
arrow:

```angular
<ngx-scroll-top />
```

You can change its colors, size and position, and put your own content in it:

```angular
<ngx-scroll-top
  backgroundColor="#0D58C0"
  bottomOffset="420px"
  fontColor="#FFFAFA"
  fontSize="2rem"
  height="3rem"
  position="left"
  width="3rem"
  [displayAtYPosition]="1000"
  [zIndex]="1"
  >&#8686;</ngx-scroll-top
>
```

## Inputs

| Input                | Type                | Default   | What it does                                                                                    |
| -------------------- | ------------------- | --------- | ----------------------------------------------------------------------------------------------- |
| `backgroundColor`    | `string`            | `#0D58C0` | Color of the button, any value that CSS takes for `background-color`                            |
| `bottomOffset`       | `string \| number`  | `0px`     | How far the button stays above the bottom of the page, for example the height of your footer    |
| `displayAtYPosition` | `string \| number`  | `420px`   | How far somebody has to scroll down before the button appears                                   |
| `fontColor`          | `string`            | `#FFFFFF` | Color of the arrow or of your own content, any value that CSS takes for `color`                 |
| `fontSize`           | `string`            | `16px`    | Text size of your own content, any value that CSS takes for `font-size`                         |
| `height`             | `string`            | `40px`    | Height of the button                                                                            |
| `position`           | `'left' \| 'right'` | `right`   | The side of the window that the button is on                                                    |
| `width`              | `string`            | `40px`    | Width of the button                                                                             |
| `zIndex`             | `number`            | `999`     | The `z-index` of the button, in case it has to go above or below something like a sticky header |

`bottomOffset` and `displayAtYPosition` are in pixels, so `250` and `'250px'`
are the same.

## Contributing

Found a problem or have an idea?
[Open an issue](https://github.com/ProAngular/ngx-scroll-top/issues). If you'd
like to change something yourself, start with the
[contributing guide](https://github.com/ProAngular/ngx-scroll-top/blob/main/.github/CONTRIBUTING.md).
Thanks to everyone who helps out!

## Support

| Type                                                                                                                                                                    | Info                                                           |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------- |
| <img alt="Email" width="48" src="https://raw.githubusercontent.com/ProAngular/ngx-scroll-top/refs/heads/main/.github/images/ng-icons/email.svg" />                      | webmaster@codytolene.com                                       |
| <img alt="GitHub" width="48" src="https://raw.githubusercontent.com/ProAngular/ngx-scroll-top/refs/heads/main/.github/images/simple-icons/github.svg" />                | https://github.com/sponsors/CodyTolene                         |
| <img alt="Buy Me a Coffee" width="48" src="https://raw.githubusercontent.com/ProAngular/ngx-scroll-top/refs/heads/main/.github/images/simple-icons/buymeacoffee.svg" /> | https://www.buymeacoffee.com/codytolene                        |
| <img alt="Bitcoin" width="48" src="https://raw.githubusercontent.com/ProAngular/ngx-scroll-top/refs/heads/main/.github/images/simple-icons/bitcoin-btc-logo.svg" />     | bc1qfx3lvspkj0q077u3gnrnxqkqwyvcku2nml86wmudy7yf2u8edmqq0a5vnt |

## License

[MIT](https://github.com/ProAngular/ngx-scroll-top/blob/main/LICENSE)
