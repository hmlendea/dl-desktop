[![Donate](https://img.shields.io/badge/-%E2%99%A5%20Donate-%23ff69b4)](https://hmlendea.go.ro/funding)
[![Latest Release](https://img.shields.io/github/v/release/hmlendea/dl-desktop)](https://github.com/hmlendea/dl-desktop/releases/latest)
[![Build Status](https://github.com/hmlendea/dl-desktop/actions/workflows/node.js.yml/badge.svg)](https://github.com/hmlendea/dl-desktop/actions/workflows/node.js.yml)
[![Security Scan](https://github.com/hmlendea/dl-desktop/actions/workflows/security.yml/badge.svg)](https://github.com/hmlendea/dl-desktop/actions/workflows/security.yml)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://gnu.org/licenses/gpl-3.0)

# Duolingo Desktop

An unofficial Linux desktop application for Duolingo that wraps the official web application in a dedicated Electron window and blocks common trackers.

![Preview screenshot](preview.png)

## 📑 Table of Contents

- [Capabilities](#capabilities)
- [Usage](#usage)
- [Known Limitations](#known-limitations)
- [System Requirements](#system-requirements)
- [Installation](#installation)
  - [CLI Installation](#cli-installation)
  - [Manual Installation](#manual-installation)
- [Development](#development)
  - [Requirements](#requirements)
  - [Setup](#setup)
  - [Build](#build)
  - [Run](#run)
- [GitHub Actions](#github-actions)
- [Contributing](#contributing)
- [Acknowledgements](#acknowledgements)
- [Security](#security)
- [Supporting the Project](#supporting-the-project)
- [License](#license)

## ✨ Capabilities

- Opens Duolingo in a standalone desktop window.
- Removes common tracking query parameters from requests.
- Blocks a small set of advertising, telemetry, and attribution domains.
- Sends Do Not Track and Global Privacy Control headers by default.

## 🚀 Usage

After installation, launch the application from your desktop menu. If you prefer to start it from a terminal, run:

```bash
dl-desktop
```

The application opens Duolingo directly and applies the built-in privacy filters automatically.

The window size and zoom factor can be set, while the application is closed, in the `window` entry of `~/.config/DL: language lessons/Preferences`.

## ⚠️ Known Limitations

- This is an unofficial client and depends on Duolingo's web application.
- Only the FlatHub package is officially supported in this repository.
- The AUR and Snap packages are community-maintained.
- Behaviour can change if Duolingo updates its web application.

## 🖥️ System Requirements

- **OS:** Linux
- **RAM:** 2 GB
- **Network:** An active internet connection
- **Desktop:** A graphical desktop environment capable of running Electron applications

## 📦 Installation

[![Obtain it from FlatHub](https://raw.githubusercontent.com/hmlendea/readme-assets/master/badges/stores/flathub.png)](https://flathub.org/apps/details/ro.go.hmlendea.DL-Desktop)
[![Obtain it from Snap Store](https://raw.githubusercontent.com/snapcore/snap-store-badges/master/EN/%5BEN%5D-snap-store-white.png)](https://snapcraft.io/duolingo-desktop)
[![Obtain it from AUR](https://raw.githubusercontent.com/hmlendea/readme-assets/master/install_from_aur.png)](https://aur.archlinux.org/packages/duolingo-desktop-bin/)
[![Obtain it from GitHub](https://raw.githubusercontent.com/hmlendea/readme-assets/master/badges/stores/github.png)](https://github.com/hmlendea/dl-desktop/releases)

The FlatHub package is the only distribution channel that is officially supported by this repository. The AUR and Snap packages are maintained by the community.

### CLI Installation

To install the FlatHub package:

```bash
flatpak install flathub ro.go.hmlendea.DL-Desktop
```

To install the Snap package:

```bash
snap install duolingo-desktop
```

On Arch Linux, install the AUR package with your preferred helper:

```bash
paru -S duolingo-desktop-bin
```

or, if you use `yay`:

```bash
yay -S duolingo-desktop-bin
```

### Manual Installation

Download and extract the Linux ZIP archive from the latest GitHub release. From the extracted application directory, run:

```bash
bash ./install-linux.sh
```

The installer copies the application to `$XDG_DATA_HOME/dl-desktop` (default: `~/.local/share/dl-desktop`) and registers its desktop entry and icon under `$XDG_DATA_HOME`. Launch the application from your desktop menu.

## 🛠️ Development

### Requirements

- [Node.js 24.x](https://nodejs.org/)
- npm

### Setup

```bash
npm install
```

### Build

```bash
npm run build
```

### Run

```bash
npm start
```

## ⚙️ GitHub Actions

| Workflow | Purpose | What it does |
|----------|---------|--------------|
| [Node.js CI](https://github.com/hmlendea/dl-desktop/blob/master/.github/workflows/node.js.yml) | Continuous integration | Installs dependencies with `npm ci`, runs the tests with `npm test`, and builds the Linux archive with `npm run build` on Node.js 24.x. |
| [Security](https://github.com/hmlendea/dl-desktop/blob/master/.github/workflows/security.yml) | Automated security scanning | Installs dependencies with `npm ci`, checks for vulnerable packages with `npm audit`, and runs CodeQL analysis for JavaScript and TypeScript on pushes, pull requests, and a weekly schedule. |

## 🤝 Contributing

You are welcome to submit any suggestion, feedback, or modification to this project.

When doing so, please:
- Maintain cross-platform compatibility
- Maintain the pull requests as focused and consistent with the existing code style
- Maintain your branch up-to-date with `master`
- Revise the documentation when behaviour changes
- Properly test all changes

## 🙏 Acknowledgements

- Duolingo, for the language-learning platform this application wraps.
- [creepertron95](https://github.com/creepertron95) for the icon artwork used by the application.
- All contributors who have helped maintain the project.

## 🔒 Security

For information on reporting security vulnerabilities, see [SECURITY.md](./SECURITY.md).

## 💖 Supporting the Project

Discovered a problem or have a suggestion? [Open an issue](https://github.com/hmlendea/dl-desktop/issues)!

If you find this project useful, consider [funding it](https://hmlendea.go.ro/funding) or starring ⭐️ it on GitHub!

[![Donate](https://raw.githubusercontent.com/hmlendea/readme-assets/master/donate_generic.png)](https://hmlendea.go.ro/funding)

## 📄 License

This project is being distributed under the GNU General Public License v3.0 or later.
See [LICENSE](./LICENSE) for further information.
