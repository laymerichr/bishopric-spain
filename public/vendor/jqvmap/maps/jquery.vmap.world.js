ed below.

### searchPlaces

Type: `Array<string>`.
Default: See below.

An array of places that [`search()`] will check in each directory as it moves up the directory tree.
Each place is relative to the directory being searched, and the places are checked in the specified order.

**Default `searchPlaces`:**

```js
[
  'package.json',
  `.${moduleName}rc`,
  `.${moduleName}rc.json`,
  `.${moduleName}rc.yaml`,
  `.${moduleName}rc.yml`,
  `.${moduleName}rc.js`,
  `${moduleName}.config.js`,
]
```

Create your own array to search more, fewer, or altogether different places.

Every item in `searchPlaces` needs to have a loader in [`loaders`] that corresponds to its extension.
(Common extensions are covered by default loaders.)
Read more about [`loaders`] below.

`package.json` is a special value: When it is included in `searchPlaces`, Cosmiconfig will always parse it as JSON and load a property within it, not the whole file.
That property is defined with the [`packageProp`] option, and defaults to your module name.

Examples, with a module named `porgy`:

```js
// Disallow extensions on rc files:
[
  'package.json',
  '.porgyrc',
  'porgy.config.js'
]

// ESLint searches for configuration in these places:
[
  '.eslintrc.js',
  '.eslintrc.yaml',
  '.eslintrc.yml',
  '.eslintrc.json',
  '.eslintrc',
  'package.json'
]

// Babel looks in fewer places:
[
  'package.json',
  '.babelrc'
]

// Maybe you want to look for a wide variety of JS flavors:
[
  'porgy.config.js',
  'porgy.config.mjs',
  'porgy.config.ts',
  'porgy.config.coffee'
]
// ^^ You will need to designate custom loaders to tell
// Cosmiconfig how to handle these special JS flavors.

// Look within a .config/ subdirectory of every searched directory:
[
  'package.json',
  '.porgyrc',
  '.config/.porgyrc',
  '.porgyrc.json',
  '.config/.porgyrc.json'
]
```

### loaders

Type: `Object`.
Default: See below.

An object that maps extensions to the loader functions responsible for loading and parsing files with those extensions.

Cosmiconfig exposes its default loaders for `.js`, `.json`, and `.yaml` as `cosmiconfig.loadJs`, `cosmiconfig.loadJson`, and `cosmiconfig.loadYaml`, respectively.

**Default `loaders`:**

```js
{
  '.json': cosmiconfig.loadJson,
  '.yaml': cosmiconfig.loadYaml,
  '.yml': cosmiconfig.loadYaml,
  '.js': cosmiconfig.loadJs,
  noExt: cosmiconfig.loadYaml
}
```

(YAML is a superset of JSON; which means YAML parsers can parse JSON; which is how extensionless files can be either YAML *or* JSON with only one parser.)

**If you provide a `loaders` object, your object will be *merged* with the defaults.**
So you can override one or two without having to override them all.

**Keys in `loaders`** are extensions (starting with a period), or `noExt` to specify the loader for files *without* extensions, like `.soursocksrc`.

**Values in `loaders`** are either a loader function (described below) or an object with `sync` and/or `async` properties, whose values are loader functions.

**The most common use case for custom loaders value is to load extensionless `rc` files as strict JSON**, instead of JSON *or* YAML (the default).
To accomplish that, provide the following `loaders` value:

```js
{
  noExt: cosmiconfig.loadJson
}
```

If you want to load files that are not handled by the loader functions Cosmiconfig exposes, you can write a custom loader function or use one from NPM if it exists.

**Third-party loaders:**

