# VerifyScript contracts

The JSDoc comments of some functions in `packages/tla-ts/src` contain contracts: `@requires` states what a function needs, and `@ensures` states what it guarantees. VerifyScript proves them for all inputs.

```sh
pnpm install --frozen-lockfile
pnpm verify
```

Expected result: `330 verified, 0 diagnostics`.

The contracts cover hashes and fingerprints, comparison, binary searches, bit operations, characters and names, numbers and their text, tokens of patterns, and the text that goes to TLC, SMT solvers and TLAPS. `packages/tla-ts/verifyscript.tsconfig.json` lists the files. A `@requires` or a comment that names a limit marks a known limit of the function.

Files with the name `*-helpers.ts` hold functions that their neighbor calls. VerifyScript cannot check a file that is connected to `new Function` or to a JSON import, so the branch moves these functions into files without such imports. The behavior is the same.

`node verifyscript.test.mjs` calls the functions with generated inputs that meet their contracts. `verifyscript.unproved.json` holds the contracts of functions that VerifyScript cannot prove. This test also covers functions of `values.ts` that take TLA+ values.
