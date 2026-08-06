# Contributing to ReceiptGPT

Welcome! We are excited that you want to contribute. To keep this repository clean, maintainable, and aligned with enterprise engineering standards, we enforce the following guidelines.

---

## Git Workflow and Branching Strategy

We use a simplified version of Git Flow. All development should take place on branch checkouts derived from `main`.

### Branch Naming Conventions

- **Features**: `feature/short-description` (e.g., `feature/ocr-enhancement`)
- **Bug Fixes**: `bugfix/short-description` or `fix/short-description` (e.g., `bugfix/token-refresh-error`)
- **Hotfixes**: `hotfix/urgent-description` (e.g., `hotfix/db-connection-leak`)
- **Documentation**: `docs/short-description` (e.g., `docs/api-routes`)
- **Refactoring**: `refactor/short-description` (e.g., `refactor/express-routing`)

---

## Commit Message Guidelines

We enforce the **Conventional Commits** specification. Commit messages should be structured as follows:

```
<type>(<scope>): <description>

[optional body]
```

### Allowed Types

- `feat`: A new feature for the application.
- `fix`: A bug fix.
- `docs`: Documentation-only changes.
- `style`: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc).
- `refactor`: A code change that neither fixes a bug nor adds a feature.
- `perf`: A code change that improves performance.
- `test`: Adding missing tests or correcting existing tests.
- `chore`: Changes to the build process, auxiliary tools, or libraries (e.g., updating npm packages).

### Example Commit Messages

- `feat(auth): add firebase id token verification middleware`
- `fix(ocr): catch image processing exceptions in sharp`
- `docs(readme): update postgres setup instructions`
- `style(frontend): format tailwind classes on upload page`

---

## Pull Request Guidelines

1. **Keep PRs focused**: A PR should ideally do one thing (e.g., solve one issue or add one feature). Avoid bundling multiple unrelated changes.
2. **Sync your branch**: Before creating a PR, make sure your branch is up-to-date with `main` to prevent merge conflicts.
3. **Tests and Verification**: Ensure that the local linter, formatter, and compiler pass cleanly.
4. **Description**: Fill out the Pull Request Template completely. Explain _what_ was changed, _why_ it was changed, and _how_ it was tested.

---

## Coding Standards

### TypeScript & JavaScript

- Use strict TypeScript checking (`"strict": true` is enforced in `tsconfig.json`).
- Prefer functional components and React Hooks on the frontend.
- Avoid using `any`; define explicit types or interfaces for all data structures, network requests, and function parameters.
- Structure business logic into services and database queries into repositories on the backend.

### Code Formatting

- Formatting is managed globally by **Prettier**.
- Ensure your editor is configured to use the local `.prettierrc.json` and format on save.
- Run `npm run format` to manually format files before staging.