- [@endemolshinegroup/cosmiconfig-typescript-loader](https://github.com/EndemolShineGroup/cosmiconfig-typescript-loader)

**Use cases for custom loader function:**

- Allow configuration syntaxes that aren't handled by Cosmiconfig's defaults, like JSON5, INI, or XML.
- Allow ES2015 modules from `.mjs` configuration files.
- Parse JS files with Babel before deriving the configuration.

**Custom loader functions** have the following signature:

```js
// Sync
(filepath: string, content: string) => Object | null

// Async
(filepath: string, content: string) => Object | null | Promise<Object | null>
```

Cosmiconfig reads the file when it checks whether the file exists, so it will provide you with both the file's path and its content.
Do whatever you need to, and return either a configuration object or `null` (or, for async-only loaders, a Promise that resolves with one of those).
`null` indicates that no real configuration was found and the search should continue.

It's easiest if you make your custom loader function synchronous.
Then it can be used regardless of whether you end up calling [`search()`] or [`searchSync()`], [`load()`] or [`loadSync()`].
If you want or need to provide an async-only loader, you can do so by making the value of `loaders` an object with an `async` property whose value is the async loader.
You can also add a `sync` property to designate a sync loader, if you want to use both async and sync search and load functions.

A few things to note:

- If you use a custom loader, be aware of whether it's sync or async and how that aligned with your usage of sync or async search and load functions.
- **Special JS syntax can also be handled by using a `require` hook**, because `cosmiconfig.loadJs` just uses `require`.
  Whether you use custom loaders or a `require` hook is up to you.

Examples:

```js
// Allow JSON5 syntax:
{
  '.json': json5Loader
}

// Allow XML, and treat sync and async separately:
{
  '.xml': { async: asyncXmlLoader, sync: syncXmlLoader }
}

// Allow a special configuration syntax of your own creation:
{
  '.special': specialLoader
}

// Allow many flavors of JS, using custom loaders:
{
  '.mjs': esmLoader,
  '.ts': typeScriptLoader,
  '.coffee': coffeeScriptLoader
}

// Allow many flavors of JS but rely on require hooks:
{
  '.mjs': cosmiconfig.loadJs,
  '.ts': cosmiconfig.loadJs,
  '.coffee': cosmiconfig.loadJs
}
```

### packageProp

Type: `string | Array<string>`.
Default: `` `${moduleName}` ``.

Name of the property in `package.json` to look for.

Use a period-delimited string or an array of strings to describe a path to nested properties.

For example, the value `'configs.myPackage'` or `['configs', 'myPackage']` will get you the `"myPackage"` value in a `package.json` like this:

```json
{
  "configs": {
    "myPackage": {..}
  }
}
```

If nested property names within the path include periods, you need to use an array of strings. For example, the value `['configs', 'foo.bar', 'baz']` will get you the `"baz"` value in a `package.json` like this:

```json
{
  "configs": {
    "foo.bar": {
      "baz": {..}
    }
  }
}
```

If a string includes period but corresponds to a top-level property name, it will not be interpreted as a period-delimited path. For example, the value `'one.two'` will get you the `"three"` value in a `package.json` like this:

```json
{
  "one.two": "three",
  "one": {
    "two": "four"
  }
}
```

### stopDir

Type: `string`.
Default: Absolute path to your home directory.

Directory where the search will stop.

### cache

Type: `boolean`.
Default: `true`.

If `false`, no caches will be used.
Read more about ["Caching"](#caching) below.

### transform

Type: `(Result) => Promise<Result> | Result`.

A function that transforms the parsed configuration. Receives the [result].

If using [`search()`] or [`load()`] \(which are async), the transform function can return the transformed result or return a Promise that resolves with the transformed result.
If using [`searchSync()`] or [`loadSync()`], the function must be synchronous and return the transformed result.

The reason you might use this option — instead of simply applying your transform function some other way — is that *the transformed result will be cached*. If your transformation involves additional filesystem I/O or other potentially slow processing, you can use this option to avoid repeating those steps every time a given configuration is searched or loaded.

### ignoreEmptySearchPlaces

Type: `boolean`.
Default: `true`.

By default, if [`search()`] encounters an empty file (containing nothing but whitespace) in one of the [`searchPlaces`], it will ignore the empty file and move on.
If you'd like to load empty configuration files, instead, set this option to `false`.

Why might you want to load empty configuration files?
If you want to throw an error, or if an empty configuration file means something to your program.

## Caching

As of v2, cosmiconfig uses caching to reduce the need for repetitious reading of the filesystem or expensive transforms. Every new cosmiconfig instance (created with `cosmiconfig()`) has its own caches.

To avoid or work around caching, you can do the following:

- Set the `cosmiconfig` option [`cache`] to `false`.
- Use the cache-clearing methods [`clearLoadCache()`], [`clearSearchCache()`], and [`clearCaches()`].
- Create separate instances of cosmiconfig (separate "explorers").

## Differences from [rc](https://github.com/dominictarr/rc)

[rc](https://github.com/dominictarr/rc) serves its focused purpose well. cosmiconfig differs in a few key ways — making it more useful for some projects, less useful for others:

- Looks for configuration in some different places: in a `package.json` property, an rc file, a `.config.js` file, and rc files with extensions.
- Built-in support for JSON, YAML, and CommonJS formats.
- Stops at the first configuration found, instead of finding all that can be found up the directory tree and merging them automatically.
- Options.
- Asynchronous by default (though can be run synchronously).

## Contributing & Development

Please note that this project is released with a [Contributor Code of Conduct](CODE_OF_CONDUCT.md). By participating in this project you agree to abide by its terms.

And please do participate!

[result]: #result

[`load()`]: #explorerload

[`loadsync()`]: #explorerloadsync

[`search()`]: #explorersearch

[`searchsync()`]: #explorersearchsync

[`clearloadcache()`]: #explorerclearloadcache

[`clearsearchcache()`]: #explorerclearsearchcache

[`clearcaches()`]: #explorerclearcaches

[`packageprop`]: #packageprop

[`cache`]: #cache

[`stopdir`]: #stopdir

[`searchplaces`]: #searchplaces

[`loaders`]: #loaders

[`cosmiconfigoptions`]: #cosmiconfigoptions
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             #!/usr/bin/env node
/* crc32.js (C) 2014-present SheetJS -- http://sheetjs.com */
/* eslint-env node */
/* vim: set ts=2 ft=javascript: */
/*jshint node:true */

var X/*:CRC32Module*/;
try { X = require('../'); } catch(e) { X = require('crc-32'); }

function help()/*:number*/ {
[
"usage: crc32 [options] [filename]",
"",
"Options:",
"    -h, --help           output usage information",
"    -V, --version        output the version number",
"    -S, --seed=<n>       use integer seed as starting value (rolling CRC)",
"    -H, --hex-seed=<h>   use hex seed as starting value (rolling CRC)",
"    -d, --signed         print result with format `%d` (default)",
"    -u, --unsigned       print result with format `%u`",
"    -x, --hex            print result with format `%0.8x`",
"    -X, --HEX            print result with format `%0.8X`",
"    -F, --format=<s>     use specified printf format",
"",
"Set filename = '-' or pipe data into crc32 to read from stdin",
"Default output mode is signed (-d)",
""
].forEach(function(l) { console.log(l); });
	return 0;
}

function version()/*:number*/ { console.log(X.version); return 0; }

var fs = require('fs');
require('exit-on-epipe');

function die(msg/*:string*/, ec/*:?number*/)/*:void*/ { console.error(msg); process.exit(ec || 0); }

var args/*:Array<string>*/ = process.argv.slice(2);
var filename/*:string*/ = "";
var fmt/*:string*/ = "";
var seed = 0, r = 10;

for(var i = 0; i < args.length; ++i) {
	var arg = args[i];
	if(arg.charCodeAt(0) != 45) { if(filename === "") filename = arg; continue; }
	var m = arg.indexOf("=") == -1 ? arg : arg.substr(0, arg.indexOf("="));
	switch(m) {
		case "-": filename = "-"; break;

		case "--help":     case "-h": process.exit(help()); break;
		case "--version":  case "-V": process.exit(version()); break;

		case "--signed":   case "-d": fmt = "%d"; break;
		case "--unsigned": case "-u": fmt = "%u"; break;
		case "--hex":      case "-x": fmt = "%0.8x"; break;
		case "--HEX":      case "-X": fmt = "%0.8X"; break;
		case "--format":   case "-F":
			fmt = ((m!=arg) ? arg.substr(m.length+1) : args[++i])||""; break;

		case "--hex-seed": case "-H": r = 16;
		/* falls through */
		case "--seed":     case "-S":
			seed=parseInt((m!=arg) ? arg.substr(m.length+1) : args[++i], r)||0; break;

		default: die("crc32: unrecognized option `" + arg + "'", 22);
	}
}

if(!process.stdin.isTTY) filename = filename || "-";
if(filename.length===0) die("crc32: must specify a filename ('-' for stdin)",1);

var crc32 = seed;
// $FlowIgnore -- Writable is callable but type sig disagrees
var writable = require('stream').Writable();
writable._write = function(chunk, e, cb) { crc32 = X.buf(chunk, crc32); cb(); };
writable._writev = function(chunks, cb) {
	chunks.forEach(function(c) { crc32 = X.buf(c.chunk, crc32);});
	cb();
};
writable.on('finish', function() {
	console.log(fmt === "" ? crc32 : require("printj").sprintf(fmt, crc32));
});

if(filename === "-") process.stdin.pipe(writable);
else if(fs.existsSync(filename)) fs.createReadStream(filename).pipe(writable);
else die("crc32: " + filename + ": No such file or directory", 2);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            {
  "core-js": [
    "es.symbol",
    "es.symbol.description",
    "es.symbol.async-iterator",
    "es.symbol.has-instance",
    "es.symbol.is-concat-spreadable",
    "es.symbol.iterator",
    "es.symbol.match",
    "es.symbol.match-all",
    "es.symbol.replace",
    "es.symbol.search",
    "es.symbol.species",
    "es.symbol.split",
    "es.symbol.to-primitive",
    "es.symbol.to-string-tag",
    "es.symbol.unscopables",
    "es.aggregate-error",
    "es.array.concat",
    "es.array.copy-within",
    "es.array.every",
    "es.array.fill",
    "es.array.filter",
    "es.array.find",
    "es.array.find-index",
    "es.array.flat",
    "es.array.flat-map",
    "es.array.for-each",
    "es.array.from",
    "es.array.includes",
    "es.array.index-of",
    "es.array.is-array",
    "es.array.iterator",
    "es.array.join",
    "es.array.last-index-of",
    "es.array.map",
    "es.array.of",
    "es.array.reduce",
    "es.array.reduce-right",
    "es.array.reverse",
    "es.array.slice",
    "es.array.some",
    "es.array.sort",
    "es.array.species",
    "es.array.splice",
    "es.array.unscopables.flat",
    "es.array.unscopables.flat-map",
    "es.array-buffer.constructor",
    "es.array-buffer.is-view",
    "es.array-buffer.slice",
    "es.data-view",
    "es.date.now",
    "es.date.to-iso-string",
    "es.date.to-json",
    "es.date.to-primitive",
    "es.date.to-string",
    "es.function.bind",
    "es.function.has-instance",
    "es.function.name",
    "es.global-this",
    "es.json.stringify",
    "es.json.to-string-tag",
    "es.map",
    "es.math.acosh",
    "es.math.asinh",
    "es.math.atanh",
    "es.math.cbrt",
    "es.math.clz32",
    "es.math.cosh",
    "es.math.expm1",
    "es.math.fround",
    "es.math.hypot",
    "es.math.imul",
    "es.math.log10",
    "es.math.log1p",
    "es.math.log2",
    "es.math.sign",
    "es.math.sinh",
    "es.math.tanh",
    "es.math.to-string-tag",
    "es.math.trunc",
    "es.number.constructor",
    "es.number.epsilon",
    "es.number.is-finite",
    "es.number.is-integer",
    "es.number.is-nan",
    "es.number.is-safe-integer",
    "es.number.max-safe-integer",
    "es.number.min-safe-integer",
    "es.number.parse-float",
    "es.number.parse-int",
    "es.number.to-fixed",
    "es.number.to-precision",
    "es.object.assign",
    "es.object.create",
    "es.object.define-getter",
    "es.object.define-properties",
    "es.object.define-property",
    "es.object.define-setter",
    "es.object.entries",
    "es.object.freeze",
    "es.object.from-entries",
    "es.object.get-own-property-descriptor",
    "es.object.get-own-property-descriptors",
    "es.object.get-own-property-names",
    "es.object.get-prototype-of",
    "es.object.is",
    "es.object.is-extensible",
    "es.object.is-frozen",
    "es.object.is-sealed",
    "es.object.keys",
    "es.object.lookup-getter",
    "es.object.lookup-setter",
    "es.object.prevent-extensions",
    "es.object.seal",
    "es.object.set-prototype-of",
    "es.object.to-string",
    "es.object.values",
    "es.parse-float",
    "es.parse-int",
    "es.promise",
    "es.promise.all-settled",
    "es.promise.any",
    "es.promise.finally",
    "es.reflect.apply",
    "es.reflect.construct",
    "es.reflect.define-property",
    "es.reflect.delete-property",
    "es.reflect.get",
    "es.reflect.get-own-property-descriptor",
    "es.reflect.get-prototype-of",
    "es.reflect.has",
    "es.reflect.is-extensible",
    "es.reflect.own-keys",
    "es.reflect.prevent-extensions",
    "es.reflect.set",
    "es.reflect.set-prototype-of",
    "es.reflect.to-string-tag",
    "es.regexp.constructor",
    "es.regexp.exec",
    "es.regexp.flags",
    "es.regexp.sticky",
    "es.regexp.test",
    "es.regexp.to-string",
    "es.set",
    "es.string.code-point-at",
    "es.string.ends-with",
    "es.string.from-code-point",
    "es.string.includes",
    "es.string.iterator",
    "es.string.match",
    "es.string.match-all",
    "es.string.pad-end",
    "es.string.pad-start",
    "es.string.raw",
    "es.string.repeat",
    "es.string.replace",
    "es.string.replace-all",
    "es.string.search",
    "es.string.split",
    "es.string.starts-with",
    "es.string.trim",
    "es.string.trim-end",
    "es.string.trim-start",
    "es.string.anchor",
    "es.string.big",
    "es.string.blink",
    "es.string.bold",
    "es.string.fixed",
    "es.string.fontcolor",
    "es.string.fontsize",
    "es.string.italics",
    "es.string.link",
    "es.string.small",
    "es.string.strike",
    "es.string.sub",
    "es.string.sup",
    "es.typed-array.float32-array",
    "es.typed-array.float64-array",
    "es.typed-array.int8-array",
    "es.typed-array.int16-array",
    "es.typed-array.int32-array",
    "es.typed-array.uint8-array",
    "es.typed-array.uint8-clamped-array",
    "es.typed-array.uint16-array",
    "es.typed-array.uint32-array",
    "es.typed-array.copy-within",
    "es.typed-array.every",
    "es.typed-array.fill",
    "es.typed-array.filter",
    "es.typed-array.find",
    "es.typed-array.find-index",
    "es.typed-array.for-each",
    "es.typed-array.from",
    "es.typed-array.includes",
    "es.typed-array.index-of",
    "es.typed-array.iterator",
    "es.typed-array.join",
    "es.typed-array.last-index-of",
    "es.typed-array.map",
    "es.typed-array.of",
    "es.typed-array.reduce",
    "es.typed-array.reduce-right",
    "es.typed-array.reverse",
    "es.typed-array.set",
    "es.typed-array.slice",
    "es.typed-array.some",
    "es.typed-array.sort",
    "es.typed-array.subarray",
    "es.typed-array.to-locale-string",
    "es.typed-array.to-string",
    "es.weak-map",
    "es.weak-set",
    "esnext.aggregate-error",
    "esnext.array.at",
    "esnext.array.filter-out",
    "esnext.array.is-template-object",
    "esnext.array.last-index",
    "esnext.array.last-item",
    "esnext.array.unique-by",
    "esnext.async-iterator.constructor",
    "esnext.async-iterator.as-indexed-pairs",
    "esnext.async-iterator.drop",
    "esnext.async-iterator.every",
    "esnext.async-iterator.filter",
    "esnext.async-iterator.find",
    "esnext.async-iterator.flat-map",
    "esnext.async-iterator.for-each",
    "esnext.async-iterator.from",
    "esnext.async-iterator.map",
    "esnext.async-iterator.reduce",
    "esnext.async-iterator.some",
    "esnext.async-iterator.take",
    "esnext.async-iterator.to-array",
    "esnext.bigint.range",
    "esnext.composite-key",
    "esnext.composite-symbol",
    "esnext.global-this",
    "esnext.iterator.constructor",
    "esnext.iterator.as-indexed-pairs",
    "esnext.iterator.drop",
    "esnext.iterator.every",
    "esnext.iterator.filter",
    "esnext.iterator.find",
    "esnext.iterator.flat-map",
    "esnext.iterator.for-each",
    "esnext.iterator.from",
    "esnext.iterator.map",
    "esnext.iterator.reduce",
    "esnext.iterator.some",
    "esnext.iterator.take",
    "esnext.iterator.to-array",
    "esnext.map.delete-all",
    "esnext.map.emplace",
    "esnext.map.every",
    "esnext.map.filter",
    "esnext.map.find",
    "esnext.map.find-key",
    "esnext.map.from",
    "esnext.map.group-by",
    "esnext.map.includes",
    "esnext.map.key-by",
    "esnext.map.key-of",
    "esnext.map.map-keys",
    "esnext.map.map-values",
    "esnext.map.merge",
    "esnext.map.of",
    "esnext.map.reduce",
    "esnext.map.some",
    "esnext.map.update",
    "esnext.map.update-or-insert",
    "esnext.map.upsert",
    "esnext.math.clamp",
    "esnext.math.deg-per-rad",
    "esnext.math.degrees",
    "esnext.math.fscale",
    "esnext.math.iaddh",
    "esnext.math.imulh",
    "esnext.math.isubh",
    "esnext.math.rad-per-deg",
    "esnext.math.radians",
    "esnext.math.scale",
    "esnext.math.seeded-prng",
    "esnext.math.signbit",
    "esnext.math.umulh",
    "esnext.number.from-string",
    "esnext.number.range",
    "esnext.object.iterate-entries",
    "esnext.object.iterate-keys",
    "esnext.object.iterate-values",
    "esnext.observable",
    "esnext.promise.all-settled",
    "esnext.promise.any",
    "esnext.promise.try",
    "esnext.reflect.define-metadata",
    "esnext.reflect.delete-metadata",
    "esnext.reflect.get-metadata",
    "esnext.reflect.get-metadata-keys",
    "esnext.reflect.get-own-metadata",
    "esnext.reflect.get-own-metadata-keys",
    "esnext.reflect.has-metadata",
    "esnext.reflect.has-own-metadata",
    "esnext.reflect.metadata",
    "esnext.set.add-all",
    "esnext.set.delete-all",
    "esnext.set.difference",
    "esnext.set.every",
    "esnext.set.filter",
    "esnext.set.find",
    "esnext.set.from",
    "esnext.set.intersection",
    "esnext.set.is-disjoint-from",
    "esnext.set.is-subset-of",
    "esnext.set.is-superset-of",
    "esnext.set.join",
    "esnext.set.map",
    "esnext.set.of",
    "esnext.set.reduce",
    "esnext.set.some",
    "esnext.set.symmetric-difference",
    "esnext.set.union",
    "esnext.string.at",
    "esnext.string.code-points",
    "esnext.string.match-all",
    "esnext.string.replace-all",
    "esnext.symbol.async-dispose",
    "esnext.symbol.dispose",
    "esnext.symbol.observable",
    "esnext.symbol.pattern-match",
    "esnext.symbol.replace-all",
    "esnext.typed-array.at",
    "esnext.typed-array.filter-out",
    "esnext.weak-map.delete-all",
    "esnext.weak-map.from",
    "esnext.weak-map.of",
    "esnext.weak-map.emplace",
    "esnext.weak-map.upsert",
    "esnext.weak-set.add-all",
    "esnext.weak-set.delete-all",
    "esnext.weak-set.from",
    "esnext.weak-set.of",
    "web.dom-collections.for-each",
    "web.dom-collections.iterator",
    "web.immediate",
    "web.queue-microtask",
    "web.timers",
    "web.url",
    "web.url.to-json",
    "web.url-search-params"
  ],
  "core-js/es": [
    "es.symbol",
    "es.symbol.description",
    "es.symbol.async-iterator",
    "es.symbol.has-instance",
    "es.symbol.is-concat-spreadable",
    "es.symbol.iterator",
    "es.symbol.match",
    "es.symbol.match-all",
    "es.symbol.replace",
    "es.symbol.search",
    "es.symbol.species",
    "es.symbol.split",
    "es.symbol.to-primitive",
    "es.symbol.to-string-tag",
    "es.symbol.unscopables",
    "es.aggregate-error",
    "es.array.concat",
    "es.array.copy-within",
    "es.array.every",
    "es.array.fill",
    "es.array.filter",
    "es.array.find",
    "es.array.find-index",
    "es.array.flat",
    "es.array.flat-map",
    "es.array.for-each",
    "es.array.from",
    "es.array.includes",
    "es.array.index-of",
    "es.array.is-array",
    "es.array.iterator",
    "es.array.join",
    "es.array.last-index-of",
    "es.array.map",
    "es.array.of",
    "es.array.reduce",
    "es.array.reduce-right",
    "es.array.reverse",
    "es.array.slice",
    "es.array.some",
    "es.array.sort",
    "es.array.species",
    "es.array.splice",
    "es.array.unscopables.flat",
    "es.array.unscopables.flat-map",
    "es.array-buffer.constructor",
    "es.array-buffer.is-view",
    "es.array-buffer.slice",
    "es.data-view",
    "es.date.now",
    "es.date.to-iso-string",
    "es.date.to-json",
    "es.date.to-primitive",
    "es.date.to-string",
    "es.function.bind",
    "es.function.has-instance",
    "es.function.name",
    "es.global-this",
    "es.json.stringify",
    "es.json.to-string-tag",
    "es.map",
    "es.math.acosh",
    "es.math.asinh",
    "es.math.atanh",
    "es.math.cbrt",
    "es.math.clz32",
    "es.math.cosh",
    "es.math.expm1",
    "es.math.fround",
    "es.math.hypot",
    "es.math.imul",
    "es.math.log10",
    "es.math.log1p",
    "es.math.log2",
    "es.math.sign",
    "es.math.sinh",
    "es.math.tanh",
    "es.math.to-string-tag",
    "es.math.trunc",
    "es.number.constructor",
    "es.number.epsilon",
    "es.number.is-finite",
    "es.number.is-integer",
    "es.number.is-nan",
    "es.number.is-safe-integer",
    "es.number.max-safe-integer",
    "es.number.min-safe-integer",
    "es.number.parse-float",
    "es.number.parse-int",
    "es.number.to-fixed",
    "es.number.to-precision",
    "es.object.assign",
    "es.object.create",
    "es.object.define-getter",
    "es.object.define-properties",
    "es.object.define-property",
    "es.object.define-setter",
    "es.object.entries",
    "es.object.freeze",
    "es.object.from-entries",
    "es.object.get-own-property-descriptor",
    "es.object.get-own-property-descriptors",
    "es.object.get-own-property-names",
    "es.object.get-prototype-of",
    "es.object.is",
    "es.object.is-extensible",
    "es.object.is-frozen",
    "es.object.is-sealed",
    "es.object.keys",
    "es.object.lookup-getter",
    "es.object.lookup-setter",
    "es.object.prevent-extensions",
    "es.object.seal",
    "es.object.set-prototype-of",
    "es.object.to-string",
    "es.object.values",
    "es.parse-float",
    "es.parse-int",
    "es.promise",
    "es.promise.all-settled",
    "es.promise.any",
    "es.promise.finally",
    "es.reflect.apply",
    "es.reflect.construct",
    "es.reflect.define-property",
    "es.reflect.delete-property",
    "es.reflect.get",
    "es.reflect.get-own-property-descriptor",
    "es.reflect.get-prototype-of",
    "es.reflect.has",
    "es.reflect.is-extensible",
    "es.reflect.own-keys",
    "es.reflect.prevent-extensions",
    "es.reflect.set",
    "es.reflect.set-prototype-of",
    "es.reflect.to-string-tag",
    "es.regexp.constructor",
    "es.regexp.exec",
    "es.regexp.flags",
    "es.regexp.sticky",
    "es.regexp.test",
    "es.regexp.to-string",
    "es.set",
    "es.string.code-point-at",
    "es.string.ends-with",
    "es.string.from-code-point",
    "es.string.includes",
    "es.string.iterator",
    "es.string.match",
    "es.string.match-all",
    "es.string.pad-end",
    "es.string.pad-start",
    "es.string.raw",
    "es.string.repeat",
    "es.string.replace",
    "es.string.replace-all",
    "es.string.search",
    "es.string.split",
    "es.string.starts-with",
    "es.string.trim",
    "es.string.trim-end",
    "es.string.trim-start",
    "es.string.anchor",
    "es.string.big",
    "es.string.blink",
    "es.string.bold",
    "es.string.fixed",
    "es.string.fontcolor",
    "es.string.fontsize",
    "es.string.italics",
    "es.string.link",
    "es.string.small",
    "es.string.strike",
    "es.string.sub",
    "es.string.sup",
    "es.typed-array.float32-array",
    "es.typed-array.float64-array",
    "es.typed-array.int8-array",
    "es.typed-array.int16-array",
    "es.typed-array.int32-array",
    "es.typed-array.uint8-array",
    "es.typed-array.uint8-clamped-array",
    "es.typed-array.uint16-array",
    "es.typed-array.uint32-array",
    "es.typed-array.copy-within",
    "es.typed-array.every",
    "es.typed-array.fill",
    "es.typed-array.filter",
    "es.typed-array.find",
    "es.typed-array.find-index",
    "es.typed-array.for-each",
    "es.typed-array.from",
    "es.typed-array.includes",
    "es.typed-array.index-of",
    "es.typed-array.iterator",
    "es.typed-array.join",
    "es.typed-array.last-index-of",
    "es.typed-array.map",
    "es.typed-array.of",
    "es.typed-array.reduce",
    "es.typed-array.reduce-right",
    "es.typed-array.reverse",
    "es.typed-array.set",
    "es.typed-array.slice",
    "es.typed-array.some",
    "es.typed-array.sort",
    "es.typed-array.subarray",
    "es.typed-array.to-locale-string",
    "es.typed-array.to-string",
    "es.weak-map",
    "es.weak-set"
  ],
  "core-js/es/aggregate-error": [
    "es.aggregate-error",
    "es.string.iterator",
    "web.dom-collections.iterator"
  ],
  "core-js/es/array": [
    "es.array.concat",
    "es.array.copy-within",
    "es.array.every",
    "es.array.fill",
    "es.array.filter",
    "es.array.find",
    "es.array.find-index",
    "es.array.flat",
    "es.array.flat-map",
    "es.array.for-each",
    "es.array.from",
    "es.array.includes",
    "es.array.index-of",
    "es.array.is-array",
    "es.array.iterator",
    "es.array.join",
    "es.array.last-index-of",
    "es.array.map",
    "es.array.of",
    "es.array.reduce",
    "es.array.reduce-right",
    "es.array.reverse",
    "es.array.slice",
    "es.array.some",
    "es.array.sort",
    "es.array.species",
    "es.array.splice",
    "es.array.unscopables.flat",
    "es.array.unscopables.flat-map",
    "es.string.iterator"
  ],
  "core-js/es/array-buffer": [
    "es.array-buffer.constructor",
    "es.array-buffer.is-view",
    "es.array-buffer.slice",
    "es.object.to-string"
  ],
  "core-js/es/array-buffer/constructor": [
    "es.array-buffer.constructor",
    "es.object.to-string"
  ],
  "core-js/es/array-buffer/is-view": [
    "es.array-buffer.is-view"
  ],
  "core-js/es/array-buffer/slice": [
    "es.array-buffer.slice"
  ],
  "core-js/es/array/concat": [
    "es.array.concat"
  ],
  "core-js/es/array/copy-within": [
    "es.array.copy-within"
  ],
  "core-js/es/array/entries": [
    "es.array.iterator"
  ],
  "core-js/es/array/every": [
    "es.array.every"
  ],
  "core-js/es/array/fill": [
    "es.array.fill"
  ],
  "core-js/es/array/filter": [
    "es.array.filter"
  ],
  "core-js/es/array/find": [
    "es.array.find"
  ],
  "core-js/es/array/find-index": [
    "es.array.find-index"
  ],
  "core-js/es/array/flat": [
    "es.array.flat",
    "es.array.unscopables.flat"
  ],
  "core-js/es/array/flat-map": [
    "es.array.flat-map",
    "es.array.unscopables.flat-map"
  ],
  "core-js/es/array/for-each": [
    "es.array.for-each"
  ],
  "core-js/es/array/from": [
    "es.array.from",
    "es.string.iterator"
  ],
  "core-js/es/array/includes": [
    "es.array.includes"
  ],
  "core-js/es/array/index-of": [
    "es.array.index-of"
  ],
  "core-js/es/array/is-array": [
    "es.array.is-array"
  ],
  "core-js/es/array/iterator": [
    "es.array.iterator"
  ],
  "core-js/es/array/join": [
    "es.array.join"
  ],
  "core-js/es/array/keys": [
    "es.array.iterator"
  ],
  "core-js/es/array/last-index-of": [
    "es.array.last-index-of"
  ],
  "core-js/es/array/map": [
    "es.array.map"
  ],
  "core-js/es/array/of": [
    "es.array.of"
  ],
  "core-js/es/array/reduce": [
    "es.array.reduce"
  ],
  "core-js/es/array/reduce-right": [
    "es.array.reduce-right"
  ],
  "core-js/es/array/reverse": [
    "es.array.reverse"
  ],
  "core-js/es/array/slice": [
    "es.array.slice"
  ],
  "core-js/es/array/some": [
    "es.array.some"
  ],
  "core-js/es/array/sort": [
    "es.array.sort"
  ],
  "core-js/es/array/splice": [
    "es.array.splice"
  ],
  "core-js/es/array/values": [
    "es.array.iterator"
  ],
  "core-js/es/array/virtual": [
    "es.array.concat",
    "es.array.copy-within",
    "es.array.every",
    "es.array.fill",
    "es.array.filter",
    "es.array.find",
    "es.array.find-index",
    "es.array.flat",
    "es.array.flat-map",
    "es.array.for-each",
    "es.array.includes",
    "es.array.index-of",
    "es.array.iterator",
    "es.array.join",
    "es.array.last-index-of",
    "es.array.map",
    "es.array.reduce",
    "es.array.reduce-right",
    "es.array.reverse",
    "es.array.slice",
    "es.array.some",
    "es.array.sort",
    "es.array.species",
    "es.array.splice",
    "es.array.unscopables.flat",
    "es.array.unscopables.flat-map"
  ],
  "core-js/es/array/virtual/concat": [
    "es.array.concat"
  ],
  "core-js/es/array/virtual/copy-within": [
    "es.array.copy-within"
  ],
  "core-js/es/array/virtual/entries": [
    "es.array.iterator"
  ],
  "core-js/es/array/virtual/every": [
    "es.array.every"
  ],
  "core-js/es/array/virtual/fill": [
    "es.array.fill"
  ],
  "core-js/es/array/virtual/filter": [
    "es.array.filter"
  ],
  "core-js/es/array/virtual/filter-out": [
    "esnext.array.filter-out"
  ],
  "core-js/es/array/virtual/find": [
    "es.array.find"
  ],
  "core-js/es/array/virtual/find-index": [
    "es.array.find-index"
  ],
  "core-js/es/array/virtual/flat": [
    "es.array.flat",
    "es.array.unscopables.flat"
  ],
  "core-js/es/array/virtual/flat-map": [
    "es.array.flat-map",
    "es.array.unscopables.flat-map"
  ],
  "core-js/es/array/virtual/for-each": [
    "es.array.for-each"
  ],
  "core-js/es/array/virtual/includes": [
    "es.array.includes"
  ],
  "core-js/es/array/virtual/index-of": [
    "es.array.index-of"
  ],
  "core-js/es/array/virtual/iterator": [
    "es.array.iterator"
  ],
  "core-js/es/array/virtual/join": [
    "es.array.join"
  ],
  "core-js/es/array/virtual/keys": [
    "es.array.iterator"
  ],
  "core-js/es/array/virtual/last-index-of": [
    "es.array.last-index-of"
  ],
  "core-js/es/array/virtual/map": [
    "es.array.map"
  ],
  "core-js/es/array/virtual/reduce": [
    "es.array.reduce"
  ],
  "core-js/es/array/virtual/reduce-right": [
    "es.array.reduce-right"
  ],
  "core-js/es/array/virtual/reverse": [
    "es.array.reverse"
  ],
  "core-js/es/array/virtual/slice": [
    "es.array.slice"
  ],
  "core-js/es/array/virtual/some": [
    "es.array.some"
  ],
  "core-js/es/array/virtual/sort": [
    "es.array.sort"
  ],
  "core-js/es/array/virtual/splice": [
    "es.array.splice"
  ],
  "core-js/es/array/virtual/values": [
    "es.array.iterator"
  ],
  "core-js/es/data-view": [
    "es.data-view",
    "es.object.to-string"
  ],
  "core-js/es/date": [
    "es.date.now",
    "es.date.to-iso-string",
    "es.date.to-json",
    "es.date.to-primitive",
    "es.date.to-string"
  ],
  "core-js/es/date/now": [
    "es.date.now"
  ],
  "core-js/es/date/to-iso-string": [
    "es.date.to-iso-string",
    "es.date.to-json"
  ],
  "core-js/es/date/to-json": [
    "es.date.to-json"
  ],
  "core-js/es/date/to-primitive": [
    "es.date.to-primitive"
  ],
  "core-js/es/date/to-string": [
    "es.date.to-string"
  ],
  "core-js/es/function": [
    "es.function.bind",
    "es.function.has-instance",
    "es.function.name"
  ],
  "core-js/es/function/bind": [
    "es.function.bind"
  ],
  "core-js/es/function/has-instance": [
    "es.function.has-instance"
  ],
  "core-js/es/function/name": [
    "es.function.name"
  ],
  "core-js/es/function/virtual": [
    "es.function.bind"
  ],
  "core-js/es/function/virtual/bind": [
    "es.function.bind"
  ],
  "core-js/es/global-this": [
    "es.global-this"
  ],
  "core-js/es/instance/bind": [
    "es.function.bind"
  ],
  "core-js/es/instance/code-point-at": [
    "es.string.code-point-at"
  ],
  "core-js/es/instance/concat": [
    "es.array.concat"
  ],
  "core-js/es/instance/copy-within": [
    "es.array.copy-within"
  ],
  "core-js/es/instance/ends-with": [
    "es.string.ends-with"
  ],
  "core-js/es/instance/entries": [
    "es.array.iterator"
  ],
  "core-js/es/instance/every": [
    "es.array.every"
  ],
  "core-js/es/instance/fill": [
    "es.array.fill"
  ],
  "core-js/es/instance/filter": [
    "es.array.filter"
  ],
  "core-js/es/instance/find": [
    "es.array.find"
  ],
  "core-js/es/instance/find-index": [
    "es.array.find-index"
  ],
  "core-js/es/instance/flags": [
    "es.regexp.flags"
  ],
  "core-js/es/instance/flat": [
    "es.array.flat",
    "es.array.unscopables.flat"
  ],
  "core-js/es/instance/flat-map": [
    "es.array.flat-map",
    "es.array.unscopables.flat-map"
  ],
  "core-js/es/instance/for-each": [
    "es.array.for-each"
  ],
  "core-js/es/instance/includes": [
    "es.array.includes",
    "es.string.includes"
  ],
  "core-js/es/instance/index-of": [
    "es.array.index-of"
  ],
  "core-js/es/instance/keys": [
    "es.array.iterator"
  ],
  "core-js/es/instance/last-index-of": [
    "es.array.last-index-of"
  ],
  "core-js/es/instance/map": [
    "es.array.map"
  ],
  "core-js/es/instance/match-all": [
    "es.string.match-all"
  ],
  "core-js/es/instance/pad-end": [
    "es.string.pad-end"
  ],
  "core-js/es/instance/pad-start": [
    "es.string.pad-start"
  ],
  "core-js/es/instance/reduce": [
    "es.array.reduce"
  ],
  "core-js/es/instance/reduce-right": [
    "es.array.reduce-right"
  ],
  "core-js/es/instance/repeat": [
    "es.string.repeat"
  ],
  "core-js/es/instance/replace-all": [
    "es.string.replace-all"
  ],
  "core-js/es/instance/reverse": [
    "es.array.reverse"
  ],
  "core-js/es/instance/slice": [
    "es.array.slice"
  ],
  "core-js/es/instance/some": [
    "es.array.some"
  ],
  "core-js/es/instance/sort": [
    "es.array.sort"
  ],
  "core-js/es/instance/splice": [
    "es.array.splice"
  ],
  "core-js/es/instance/starts-with": [
    "es.string.starts-with"
  ],
  "core-js/es/instance/trim": [
    "es.string.trim"
  ],
  "core-js/es/instance/trim-end": [
    "es.string.trim-end"
  ],
  "core-js/es/instance/trim-left": [
    "es.string.trim-start"
  ],
  "core-js/es/instance/trim-right": [
    "es.string.trim-end"
  ],
  "core-js/es/instance/trim-start": [
    "es.string.trim-start"
  ],
  "core-js/es/instance/values": [
    "es.array.iterator"
  ],
  "core-js/es/json": [
    "es.json.stringify",
    "es.json.to-string-tag"
  ],
  "core-js/es/json/stringify": [
    "es.json.stringify"
  ],
  "core-js/es/json/to-string-tag": [
    "es.json.to-string-tag"
  ],
  "core-js/es/map": [
    "es.map",
    "es.object.to-string",
    "es.string.iterator",
    "web.dom-collections.iterator"
  ],
  "core-js/es/math": [
    "es.math.acosh",
    "es.math.asinh",
    "es.math.atanh",
    "es.math.cbrt",
    "es.math.clz32",
    "es.math.cosh",
    "es.math.expm1",
    "es.math.fround",
    "es.math.hypot",
    "es.math.imul",
    "es.math.log10",
    "es.math.log1p",
    "es.math.log2",
    "es.math.sign",
    "es.math.sinh",
    "es.math.tanh",
    "es.math.to-string-tag",
    "es.math.trunc"
  ],
  "core-js/es/math/acosh": [
    "es.math.acosh"
  ],
  "core-js/es/math/asinh": [
    "es.math.asinh"
  ],
  "core-js/es/math/atanh": [
    "es.math.atanh"
  ],
  "core-js/es/math/cbrt": [
    "es.math.cbrt"
  ],
  "core-js/es/math/clz32": [
    "es.math.clz32"
  ],
  "core-js/es/math/cosh": [
    "es.math.cosh"
  ],
  "core-js/es/math/expm1": [
    "es.math.expm1"
  ],
  "core-js/es/math/fround": [
    "es.math.fround"
  ],
  "core-js/es/math/hypot": [
    "es.math.hypot"
  ],
  "core-js/es/math/imul": [
    "es.math.imul"
  ],
  "core-js/es/math/log10": [
    "es.math.log10"
  ],
  "core-js/es/math/log1p": [
    "es.math.log1p"
  ],
  "core-js/es/math/log2": [
    "es.math.log2"
  ],
  "core-js/es/math/sign": [
    "es.math.sign"
  ],
  "core-js/es/math/sinh": [
    "es.math.sinh"
  ],
  "core-js/es/math/tanh": [
    "es.math.tanh"
  ],
  "core-js/es/math/to-string-tag": [
    "es.math.to-string-tag"
  ],
  "core-js/es/math/trunc": [
    "es.math.trunc"
  ],
  "core-js/es/number": [
    "es.number.constructor",
    "es.number.epsilon",
    "es.number.is-finite",
    "es.number.is-integer",
    "es.number.is-nan",
    "es.number.is-safe-integer",
    "es.number.max-safe-integer",
    "es.number.min-safe-integer",
    "es.number.parse-float",
    "es.number.parse-int",
    "es.number.to-fixed",
    "es.number.to-precision"
  ],
  "core-js/es/number/constructor": [
    "es.number.constructor"
  ],
  "core-js/es/number/epsilon": [
    "es.number.epsilon"
  ],
  "core-js/es/number/is-finite": [
    "es.number.is-finite"
  ],
  "core-js/es/number/is-integer": [
    "es.number.is-integer"
  ],
  "core-js/es/number/is-nan": [
    "es.number.is-nan"
  ],
  "core-js/es/number/is-safe-integer": [
    "es.number.is-safe-integer"
  ],
  "core-js/es/number/max-safe-integer": [
    "es.number.max-safe-integer"
  ],
  "core-js/es/number/min-safe-integer": [
    "es.number.min-safe-integer"
  ],
  "core-js/es/number/parse-float": [
    "es.number.parse-float"
  ],
  "core-js/es/number/parse-int": [
    "es.number.parse-int"
  ],
  "core-js/es/number/to-fixed": [
    "es.number.to-fixed"
  ],
  "core-js/es/number/to-precision": [
    "es.number.to-precision"
  ],
  "core-js/es/number/virtual": [
    "es.number.to-fixed",
    "es.number.to-precision"
  ],
  "core-js/es/number/virtual/to-fixed": [
    "es.number.to-fixed"
  ],
  "core-js/es/number/virtual/to-precision": [
    "es.number.to-precision"
  ],
  "core-js/es/object": [
    "es.symbol",
    "es.json.to-string-tag",
    "es.math.to-string-tag",
    "es.object.assign",
    "es.object.create",
    "es.object.define-getter",
    "es.object.define-properties",
    "es.object.define-property",
    "es.object.define-setter",
    "es.object.entries",
    "es.object.freeze",
    "es.object.from-entries",
    "es.object.get-own-property-descriptor",
    "es.object.get-own-property-descriptors",
    "es.object.get-own-property-names",
    "es.object.get-prototype-of",
    "es.object.is",
    "es.object.is-extensible",
    "es.object.is-frozen",
    "es.object.is-sealed",
    "es.object.keys",
    "es.object.lookup-getter",
    "es.object.lookup-setter",
    "es.object.prevent-extensions",
    "es.object.seal",
    "es.object.set-prototype-of",
    "es.object.to-string",
    "es.object.values",
    "es.reflect.to-string-tag"
  ],
  "core-js/es/object/assign": [
    "es.object.assign"
  ],
  "core-js/es/object/create": [
    "es.object.create"
  ],
  "core-js/es/object/define-getter": [
    "es.object.define-getter"
  ],
  "core-js/es/object/define-properties": [
    "es.object.define-properties"
  ],
  "core-js/es/object/define-property": [
    "es.object.define-property"
  ],
  "core-js/es/object/define-setter": [
    "es.object.define-setter"
  ],
  "core-js/es/object/entries": [
    "es.object.entries"
  ],
  "core-js/es/object/freeze": [
    "es.object.freeze"
  ],
  "core-js/es/object/from-entries": [
    "es.array.iterator",
    "es.object.from-entries"
  ],
  "core-js/es/object/get-own-property-descriptor": [
    "es.object.get-own-property-descriptor"
  ],
  "core-js/es/object/get-own-property-descriptors": [
    "es.object.get-own-property-descriptors"
  ],
  "core-js/es/object/get-own-property-names": [
    "es.object.get-own-property-names"
  ],
  "core-js/es/object/get-own-property-symbols": [
    "es.symbol"
  ],
  "core-js/es/object/get-prototype-of": [
    "es.object.get-prototype-of"
  ],
  "core-js/es/object/is": [
    "es.object.is"
  ],
  "core-js/es/object/is-extensible": [
    "es.object.is-extensible"
  ],
  "core-js/es/object/is-frozen": [
    "es.object.is-frozen"
  ],
  "core-js/es/object/is-sealed": [
    "es.object.is-sealed"
  ],
  "core-js/es/object/keys": [
    "es.object.keys"
  ],
  "core-js/es/object/lookup-getter": [
    "es.object.lookup-setter"
  ],
  "core-js/es/object/lookup-setter": [
    "es.object.lookup-setter"
  ],
  "core-js/es/object/prevent-extensions": [
    "es.object.prevent-extensions"
  ],
  "core-js/es/object/seal": [
    "es.object.seal"
  ],
  "core-js/es/object/set-prototype-of": [
    "es.object.set-prototype-of"
  ],
  "core-js/es/object/to-string": [
    "es.json.to-string-tag",
    "es.math.to-string-tag",
    "es.object.to-string",
    "es.reflect.to-string-tag"
  ],
  "core-js/es/object/values": [
    "es.object.values"
  ],
  "core-js/es/parse-float": [
    "es.parse-float"
  ],
  "core-js/es/parse-int": [
    "es.parse-int"
  ],
  "core-js/es/promise": [
    "es.aggregate-error",
    "es.object.to-string",
    "es.promise",
    "es.promise.all-settled",
    "es.promise.any",
    "es.promise.finally",
    "es.string.iterator",
    "web.dom-collections.iterator"
  ],
  "core-js/es/promise/all-settled": [
    "es.promise",
    "es.promise.all-settled",
    "es.string.iterator",
    "web.dom-collections.iterator"
  ],
  "core-js/es/promise/any": [
    "es.aggregate-error",
    "es.promise",
    "es.promise.any",
    "es.string.iterator",
    "web.dom-collections.iterator"
  ],
  "core-js/es/promise/finally": [
    "es.promise",
    "es.promise.finally"
  ],
  "core-js/es/reflect": [
    "es.reflect.apply",
    "es.reflect.construct",
    "es.reflect.define-property",
    "es.reflect.delete-property",
    "es.reflect.get",
    "es.reflect.get-own-property-descriptor",
    "es.reflect.get-prototype-of",
    "es.reflect.has",
    "es.reflect.is-extensible",
    "es.reflect.own-keys",
    "es.reflect.prevent-extensions",
    "es.reflect.set",
    "es.reflect.set-prototype-of",
    "es.reflect.to-string-tag"
  ],
  "core-js/es/reflect/apply": [
    "es.reflect.apply"
  ],
  "core-js/es/reflect/construct": [
    "es.reflect.construct"
  ],
  "core-js/es/reflect/define-property": [
    "es.reflect.define-property"
  ],
  "core-js/es/reflect/delete-property": [
    "es.reflect.delete-property"
  ],
  "core-js/es/reflect/get": [
    "es.reflect.get"
  ],
  "core-js/es/reflect/get-own-property-descriptor": [
    "es.reflect.get-own-property-descriptor"
  ],
  "core-js/es/reflect/get-prototype-of": [
    "es.reflect.get-prototype-of"
  ],
  "core-js/es/reflect/has": [
    "es.reflect.has"
  ],
  "core-js/es/reflect/is-extensible": [
    "es.reflect.is-extensible"
  ],
  "core-js/es/reflect/own-keys": [
    "es.reflect.own-keys"
  ],
  "core-js/es/reflect/prevent-extensions": [
    "es.reflect.prevent-extensions"
  ],
  "core-js/es/reflect/set": [
    "es.reflect.set"
  ],
  "core-js/es/reflect/set-prototype-of": [
    "es.reflect.set-prototype-of"
  ],
  "core-js/es/reflect/to-string-tag": [
    "es.reflect.to-string-tag"
  ],
  "core-js/es/regexp": [
    "es.regexp.constructor",
    "es.regexp.exec",
    "es.regexp.flags",
    "es.regexp.sticky",
    "es.regexp.test",
    "es.regexp.to-string",
    "es.string.match",
    "es.string.replace",
    "es.string.search",
    "es.string.split"
  ],
  "core-js/es/regexp/constructor": [
    "es.regexp.constructor"
  ],
  "core-js/es/regexp/flags": [
    "es.regexp.flags"
  ],
  "core-js/es/regexp/match": [
    "es.string.match"
  ],
  "core-js/es/regexp/replace": [
    "es.string.replace"
  ],
  "core-js/es/regexp/search": [
    "es.string.search"
  ],
  "core-js/es/regexp/split": [
    "es.string.split"
  ],
  "core-js/es/regexp/sticky": [
    "es.regexp.sticky"
  ],
  "core-js/es/regexp/test": [
    "es.regexp.exec",
    "es.regexp.test"
  ],
  "core-js/es/regexp/to-string": [
    "es.regexp.to-string"
  ],
  "core-js/es/set": [
    "es.object.to-string",
    "es.set",
    "es.string.iterator",
    "web.dom-collections.iterator"
  ],
  "core-js/es/string": [
    "es.regexp.exec",
    "es.string.code-point-at",
    "es.string.ends-with",
    "es.string.from-code-point",
    "es.string.includes",
    "es.string.iterator",
    "es.string.match",
    "es.string.match-all",
    "es.string.pad-end",
    "es.string.pad-start",
    "es.string.raw",
    "es.string.repeat",
    "es.string.replace",
    "es.string.replace-all",
    "es.string.search",
    "es.string.split",
    "es.string.starts-with",
    "es.string.trim",
    "es.string.trim-end",
    "es.string.trim-start",
    "es.string.anchor",
    "es.string.big",
    "es.string.blink",
    "es.string.bold",
    "es.string.fixed",
    "es.string.fontcolor",
    "es.string.fontsize",
    "es.string.italics",
    "es.string.link",
    "es.string.small",
    "es.string.strike",
    "es.string.sub",
    "es.string.sup"
  ],
  "core-js/es/string/anchor": [
    "es.string.anchor"
  ],
  "core-js/es/string/big": [
    "es.string.big"
  ],
  "core-js/es/string/blink": [
    "es.string.blink"
  ],
  "core-js/es/string/bold": [
    "es.string.bold"
  ],
  "core-js/es/string/code-point-at": [
    "es.string.code-point-at"
  ],
  "core-js/es/string/ends-with": [
    "es.string.ends-with"
  ],
  "core-js/es/string/fixed": [
    "es.string.fixed"
  ],
  "core-js/es/string/fontcolor": [
    "es.string.fontcolor"
  ],
  "core-js/es/string/fontsize": [
    "es.string.fontsize"
  ],
  "core-js/es/string/from-code-point": [
    "es.string.from-code-point"
  ],
  "core-js/es/string/includes": [
    "es.string.includes"
  ],
  "core-js/es/string/italics": [
    "es.string.italics"
  ],
  "core-js/es/string/iterator": [
    "es.string.iterator"
  ],
  "core-js/es/string/link": [
    "es.string.link"
  ],
  "core-js/es/string/match": [
    "es.regexp.exec",
    "es.string.match"
  ],
  "core-js/es/string/match-all": [
    "es.string.match-all"
  ],
  "core-js/es/string/pad-end": [
    "es.string.pad-end"
  ],
  "core-js/es/string/pad-start": [
    "es.string.pad-start"
  ],
  "core-js/es/string/raw": [
    "es.string.raw"
  ],
  "core-js/es/string/repeat": [
    "es.string.repeat"
  ],
  "core-js/es/string/replace": [
    "es.regexp.exec",
    "es.string.replace"
  ],
  "core-js/es/string/replace-all": [
    "es.string.replace-all"
  ],
  "core-js/es/string/search": [
    "es.regexp.exec",
    "es.string.search"
  ],
  "core-js/es/string/small": [
    "es.string.small"
  ],
  "core-js/es/string/split": [
    "es.regexp.exec",
    "es.string.split"
  ],
  "core-js/es/string/starts-with": [
    "es.string.starts-with"
  ],
  "core-js/es/string/strike": [
    "es.string.strike"
  ],
  "core-js/es/string/sub": [
    "es.string.sub"
  ],
  "core-js/es/string/sup": [
    "es.string.sup"
  ],
  "core-js/es/string/trim": [
    "es.string.trim"
  ],
  "core-js/es/string/trim-end": [
    "es.string.trim-end"
  ],
  "core-js/es/string/trim-left": [
    "es.string.trim-start"
  ],
  "core-js/es/string/trim-right": [
    "es.string.trim-end"
  ],
  "core-js/es/string/trim-start": [
    "es.string.trim-start"
  ],
  "core-js/es/string/virtual": [
    "es.string.code-point-at",
    "es.string.ends-with",
    "es.string.includes",
    "es.string.iterator",
    "es.string.match",
    "es.string.match-all",
    "es.string.pad-end",
    "es.string.pad-start",
    "es.string.repeat",
    "es.string.replace",
    "es.string.replace-all",
    "es.string.search",
    "es.string.split",
    "es.string.starts-with",
    "es.string.trim",
    "es.string.trim-end",
    "es.string.trim-start",
    "es.string.anchor",
    "es.string.big",
    "es.string.blink",
    "es.string.bold",
    "es.string.fixed",
    "es.string.fontcolor",
    "es.string.fontsize",
    "es.string.italics",
    "es.string.link",
    "es.string.small",
    "es.string.strike",
    "es.string.sub",
    "es.string.sup"
  ],
  "core-js/es/string/virtual/anchor": [
    "es.string.anchor"
  ],
  "core-js/es/string/virtual/big": [
    "es.string.big"
  ],
  "core-js/es/string/virtual/blink": [
    "es.string.blink"
  ],
  "core-js/es/string/virtual/bold": [
    "es.string.bold"
  ],
  "core-js/es/string/virtual/code-point-at": [
    "es.string.code-point-at"
  ],
  "core-js/es/string/virtual/ends-with": [
    "es.string.ends-with"
  ],
  "core-js/es/string/virtual/fixed": [
    "es.string.fixed"
  ],
  "core-js/es/string/virtual/fontcolor": [
    "es.string.fontcolor"
  ],
  "core-js/es/string/virtual/fontsize": [
    "es.string.fontsize"
  ],
  "core-js/es/string/virtual/includes": [
    "es.string.includes"
  ],
  "core-js/es/string/virtual/italics": [
    "es.string.italics"
  ],
  "core-js/es/string/virtual/iterator": [
    "es.string.iterator"
  ],
  "core-js/es/string/virtual/link": [
    "es.string.link"
  ],
  "core-js/es/string/virtual/match-all": [
    "es.string.match-all"
  ],
  "core-js/es/string/virtual/pad-end": [
    "es.string.pad-end"
  ],
  "core-js/es/string/virtual/pad-start": [
    "es.string.pad-start"
  ],
  "core-js/es/string/virtual/repeat": [
    "es.string.repeat"
  ],
  "core-js/es/string/virtual/replace-all": [
    "es.string.replace-all"
  ],
  "core-js/es/string/virtual/small": [
    "es.string.small"
  ],
  "core-js/es/string/virtual/starts-with": [
    "es.string.starts-with"
  ],
  "core-js/es/string/virtual/strike": [
    "es.string.strike"
  ],
  "core-js/es/string/virtual/sub": [
    "es.string.sub"
  ],
  "core-js/es/string/virtual/sup": [
    "es.string.sup"
  ],
  "core-js/es/string/virtual/trim": [
    "es.string.trim"
  ],
  "core-js/es/string/virtual/trim-end": [
    "es.string.trim-end"
  ],
  "core-js/es/string/virtual/trim-left": [
    "es.string.trim-start"
  ],
  "core-js/es/string/virtual/trim-right": [
    "es.string.trim-end"
  ],
  "core-js/es/string/virtual/trim-start": [
    "es.string.trim-start"
  ],
  "core-js/es/symbol": [
    "es.symbol",
    "es.symbol.description",
    "es.symbol.async-iterator",
    "es.symbol.has-instance",
    "es.symbol.is-concat-spreadable",
    "es.symbol.iterator",
    "es.symbol.match",
    "es.symbol.match-all",
    "es.symbol.replace",
    "es.symbol.search",
    "es.symbol.species",
    "es.symbol.split",
    "es.symbol.to-primitive",
    "es.symbol.to-string-tag",
    "es.symbol.unscopables",
    "es.array.concat",
    "es.json.to-string-tag",
    "es.math.to-string-tag",
    "es.object.to-string",
    "es.reflect.to-string-tag"
  ],
  "core-js/es/symbol/async-iterator": [
    "es.symbol.async-iterator"
  ],
  "core-js/es/symbol/description": [
    "es.symbol.description"
  ],
  "core-js/es/symbol/for": [
    "es.symbol"
  ],
  "core-js/es/symbol/has-instance": [
    "es.symbol.has-instance",
    "es.function.has-instance"
  ],
  "core-js/es/symbol/is-concat-spreadable": [
    "es.symbol.is-concat-spreadable",
    "es.array.concat"
  ],
  "core-js/es/symbol/iterator": [
    "es.symbol.iterator",
    "es.string.iterator",
    "web.dom-collections.iterator"
  ],
  "core-js/es/symbol/key-for": [
    "es.symbol"
  ],
  "core-js/es/symbol/match": [
    "es.symbol.match",
    "es.string.match"
  ],
  "core-js/es/symbol/match-all": [
    "es.symbol.match-all",
    "es.string.match-all"
  ],
  "core-js/es/symbol/replace": [
    "es.symbol.replace",
    "es.string.replace"
  ],
  "core-js/es/symbol/search": [
    "es.symbol.search",
    "es.string.search"
  ],
  "core-js/es/symbol/species": [
    "es.symbol.species"
  ],
  "core-js/es/symbol/split": [
    "es.symbol.split",
    "es.string.split"
  ],
  "core-js/es/symbol/to-primitive": [
    "es.symbol.to-primitive"
  ],
  "core-js/es/symbol/to-string-tag": [
    "es.symbol.to-string-tag",
    "es.json.to-string-tag",
    "es.math.to-string-tag",
    "es.object.to-string",
    "es.reflect.to-string-tag"
  ],
  "core-js/es/symbol/unscopables": [
    "es.symbol.unscopables"
  ],
  "core-js/es/typed-array": [
    "es.object.to-string",
    "es.typed-array.float32-array",
    "es.typed-array.float64-array",
    "es.typed-array.int8-array",
    "es.typed-array.int16-array",
    "es.typed-array.int32-array",
    "es.typed-array.uint8-array",
    "es.typed-array.uint8-clamped-array",
    "es.typed-array.uint16-array",
    "es.typed-array.uint32-array",
    "es.typed-array.copy-within",
    "es.typed-array.every",
    "es.typed-array.fill",
    "es.typed-array.filter",
    "es.typed-array.find",
    "es.typed-array.find-index",
    "es.typed-array.for-each",
    "es.typed-array.from",
    "es.typed-array.includes",
    "es.typed-array.index-of",
    "es.typed-array.iterator",
    "es.typed-array.join",
    "es.typed-array.last-index-of",
    "es.typed-array.map",
    "es.typed-array.of",
    "es.typed-array.reduce",
    "es.typed-array.reduce-right",
    "es.typed-array.reverse",
    "es.typed-array.set",
    "es.typed-array.slice",
    "es.typed-array.some",
    "es.typed-array.sort",
    "es.typed-array.subarray",
    "es.typed-array.to-locale-string",
    "es.typed-array.to-string"
  ],
  "core-js/es/typed-array/copy-within": [
    "es.typed-array.copy-within"
  ],
  "core-js/es/typed-array/entries": [
    "es.typed-array.iterator"
  ],
  "core-js/es/typed-array/every": [
    "es.typed-array.every"
  ],
  "core-js/es/typed-array/fill": [
    "es.typed-array.fill"
  ],
  "core-js/es/typed-array/filter": [
    "es.typed-array.filter"
  ],
  "core-js/es/typed-array/find": [
    "es.typed-array.find"
  ],
  "core-js/es/typed-array/find-index": [
    "es.typed-array.find-index"
  ],
  "core-js/es/typed-array/float32-array": [
    "es.object.to-string",
    "es.typed-array.float32-array",
    "es.typed-array.copy-within",
    "es.typed-array.every",
    "es.typed-array.fill",
    "es.typed-array.filter",
    "es.typed-array.find",
    "es.typed-array.find-index",
    "es.typed-array.for-each",
    "es.typed-array.from",
    "es.typed-array.includes",
    "es.typed-array.index-of",
    "es.typed-array.iterator",
    "es.typed-array.join",
    "es.typed-array.last-index-of",
    "es.typed-array.map",
    "es.typed-array.of",
    "es.typed-array.reduce",
    "es.typed-array.reduce-right",
    "es.typed-array.reverse",
    "es.typed-array.set",
    "es.typed-array.slice",
    "es.typed-array.some",
    "es.typed-array.sort",
    "es.typed-array.subarray",
 