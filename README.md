# Birthday Surprise

A little birthday card for my best friend. 💌

[Open the live birthday card](https://jaz1nescodes.github.io/birthday-surprise/)

## Read the code

| File | What it contains |
| --- | --- |
| [index.html](index.html) | Page structure, music button and envelope artwork |
| [style.css](style.css) | Colors, typography, animations and screen sizes |
| [script.js](script.js) | Messages, navigation, gallery, cake, microphone and audio |
| [assets](assets/) | Images, audio and fonts |

## Find a section

- [Birthday greeting and screens](script.js#L73)
- [Diary letter](script.js#L270)
- [Five bubble messages](script.js#L287)
- [Birthday coupon](script.js#L297)
- [Photo captions and crops](script.js#L363)
- [Candle controls](script.js#L431)
- [Optional microphone](script.js#L510)
- [Countdown](script.js#L581)
- [Fireworks](script.js#L746)

## Preview locally

Download or clone the main branch. Keep the assets folder beside the HTML, CSS and JavaScript files. From the repository folder, start a local web server so the browser can load the countdown and fireworks audio.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/) in a browser. On Windows, you can use `py` in place of `python`.

## Live version

The main branch contains the readable source. GitHub Pages serves a self-contained copy on the [gh-pages branch](https://github.com/jaz1nesCodes/birthday-surprise/tree/gh-pages). Changes on main stay separate until published to gh-pages.
