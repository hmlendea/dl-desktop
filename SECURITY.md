# Security Policy

This policy defines the process for responsible vulnerability reporting, coordinated remediation, and supported release channels for this repository.

## 📑 Table of Contents

- [Supported Versions](#-supported-versions)
- [Reporting a Vulnerability](#-reporting-a-vulnerability)
- [Scope](#-scope)
- [Disclosure Policy](#-disclosure-policy)
- [Automated Security Scanning](#-automated-security-scanning)

## 🛡️ Supported Versions

Use this table to indicate which project versions currently receive security maintenance.

| Version | Distribution Method | Supported |
|---------|--------------------|-----------|
| Latest version | FlatHub | ✅ |
| Latest version | AppImage | ❌ |
| Latest version | AUR | ❌ |
| Latest version | GitHub Releases | ❌ |
| Latest version | Snap Store | ❌ |
| Latest version | Unofficial third-party distribution channels | ❌ |
| Preceding versions | Any distribution channel | ❌ |

## 🚨 Reporting a Vulnerability

Please do not disclose suspected vulnerabilities publicly before maintainers have had an opportunity to validate and remediate them.

To report a vulnerability:
- [GitHub Security Advisories](https://github.com/hmlendea/dl-desktop/security/advisories)
- Contact the maintainers directly

## 📌 Scope

The subsequent report categories are in scope for this repository:
- Electron application vulnerabilities within this repository's source code
- Packaging and distribution artefacts maintained by this repository (FlatHub support scope)

The subsequent categories are out of scope unless explicitly stated to the contrary:
- Vulnerabilities in third-party services or upstream Duolingo web infrastructure
- Community-maintained distribution channels (AUR and Snap packaging)

## 📢 Disclosure Policy

This project follows coordinated disclosure:
1. Vulnerabilities are investigated privately.
2. A remediation plan is prepared and validated.
3. Public disclosure is published after a fix, mitigation, or agreed risk decision is available.
4. Credit is attributed in accordance with reporter preference and project policy.

## � Automated Security Scanning

This repository runs automated security scans on every push and pull request to `master`, and weekly on a schedule. The scan includes:
- **CodeQL analysis** for vulnerabilities in the JavaScript and TypeScript source code.
- **npm audit** for known vulnerabilities in the Node.js dependencies declared in `package-lock.json`.

Results are published to the [Security](https://github.com/hmlendea/dl-desktop/security) tab and the [Actions](https://github.com/hmlendea/dl-desktop/actions/workflows/security.yml) workflow page.

## �🙏 Recognition

We appreciate responsible disclosure. Reporters who desire public attribution may be acknowledged in release notes, advisories, or a dedicated acknowledgements section.