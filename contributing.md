# Contributing

Found a fault, or missing something? [Open an issue](https://github.com/HasimMolla/Nirmaan-ui/issues) first, so nobody does the work twice.

## Run it

You need Node 24 and pnpm.

```bash
pnpm install
pnpm dev
```

## Add a component

1. Write `components/dashlet/<name>.tsx`. The comment above the component becomes its description on the site, and the comments above its props fill the table of props.
2. Write `components/demos/<name>.tsx` with a default export. It is the live example.
3. Add `<name>` to `config/catalog.ts`.
4. Run `pnpm skill`, so coding agents learn about it too.

The documentation page, the search entry, the install file and the answer of the MCP server are made from these. A finished screen works the same way, in `components/dashboards/`.

## House rules

- A component may import React, Pika icons, `lib/utils`, `lib/dashlet` and other components. Nothing else.
- Use the colours of the theme, so every colour, every card style and dark mode keep working.
- Colour never carries a meaning alone. Add a shape or a word.
- Everything works from the keyboard, and every chart can turn into a table.
- Size with container queries. A component has to fit a narrow column on a wide screen.
- Example data is made up and stays believable: no real people, no real companies.

## Before you open a pull request

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```
