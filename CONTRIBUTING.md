# Contributing

Contributions are always welcome, no matter how large or small!

We want this community to be friendly and respectful to each other. Please follow it in all your interactions with the project. Before contributing, please read the [code of conduct](./CODE_OF_CONDUCT.md).

## Development workflow

This project is a monorepo managed using [Yarn workspaces](https://yarnpkg.com/features/workspaces). It contains the following packages:

- The library package in the root directory.
- An example app in the `examples/consumer-app/` directory.

To get started with the project, run `yarn` in the root directory to install the required dependencies for each package:

```sh
yarn
```

> Since the project relies on Yarn workspaces, you cannot use [`npm`](https://github.com/npm/cli) for development.

The [example app](examples/consumer-app/README.md) demonstrates usage of the library. You need to run it to test any changes you make. Its README lists what iOS and Android need, and the traps of a first build.

It is configured to use the local version of the library, so any changes you make to the library's source code will be reflected in the example app. Changes to the library's JavaScript code will be reflected in the example app without a rebuild, but native code changes will require a rebuild of the example app.

You can use various commands from the root directory to work with the project.

To start the packager:

```sh
yarn example
```

To run the example app on Android:

```sh
yarn example:android
```

To run the example app on iOS (after `bundle exec pod install` in `examples/consumer-app/ios`):

```sh
yarn example:ios
```

To confirm that the app is running with the new architecture, you can check the Metro logs for a message like this:

```sh
Running "UIExample" with {"fabric":true,"initialProps":{"concurrentRoot":true},"rootTag":1}
```

Note the `"fabric":true` and `"concurrentRoot":true` properties.

### Device checks

The example app has a menu of device checks: Theme tab, then **Library checks** at the bottom (`examples/consumer-app/src/features/checks`). Each entry is a screen that puts the cases of one change on screen, with the expected result next to each case, so they can be checked by eye on a simulator or a phone. Some defects only show on a device, such as a layout that collapses to zero height.

- The unit tests stay the gate. On a device, run the screens that cover the components your change touched.
- To add a screen, create it under `examples/consumer-app/src/features/checks/<name>` and add an entry to the menu in `ScenarioMenuScreen.tsx`. Do not change `App.tsx` to show it.
- CI typechecks the example app (`yarn typecheck:examples`) and runs its tests, so an API change that breaks a screen fails the build.

Make sure your code passes TypeScript, ESLint and Prettier. Run the following to verify:

```sh
yarn typecheck
yarn typecheck:examples
yarn lint
yarn format:check
```

Prettier owns formatting and ESLint owns code quality, so each has its own fix command:

```sh
yarn format
yarn lint:fix
```

`yarn lint --fix` will not fix formatting — ESLint no longer carries any formatting rules.

Remember to add tests for your change if possible. Run the unit tests by:

```sh
yarn test
```

### Commit message convention

We follow the [conventional commits specification](https://www.conventionalcommits.org/en) for our commit messages:

- `fix`: bug fixes, e.g. fix crash due to deprecated method.
- `feat`: new features, e.g. add new method to the module.
- `refactor`: code refactor, e.g. migrate from class components to hooks.
- `docs`: changes into documentation, e.g. add usage example for the module..
- `test`: adding or updating tests, e.g. add integration tests using detox.
- `chore`: tooling changes, e.g. change CI config.

Our pre-commit hooks verify that your commit message matches this format when committing.

### Linting and tests

[ESLint](https://eslint.org/), [Prettier](https://prettier.io/), [TypeScript](https://www.typescriptlang.org/)

We use [TypeScript](https://www.typescriptlang.org/) for type checking, [ESLint](https://eslint.org/) for code quality, [Prettier](https://prettier.io/) for formatting, and [Jest](https://jestjs.io/) for testing. The two linters have disjoint jobs: no formatting rule lives in ESLint.

The pre-commit hook does not merely check your staged files — it **rewrites** them, running Prettier, then `eslint --fix`, then Prettier again, and re-staging the result before type checking. Two consequences worth knowing:

- Your commit can contain changes you did not write, because the tools reformatted the file.
- Prettier and ESLint act on the whole file on disk, not just the staged hunks. If you staged part of a file with `git add -p` and left other edits unstaged, those edits get swept into the commit too. Commit whole files, or check `git show HEAD` afterwards.

CI re-runs the same checks and never rewrites anything, so anything the hook missed — or that was bypassed with `--no-verify` — fails the build instead.

### Publishing to npm

We use [release-it](https://github.com/release-it/release-it) to make it easier to publish new versions. It handles common tasks like bumping version based on semver, creating tags and releases etc.

To publish new versions, run the following:

```sh
yarn release
```

### Scripts

The `package.json` file contains various scripts for common tasks:

- `yarn`: setup project by installing dependencies.
- `yarn typecheck`: type-check files with TypeScript.
- `yarn lint`: lint files with ESLint.
- `yarn test`: run unit tests with Jest.
- `yarn example`: start the Metro server for the example app.
- `yarn example:android`: run the example app on Android.
- `yarn example:ios`: run the example app on iOS.

### Sending a pull request

> **Working on your first pull request?** You can learn how from this _free_ series: [How to Contribute to an Open Source Project on GitHub](https://app.egghead.io/playlists/how-to-contribute-to-an-open-source-project-on-github).

When you're sending a pull request:

- Prefer small pull requests focused on one change.
- Verify that linters and tests are passing.
- Review the documentation to make sure it looks good.
- Follow the pull request template when opening a pull request.
- For pull requests that change the API or implementation, discuss with maintainers first by opening an issue.
