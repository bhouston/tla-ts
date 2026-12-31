// Checks the contracts in packages/tla-ts/src with generated inputs: node verifyscript.test.mjs
// It reads the clauses from the comments, and from verifyscript.unproved.json for functions
// that VerifyScript can't prove, and calls the original functions.
import { findCounterexample } from "@verifyscript/core";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const typescript = createRequire(import.meta.resolve("@verifyscript/core"))("typescript");
const only = process.argv[2];
const root =
  process.env.TLA_TS_SRC ?? fileURLToPath(new URL("packages/tla-ts/src/", import.meta.url));
const unproved = JSON.parse(
  readFileSync(new URL("verifyscript.unproved.json", import.meta.url), "utf8"),
);
const files = readdirSync(root, { recursive: true }).filter((file) => file.endsWith(".ts"));

const splitTop = (text) => {
  const parts = [""];
  let depth = 0;
  let quote = false;
  let escaped = false;
  for (const character of text.replaceAll("=>", "\u0001")) {
    if (character === '"' && !escaped) quote = !quote;
    escaped = character === "\\" && !escaped;
    if (!quote && "([{".includes(character)) depth++;
    if (!quote && ")]}".includes(character)) depth--;
    if (character === "," && depth === 0 && !quote) parts.push("");
    else parts[parts.length - 1] += character;
  }
  return parts.map((part) => part.replaceAll("\u0001", "=>").trim()).filter(Boolean);
};

