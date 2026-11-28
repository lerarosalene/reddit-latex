# LaTeX for Reddit

[![release](https://github.com/lerarosalene/reddit-latex/actions/workflows/release.yml/badge.svg?branch=main&event=workflow_dispatch)](https://github.com/lerarosalene/reddit-latex/actions/workflows/release.yml)

Intended as a successor to [MathJax for reddit](https://github.com/acarapetis/mathjax-for-reddit/).

## Installation

1. Install a userscript manager, preferably [Tampermonkey](https://www.tampermonkey.net/)
2. Proceed to https://github.com/lerarosalene/reddit-latex/releases/latest/download/reddit-latex.user.js
3. The userscript manager should automatically intercept navigation and display a prompt to install the userscript
4. Updates are handled automatically, if you don't want that, disable them during installation

## Features

- Renders LaTeX inside both inline code and code blocks to SVG images, **both on old and new Reddit**
- Embeds styles into SVGs, preserves features like `[(;\begin{array}{c:c}a&b\\c&d\end{array};)]`
- Uses MathJax's ui/safe extension to prevent code injections
- No polling, uses MutationObserver to react to changes to the DOM
- Bundles all required MathJax features (thanks to [`esbuild`](https://github.com/evanw/esbuild))
    - Cons
        - Gargantuan install size for a userscript (3+ MB)
    - Pros
        - Once it's installed, no unnecessary network trips when opening Reddit

Unlike MathJax for Reddit, this userscript doesn't process naked LaTeX outside of code blocks. The only correct syntax to use it is:

    With inline code: `[; inline math here ;]` or `[(; display math here ;)]`
    For code blocks, indent with 4 spaces:
        [; latex here ;]
    Or
        [(; latex here ;)]

Triple backticks are technically supported, but be aware that they break code blocks on old Reddit, so please don't use them.

In code *blocks* LaTeX is automatically rendered as display math regardless of the marker type (`[;` vs `[(;`).