// implies(a, b) must not evaluate b if a is false.
const makeLazy = (clause) => {
  const start = clause.search(/\bimplies\(/);
  if (start === -1) return clause;
  let end = start + 8;
  for (let depth = 1, quote = ""; depth > 0; end++) {
    const character = clause[end];
    if (quote) {
      if (character === "\\") end++;
      else if (character === quote) quote = "";
    } else if (character === '"') quote = character;
    else depth += character === "(" ? 1 : character === ")" ? -1 : 0;
  }
  const [left, ...right] = splitTop(clause.slice(start + 8, end - 1));
  return `${clause.slice(0, start)}(!(${left}) || (${makeLazy(right.join(", "))}))${makeLazy(clause.slice(end))}`;
};

const getParameters = (source, name) => {
  const declaration = new RegExp(
    `^(?:export )?(?:const ${name} = |function ${name})(?:<[^\\n(]*>)?\\(`,
    "m",
  ).exec(source);
  if (!declaration) return undefined;
  const start = declaration.index + declaration[0].length;
  let end = start;
  for (let depth = 1; depth > 0; end++)
    depth += source[end] === "(" ? 1 : source[end] === ")" ? -1 : 0;
  return splitTop(source.slice(start, end - 1)).map((part) => {
    const [, parameter, type = "", initial = ""] = /^(\w+)\??(?::\s*(.*?))?(?:\s=\s(.*))?$/s.exec(
      part,
    ) ?? [undefined, part];
    return {
      name: parameter,
      type:
        type.trim() ||
        (initial.startsWith('"')
          ? "string"
          : /^(?:true|false)$/.test(initial)
            ? "boolean"
            : initial
              ? "number"
              : ""),
    };
  });
};

const contracts = new Map();
for (const file of files) {
  const source = readFileSync(root + file, "utf8");
  const found = Object.entries(unproved[file] ?? {});
  for (const [, block, name] of source.matchAll(
    /^\/\*\*\n((?: \*[^\n]*\n)*?) \*\/\n(?:export )?(?:const|function) (\w+)/gm,
  ))
    if (/@(?:ensures|requires)/.test(block))
      found.push([
        name,
        [...block.matchAll(/@((?:numeric|requires|ensures) .*)/g)].map((match) => match[1]),
      ]);
  if (found.length === 0) continue;
  const entries = found.flatMap(([name, clauses]) => {
    const parameters = getParameters(source, name);
    if (!parameters) return (console.log(`no parameters: ${file} ${name}`), []);
    const get = (tag) =>
      clauses
        .filter((clause) => clause.startsWith(tag) && !clause.includes("old("))
        .map((clause) => clause.slice(tag.length + 1).replace(/^\w+: /, ""))
        .map(makeLazy);
    const names = parameters.map((parameter) => parameter.name).join(", ");
    return [
      {
        name,
        clauses,
        parameters,
        code: `{ name: ${JSON.stringify(name)}, call: ${name}, accepts: (${names}) => ${
          get("requires")
            .map((c) => `(${c})`)
            .join(" && ") || "true"
        }, ensures: (${[names, "result"].filter(Boolean).join(", ")}) => [${get("ensures").join(", ")}] }`,
      },
    ];
  });
  contracts.set(file, {
    entries,
    code: `\nexport const __contracts = ((forall) => [${entries.map((entry) => entry.code).join(",\n")}])((from, to, test) => { for (let at = from; at < to; at++) if (!test(at)) return false; return true; });\n`,
  });
}

registerHooks({
  resolve(specifier, context, next) {
    let error;
    for (const name of specifier.startsWith(".")
      ? [specifier, `${specifier}.ts`, `${specifier}/index.ts`]
      : [specifier])
      try {
        return next(name, context);
      } catch (caught) {
        error ??= caught;
      }
    throw error;
  },
  load(url, context, next) {
    if (url.endsWith("/packages/tla-ts/package.json"))
      return {
        format: "module",
        shortCircuit: true,
        source: `export const version = ${JSON.stringify(JSON.parse(readFileSync(new URL(url), "utf8")).version)};`,
      };
    const file = url.startsWith("file:") ? fileURLToPath(url) : "";
    if (!file.startsWith(root)) return next(url, context);
    const source =
      readFileSync(file, "utf8") + (contracts.get(file.slice(root.length))?.code ?? "");
    // Node can't strip parameter properties.
    return /constructor\(\s*(?:readonly|private|public)/.test(source)
      ? {
          format: "module",
          shortCircuit: true,
          source: typescript.transpileModule(source, {
            compilerOptions: { target: 99, module: 99 },
          }).outputText,
        }
      : { format: "module-typescript", shortCircuit: true, source };
  },
});

const FRAGMENTS = [
  "a",
  "b",
  "Z",
  "x1",
  "0",
  "9",
  "10",
  "_",
  "-",
  "/",
  ".",
  "..",
  "\\",
  "*",
  " ",
  "\n",
  "\t",
  '"',
  "'",
  "$",
  "@",
  "#",
  "!",
  ":",
  "(",
  ")",
  "<<",
  ">>",
  "<",
  ">",
  "|",
  ",",
  ";",
  "\0",
  "\x7f",
  "\u00a0",
  "é",
  "\u2028",
  "\ud83d",
  "\ude00",
  "WF_",
  "SF_",
  "IF",
  "2.5",
  "0x1f",
  "e3",
  "-b",
  ".tla.ts",
];
const WORDS = [
  -1,
  0,
  1,
  2,
  3,
  5,
  8,
  15,
  16,
  31,
  32,
  63,
  64,
  127,
  128,
  255,
  256,
  0xffff,
  0x10000,
  1e6,
  2 ** 30,
  2 ** 31 - 1,
  2 ** 31,
  -(2 ** 31),
  2 ** 32,
  2 ** 53 - 1,
];
const generate = (type, integer, clauses, name, isInt) => {
  const of = (list) => list[integer(0, list.length - 1)];
  const inner = (kind) => generate(kind, integer, clauses, name, isInt);
  const literals = [...clauses.join("\n").matchAll(/"(?:[^"\\\n]|\\.)*"/g)].map((match) =>
    JSON.parse(
      match[0]
        .replace(/\\x(..)/g, "\\u00$1")
        .replace(/\\v/g, "\\u000b")
        .replace(/\\0/g, "\\u0000"),
    ),
  );
  if (type === "string") {
    if (literals.length > 0 && integer(0, 3) === 0) return of(literals);
    return Array.from({ length: of([0, 1, 1, 1, 2, 3, 5]) }, () =>
      literals.length > 0 && integer(0, 4) === 0 ? of(literals) : of(FRAGMENTS),
    ).join("");
  }
  if (type === "number") {
    const numbers = clauses
      .join("\n")
      .match(/\b(?:0x[\da-f]+|\d+)\b/g)
      ?.map(Number) ?? [0];
    const whole = [
      () => of(numbers) + integer(-1, 1),
      () => of(numbers),
      () => integer(0, 6),
      () => integer(-3, 40),
      () => integer(0, 130),
      () => of(WORDS),
      () => integer(-(2 ** 31), 2 ** 31 - 1),
      () => integer(0, 0xffff),
    ];
    return of(
      isInt
        ? whole
        : [
            ...whole,
            () =>
              of([
                Number.NaN,
                Infinity,
                -Infinity,
                -0,
                0.5,
                1e-7,
                8.64e15,
                8.64e15 + 1,
                1e21,
                5e-324,
              ]),
            () => integer(-1e6, 1e6) / 1000,
          ],
    )();
  }
  if (type === "boolean") return integer(0, 1) === 1;
  if (type === "bigint")
    return of([
      () => BigInt(integer(-5, 5)),
      () => BigInt(of(WORDS)),
      () => (BigInt(integer(0, 2 ** 32 - 1)) << 32n) | BigInt(integer(0, 2 ** 32 - 1)),
    ])();
  if (/^(?:Uint8Array|Buffer)/.test(type))
    return Uint8Array.from({ length: integer(0, 9) }, () => integer(0, 255));
  if (type === "Int32Array")
    return Int32Array.from({ length: integer(0, 40) }, () =>
      of([0, 0, 1, -1, integer(-(2 ** 31), 2 ** 31 - 1)]),
    );
  const array =
    /^(?:readonly )?(?:\((.*)\)|([\w ]+))\[\]$/.exec(type) ??
    /^(?:Readonly)?Array<(.*)>$/.exec(type);
  if (array) {
    const element = array[1] ?? array[2];
    const made = Array.from({ length: of([0, 1, 2, 3, 5, 5, 12, 60]) }, () =>
      element === "number" ? integer(0, of([1, 6, 255])) : inner(element),
    );
    return /\[index - 1\] <= /.test(clauses.join()) ? made.sort((a, b) => a - b) : made;
  }
  const members = type.match(/"[^"]*"|[^|\s][^|]*/g) ?? [];
  if (members.length > 1) return inner(of(members).trim());
  if (type === "undefined") return undefined;
  if (type === "(character: string) => boolean")
    return of([(character) => character === ".", (character) => character < "a"]);
  if (type === 'LiveJunction["kind"]') return of(["And", "Or"]);
  if (type === 'Type["kind"]') return of(["Int", "Str", "Bool", "Set"]);
  if (/^".*"$/.test(type)) return JSON.parse(type);
  if (/^\d+$/.test(type)) return Number(type);
  throw new TypeError(type);
};

let checked = 0;
let failures = 0;
for (const [file, { entries }] of contracts) {
  if (only && !file.includes(only)) continue;
  const loaded = (await import(root + file)).__contracts;
  for (const { name, parameters, clauses } of entries) {
    const contract = loaded.find((each) => each.name === name);
    let accepted = 0;
    const end = performance.now() + 1000;
    const isInt = (parameter) =>
      clauses.includes("numeric int") ||
      new RegExp(`Number\\.isInteger\\(${parameter.name}\\)`).test(clauses.join());
    try {
      const failure = findCounterexample(
        (integer) =>
          parameters.map((parameter) =>
            generate(parameter.type, integer, clauses, parameter.name, isInt(parameter)),
          ),
        (input) => {
          accepted++;
          const values = input.map((item) =>
            typeof item === "function" ? item : structuredClone(item),
          );
          const result = contract.call(...values);
          return contract.ensures(...values, result).every((clause) => clause === true);
        },
        {
          numRuns: 20_000,
          accepts: (input) => performance.now() < end && contract.accepts(...input) === true,
        },
      );
      if (failure) {
        failures++;
        const values = structuredClone(failure.input);
        console.log(
          `FAILED ${file} ${name}`,
          failure.input,
          "->",
          contract.call(...values),
          "clauses",
          contract.ensures(...values, contract.call(...structuredClone(failure.input))),
        );
      } else if (accepted < 20) console.log(`few inputs (${accepted}): ${file} ${name}`);
      else checked++;
    } catch (error) {
      // generate throws the type of a parameter that it doesn't know, such as an object. The solver covers these functions.
      if (
        error instanceof TypeError &&
        parameters.some((parameter) => parameter.type.includes(error.message))
      )
        continue;
      failures++;
      console.log(`ERROR ${file} ${name}: ${error.stack.split("\n").slice(0, 2).join(" ")}`);
    }
  }
}

// The functions of values.ts take TLA+ values. Each generated value comes with a key that says what it means.
const v = await import(`${root}values.ts`);
const setKey = (keys) => `{${[...new Set(keys)].toSorted().join(",")}}`;
const mapKey = (pairs) =>
  `[${pairs
    .map(([key, item]) => `${key}->${item}`)
    .toSorted()
    .join(",")}]`;
const createValues = (integer) => {
  const of = (list) => list[integer(0, list.length - 1)];
  const makeShape = (depth) => {
    const kind = of(
      depth === 0
        ? ["int", "int", "string", "boolean"]
        : ["int", "string", "set", "set", "tuple", "record", "function"],
    );
    if (kind === "set") return { kind, element: makeShape(depth - 1) };
    if (kind === "tuple")
      return { kind, parts: Array.from({ length: integer(0, 3) }, () => makeShape(depth - 1)) };
    if (kind === "record")
      return { kind, names: ["a", "b", "zz"].slice(0, integer(1, 3)), part: makeShape(depth - 1) };
    if (kind === "function") return { kind, from: makeShape(0), to: makeShape(depth - 1) };
    return { kind };
  };
  const make = (shape) => {
    if (shape.kind === "int") {
      const value = of([integer(-2, 4), integer(-2, 4), 2147483647, -2147483648]);
      return { value, key: String(value) };
    }
    if (shape.kind === "string") {
      const value = of(["a", "b", "zz", "", "Z", "é", 'a"', "10"]);
      return { value, key: JSON.stringify(value) };
    }
    if (shape.kind === "boolean") {
      const value = of([true, false]);
      return { value, key: String(value) };
    }
    if (shape.kind === "set") return makeSet(shape.element);
    if (shape.kind === "tuple") {
      const parts = shape.parts.map(make);
      return {
        value: v.createTuple(parts.map((part) => part.value)),
        key: mapKey(parts.map((part, index) => [String(index + 1), part.key])),
      };
    }
    if (shape.kind === "record") {
      const fields = shape.names.map((name) => [name, make(shape.part)]);
      if (integer(0, 1)) fields.reverse();
      return {
        value: v.createRecord(fields.map(([name, part]) => [name, part.value])),
        key: mapKey(fields.map(([name, part]) => [JSON.stringify(name), part.key])),
      };
    }
    const pairs = new Map(
      Array.from({ length: integer(0, 3) }, () => make(shape.from)).map((from) => [
        from.key,
        [from, make(shape.to)],
      ]),
    );
    return {
      value: v.createFunction([...pairs.values()].map(([from, to]) => [from.value, to.value])),
      key: mapKey([...pairs.values()].map(([from, to]) => [from.key, to.key])),
      pairs: [...pairs.values()],
    };
  };
  const enumerated = (elements) => ({
    value: of([v.createSet, v.createEnumeratedSet])(elements.map((element) => element.value)),
    key: setKey(elements.map((element) => element.key)),
    keys: [...new Set(elements.map((element) => element.key))],
  });
  const makeSet = (element, isLazy = true) => {
    const plain = () => enumerated(Array.from({ length: integer(0, 4) }, () => make(element)));
    const kind = isLazy ? integer(0, 5) : 0;
    if (kind === 1 && element.kind === "int") {
      const low = integer(-2, 4);
      const high = integer(low - 2, low + 3);
      const keys = Array.from({ length: Math.max(0, high - low + 1) }, (_, index) =>
        String(low + index),
      );
      return { value: { kind: "Interval", low, high }, key: setKey(keys), keys };
    }
    if (kind === 2) {
      const [left, right, operator] = [plain(), plain(), of(["\\cup", "\\cap", "\\"])];
      const keys =
        operator === "\\cup"
          ? [...new Set([...left.keys, ...right.keys])]
          : left.keys.filter((key) => right.keys.includes(key) === (operator === "\\cap"));
      return {
        value: v.createSetOperation(operator, left.value, right.value, undefined),
        key: setKey(keys),
        keys,
      };
    }
    if (kind === 3 && element.kind === "set") {
      const base = plainOf(element.element, 3);
      const keys = Array.from({ length: 2 ** base.keys.length }, (_, mask) =>
        setKey(base.keys.filter((_key, index) => (mask >> index) & 1)),
      );
      return {
        value: { kind: "Subset", base: base.value, cost: undefined },
        key: setKey(keys),
        keys,
      };
    }
    if (kind === 4 && element.kind === "tuple" && element.parts.length > 1) {
      const factors = element.parts.map((part) => plainOf(part, 2));
      const keys = factors
        .reduce(
          (lists, factor) => lists.flatMap((list) => factor.keys.map((key) => [...list, key])),
          [[]],
        )
        .map((list) => mapKey(list.map((key, index) => [String(index + 1), key])));
      return {
        value: v.createProductSet(
          factors.map((factor) => factor.value),
          undefined,
        ),
        key: setKey(keys),
        keys,
      };
    }
    if (kind === 5) {
      const members = Array.from({ length: integer(0, 3) }, plain);
      const keys = [...new Set(members.flatMap((member) => member.keys))];
      return {
        value: v.createUnion(v.createSet(members.map((member) => member.value)), undefined),
        key: setKey(keys),
        keys,
      };
    }
    return plain();
  };
  const plainOf = (element, most) =>
    enumerated(Array.from({ length: integer(0, most) }, () => make(element)));
  return { integer, makeShape, make, makeSet };
};
const getKey = (value) => {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value !== "object") return String(value);
  if (v.isFunctionValue(value)) {
    const finite = v.toFiniteFunction(value);
    return mapKey(finite.domain.map((key, index) => [getKey(key), getKey(finite.range[index])]));
  }
  return setKey(v.toFiniteSet(value).elements.map(getKey));
};
const two = (g) => {
  const shape = g.makeShape(2);
  return [g.make(shape), g.make(shape)];
};
const twoSets = (g) => {
  const shape = g.makeShape(1);
  return [g.makeSet(shape), g.makeSet(shape)];
};
const twoPlainSets = (g) => {
  const shape = g.makeShape(1);
  return [g.makeSet(shape, false), g.makeSet(shape, false)].map((set) => ({
    ...set,
    value: v.createSet(v.toFiniteSet(set.value).elements),
  }));
};
const member = (g) => {
  const shape = g.makeShape(1);
  return [g.make(shape), g.makeSet(shape)];
};
const aFunction = (g) => {
  const shape = { kind: "function", from: g.makeShape(1), to: g.makeShape(1) };
  return [g.make(shape), g.make(shape), g.make(shape.from), g.make(shape.to)];
};
const properties = {
  valuesEqual: [two, ([a, b]) => v.valuesEqual(a.value, b.value) === (a.key === b.key)],
  isSameValue: [two, ([a, b]) => v.isSameValue(a.value, b.value) === (a.key === b.key)],
  isEqualLikeTlc: [two, ([a, b]) => v.isEqualLikeTlc(a.value, b.value) === (a.key === b.key)],
  compareValues: [two, ([a, b]) => (v.compareValues(a.value, b.value) === 0) === (a.key === b.key)],
  "compareValues order": [
    two,
    ([a, b]) =>
      Math.sign(v.compareValues(a.value, b.value)) ===
      -Math.sign(v.compareValues(b.value, a.value)),
  ],
  "compareValues transitive": [
    (g) => {
      const shape = g.makeShape(2);
      return [g.make(shape), g.make(shape), g.make(shape)];
    },
    ([a, b, c]) =>
      !(v.compareValues(a.value, b.value) <= 0 && v.compareValues(b.value, c.value) <= 0) ||
      v.compareValues(a.value, c.value) <= 0,
  ],
  getValueHash: [
    two,
    ([a, b]) => a.key !== b.key || v.getValueHash(a.value) === v.getValueHash(b.value),
  ],
  getValueFingerprint: [
    two,
    ([a, b]) =>
      (v.getValueFingerprint(a.value) === v.getValueFingerprint(b.value)) === (a.key === b.key),
  ],
  getValueKey: [
    two,
    ([a, b]) => (v.getValueKey(a.value) === v.getValueKey(b.value)) === (a.key === b.key),
  ],
  toFiniteSet: [twoSets, ([a]) => getKey(v.toFiniteSet(a.value)) === a.key],
  "toFiniteSet sorted": [
    twoSets,
    ([a]) =>
      v
        .toFiniteSet(a.value)
        .elements.every(
          (item, index, all) => index === 0 || v.compareValues(all[index - 1], item) < 0,
        ),
  ],
  getCardinality: [twoSets, ([a]) => v.getCardinality(a.value) === a.keys.length],
  isEmptySet: [twoSets, ([a]) => v.isEmptySet(a.value) === (a.keys.length === 0)],
  isFiniteSet: [twoSets, ([a]) => v.isFiniteSet(a.value)],
  isElementOf: [
    member,
    ([element, set]) => v.isElementOf(element.value, set.value) === set.keys.includes(element.key),
  ],
  getSortedUnion: [
    twoPlainSets,
    ([a, b]) => getKey(v.getSortedUnion(a.value, b.value)) === setKey([...a.keys, ...b.keys]),
  ],
  "getSortedUnion hash": [
    twoPlainSets,
    ([a, b]) => {
      v.getValueHash(a.value);
      v.getValueFingerprint(a.value);
      const union = v.getSortedUnion(a.value, b.value);
      const made = v.createSet([...a.value.elements, ...b.value.elements]);
      return (
        v.getValueHash(union) === v.getValueHash(made) &&
        v.getValueFingerprint(union) === v.getValueFingerprint(made)
      );
    },
  ],
  getSortedIntersection: [
    twoPlainSets,
    ([a, b]) =>
      getKey(v.getSortedIntersection(a.value, b.value)) ===
      setKey(a.keys.filter((key) => b.keys.includes(key))),
  ],
  getSortedDifference: [
    twoPlainSets,
    ([a, b]) =>
      getKey(v.getSortedDifference(a.value, b.value)) ===
      setKey(a.keys.filter((key) => !b.keys.includes(key))),
  ],
  findSortedIndex: [
    (g) => {
      const shape = g.makeShape(1);
      return [g.make(shape), g.makeSet(shape, false)];
    },
    ([element, set]) => {
      const { elements } = v.toFiniteSet(set.value);
      const at = v.findSortedIndex(elements, element.value);
      return at === -1 ? !set.keys.includes(element.key) : getKey(elements[at]) === element.key;
    },
  ],
  applyFunction: [
    aFunction,
    ([f]) => f.pairs.every(([from, to]) => getKey(v.applyFunction(f.value, from.value)) === to.key),
  ],
  updateFunction: [
    aFunction,
    ([f, , key, item]) =>
      getKey(v.updateFunction(f.value, [key.value], 0, () => item.value)) ===
      mapKey(f.pairs.map(([from, to]) => [from.key, from.key === key.key ? item.key : to.key])),
  ],
  "updateFunction hash": [
    aFunction,
    ([f, , key, item]) => {
      v.getValueHash(f.value);
      v.getValueFingerprint(f.value);
      const updated = v.updateFunction(f.value, [key.value], 0, () => item.value);
      const made = v.createFunction(
        updated.domain.map((from, index) => [from, updated.range[index]]),
      );
      return (
        v.getValueHash(updated) === v.getValueHash(made) &&
        v.getValueFingerprint(updated) === v.getValueFingerprint(made)
      );
    },
  ],
  combineFunctions: [
    aFunction,
    ([f, g]) =>
      getKey(v.combineFunctions(f.value, g.value)) ===
      mapKey(
        [
          ...f.pairs,
          ...g.pairs.filter(([from]) => !f.pairs.some(([known]) => known.key === from.key)),
        ].map(([from, to]) => [from.key, to.key]),
      ),
  ],
  getDomain: [
    aFunction,
    ([f]) => getKey(v.getDomain(f.value)) === setKey(f.pairs.map(([from]) => from.key)),
  ],
  getSequenceElements: [
    two,
    ([a]) => {
      if (!v.isFunctionValue(a.value)) return true;
      const elements = v.getSequenceElements(a.value);
      return (
        elements === undefined ||
        mapKey(elements.map((item, index) => [String(index + 1), getKey(item)])) === a.key
      );
    },
  ],
  "getSequenceElements defined": [
    two,
    ([a]) =>
      !v.isFunctionValue(a.value) ||
      (v.getSequenceElements(a.value) === undefined) ===
        !v.toFiniteFunction(a.value).domain.every((key, index) => key === index + 1),
  ],
  createSet: [
    (g) => {
      const shape = g.makeShape(1);
      return Array.from({ length: g.integer(0, 40) }, () => g.make(shape));
    },
    (items) =>
      getKey(v.createSet(items.map((item) => item.value))) ===
      setKey(items.map((item) => item.key)),
  ],
  getRepeatedKey: [
    (g) => {
      const shape = g.makeShape(1);
      return Array.from({ length: g.integer(0, 5) }, () => g.make(shape));
    },
    (items) =>
      (v.getRepeatedKey(items.map((item) => item.value)) === undefined) ===
      (new Set(items.map((item) => item.key)).size === items.length),
  ],
  getLazySubsetAt: [
    (g) => {
      const shape = g.makeShape(1);
      const base = g.makeSet(shape, false);
      return [base, { value: g.integer(-1, 5) }];
    },
    ([base, size]) => {
      const set =
        size.value < 0
          ? { kind: "Subset", base: base.value, cost: undefined }
          : { kind: "KSubset", base: base.value, size: size.value, cost: undefined };
      const subsets = v.getLazySubsets(set, 0);
      if (subsets === undefined) return size.value > base.keys.length;
      const seen = new Set(
        Array.from({ length: v.getLazySubsetCount(subsets) }, (_, index) =>
          getKey(v.getLazySubsetAt(subsets, index)),
        ),
      );
      return (
        seen.size === v.getLazySubsetCount(subsets) &&
        (size.value >= 0 || seen.size === 2 ** base.keys.length)
      );
    },
  ],
};
for (const [name, [make, holds]] of Object.entries(properties)) {
  if (only && !`values ${name}`.includes(only)) continue;
  let current;
  try {
    const failure = findCounterexample(
      (integer) => (current = make(createValues(integer))),
      holds,
      { numRuns: 20_000 },
    );
    if (failure) {
      failures++;
      console.log(
        `FAILED values.ts ${name}`,
        failure.input.map((item) => item.key ?? item.value),
        JSON.stringify(failure.input.map((item) => item.value)).slice(0, 300),
      );
    } else checked++;
  } catch (error) {
    failures++;
    console.log(
      `ERROR values.ts ${name}`,
      current?.map((item) => item.key ?? item.value),
      error.stack.split("\n").slice(0, 5).join(" "),
    );
  }
}
console.log(`${checked} functions keep their contract on generated inputs, ${failures} do not`);
process.exit(failures === 0 ? 0 : 1);
