: 'white',
	    'ffff00': 'yellow'
	};

	function hueToRgb(p, q, t) {
	    if (t < 0) {
	        t += 1;
	    }
	    if (t > 1) {
	        t -= 1;
	    }
	    if (t < 1 / 6) {
	        return p + (q - p) * 6 * t;
	    }
	    if (t < 1 / 2) {
	        return q;
	    }
	    if (t < 2 / 3) {
	        return p + (q - p) * (2 / 3 - t) * 6;
	    }
	    return p;
	}

	function hslToRgb(h, s, l, a) {
	    var r;
	    var g;
	    var b;

	    if (s === 0) {
	        r = g = b = l; // achromatic
	    } else {
	        var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
	        var p = 2 * l - q;

	        r = hueToRgb(p, q, h + 1 / 3);
	        g = hueToRgb(p, q, h);
	        b = hueToRgb(p, q, h - 1 / 3);
	    }

	    return [
	        Math.round(r * 255),
	        Math.round(g * 255),
	        Math.round(b * 255),
	        a
	    ];
	}

	function toHex(value) {
	    value = value.toString(16);
	    return value.length === 1 ? '0' + value : value;
	}

	function parseFunctionArgs(functionArgs, count, rgb) {
	    var cursor = functionArgs.head;
	    var args = [];
	    var wasValue = false;

	    while (cursor !== null) {
	        var node = cursor.data;
	        var type = node.type;

	        switch (type) {
	            case 'Number':
	            case 'Percentage':
	                if (wasValue) {
	                    return;
	                }

	                wasValue = true;
	                args.push({
	                    type: type,
	                    value: Number(node.value)
	                });
	                break;

	            case 'Operator':
	                if (node.value === ',') {
	                    if (!wasValue) {
	                        return;
	                    }
	                    wasValue = false;
	                } else if (wasValue || node.value !== '+') {
	                    return;
	                }
	                break;

	            default:
	                // something we couldn't understand
	                return;
	        }

	        cursor = cursor.next;
	    }

	    if (args.length !== count) {
	        // invalid arguments count
	        // TODO: remove those tokens
	        return;
	    }

	    if (args.length === 4) {
	        if (args[3].type !== 'Number') {
	            // 4th argument should be a number
	            // TODO: remove those tokens
	            return;
	        }

	        args[3].type = 'Alpha';
	    }

	    if (rgb) {
	        if (args[0].type !== args[1].type || args[0].type !== args[2].type) {
	            // invalid color, numbers and percentage shouldn't be mixed
	            // TODO: remove those tokens
	            return;
	        }
	    } else {
	        if (args[0].type !== 'Number' ||
	            args[1].type !== 'Percentage' ||
	            args[2].type !== 'Percentage') {
	            // invalid color, for hsl values should be: number, percentage, percentage
	            // TODO: remove those tokens
	            return;
	        }

	        args[0].type = 'Angle';
	    }

	    return args.map(function(arg) {
	        var value = Math.max(0, arg.value);

	        switch (arg.type) {
	            case 'Number':
	                // fit value to [0..255] range
	                value = Math.min(value, 255);
	                break;

	            case 'Percentage':
	                // convert 0..100% to value in [0..255] range
	                value = Math.min(value, 100) / 100;

	                if (!rgb) {
	                    return value;
	                }

	                value = 255 * value;
	                break;

	            case 'Angle':
	                // fit value to (-360..360) range
	                return (((value % 360) + 360) % 360) / 360;

	            case 'Alpha':
	                // fit value to [0..1] range
	                return Math.min(value, 1);
	        }

	        return Math.round(value);
	    });
	}

	function compressFunction(node, item, list) {
	    var functionName = node.name;
	    var args;

	    if (functionName === 'rgba' || functionName === 'hsla') {
	        args = parseFunctionArgs(node.children, 4, functionName === 'rgba');

	        if (!args) {
	            // something went wrong
	            return;
	        }

	        if (functionName === 'hsla') {
	            args = hslToRgb.apply(null, args);
	            node.name = 'rgba';
	        }

	        if (args[3] === 0) {
	            // try to replace `rgba(x, x, x, 0)` to `transparent`
	            // always replace `rgba(0, 0, 0, 0)` to `transparent`
	            // otherwise avoid replacement in gradients since it may break color transition
	            // http://stackoverflow.com/questions/11829410/css3-gradient-rendering-issues-from-transparent-to-white
	            var scopeFunctionName = this.function && this.function.name;
	            if ((args[0] === 0 && args[1] === 0 && args[2] === 0) ||
	                !/^(?:to|from|color-stop)$|gradient$/i.test(scopeFunctionName)) {

	                item.data = {
	                    type: 'Identifier',
	                    loc: node.loc,
	                    name: 'transparent'
	                };

	                return;
	            }
	        }

	        if (args[3] !== 1) {
	            // replace argument values for normalized/interpolated
	            node.children.each(function(node, item, list) {
	                if (node.type === 'Operator') {
	                    if (node.value !== ',') {
	                        list.remove(item);
	                    }
	                    return;
	                }

	                item.data = {
	                    type: 'Number',
	                    loc: node.loc,
	                    value: packNumber$3(args.shift(), null)
	                };
	            });

	            return;
	        }

	        // otherwise convert to rgb, i.e. rgba(255, 0, 0, 1) -> rgb(255, 0, 0)
	        functionName = 'rgb';
	    }

	    if (functionName === 'hsl') {
	        args = args || parseFunctionArgs(node.children, 3, false);

	        if (!args) {
	            // something went wrong
	            return;
	        }

	        // convert to rgb
	        args = hslToRgb.apply(null, args);
	        functionName = 'rgb';
	    }

	    if (functionName === 'rgb') {
	        args = args || parseFunctionArgs(node.children, 3, true);

	        if (!args) {
	            // something went wrong
	            return;
	        }

	        // check if color is not at the end and not followed by space
	        var next = item.next;
	        if (next && next.data.type !== 'WhiteSpace') {
	            list.insert(list.createItem({
	                type: 'WhiteSpace',
	                value: ' '
	            }), next);
	        }

	        item.data = {
	            type: 'Hash',
	            loc: node.loc,
	            value: toHex(args[0]) + toHex(args[1]) + toHex(args[2])
	        };

	        compressHex(item.data, item);
	    }
	}

	function compressIdent(node, item) {
	    if (this.declaration === null) {
	        return;
	    }

	    var color = node.name.toLowerCase();

	    if (NAME_TO_HEX.hasOwnProperty(color) &&
	        lexer$1.matchDeclaration(this.declaration).isType(node, 'color')) {
	        var hex = NAME_TO_HEX[color];

	        if (hex.length + 1 <= color.length) {
	            // replace for shorter hex value
	            item.data = {
	                type: 'Hash',
	                loc: node.loc,
	                value: hex
	            };
	        } else {
	            // special case for consistent colors
	            if (color === 'grey') {
	                color = 'gray';
	            }

	            // just replace value for lower cased name
	            node.name = color;
	        }
	    }
	}

	function compressHex(node, item) {
	    var color = node.value.toLowerCase();

	    // #112233 -> #123
	    if (color.length === 6 &&
	        color[0] === color[1] &&
	        color[2] === color[3] &&
	        color[4] === color[5]) {
	        color = color[0] + color[2] + color[4];
	    }

	    if (HEX_TO_NAME[color]) {
	        item.data = {
	            type: 'Identifier',
	            loc: node.loc,
	            name: HEX_TO_NAME[color]
	        };
	    } else {
	        node.value = color;
	    }
	}

	var color = {
	    compressFunction: compressFunction,
	    compressIdent: compressIdent,
	    compressHex: compressHex
	};

	var walk$2 = csstree_min.walk;
	var handlers$2 = {
	    Atrule: Atrule$1,
	    AttributeSelector: AttributeSelector,
	    Value: Value,
	    Dimension: Dimension,
	    Percentage: Percentage,
	    Number: _Number,
	    String: _String,
	    Url: Url,
	    Hash: color.compressHex,
	    Identifier: color.compressIdent,
	    Function: color.compressFunction
	};

	var replace = function(ast) {
	    walk$2(ast, {
	        leave: function(node, item, list) {
	            if (handlers$2.hasOwnProperty(node.type)) {
	                handlers$2[node.type].call(this, node, item, list);
	            }
	        }
	    });
	};

	var generate = csstree_min.generate;

	function Index() {
	    this.seed = 0;
	    this.map = Object.create(null);
	}

	Index.prototype.resolve = function(str) {
	    var index = this.map[str];

	    if (!index) {
	        index = ++this.seed;
	        this.map[str] = index;
	    }

	    return index;
	};

	var createDeclarationIndexer = function createDeclarationIndexer() {
	    var ids = new Index();

	    return function markDeclaration(node) {
	        var id = generate(node);

	        node.id = ids.resolve(id);
	        node.length = id.length;
	        node.fingerprint = null;

	        return node;
	    };
	};

	var specificity = function specificity(simpleSelector) {
	    var A = 0;
	    var B = 0;
	    var C = 0;

	    simpleSelector.children.each(function walk(node) {
	        switch (node.type) {
	            case 'SelectorList':
	            case 'Selector':
	                node.children.each(walk);
	                break;

	            case 'IdSelector':
	                A++;
	                break;

	            case 'ClassSelector':
	            case 'AttributeSelector':
	                B++;
	                break;

	            case 'PseudoClassSelector':
	                switch (node.name.toLowerCase()) {
	                    case 'not':
	                        node.children.each(walk);
	                        break;

	                    case 'before':
	                    case 'after':
	                    case 'first-line':
	                    case 'first-letter':
	                        C++;
	                        break;

	                    // TODO: support for :nth-*(.. of <SelectorList>), :matches(), :has()
	                    default:
	                        B++;
	                }
	                break;

	            case 'PseudoElementSelector':
	                C++;
	                break;

	            case 'TypeSelector':
	                // ignore universal selector
	                if (node.name.charAt(node.name.length - 1) !== '*') {
	                    C++;
	                }
	                break;

	        }
	    });

	    return [A, B, C];
	};

	var generate$1 = csstree_min.generate;


	var nonFreezePseudoElements = {
	    'first-letter': true,
	    'first-line': true,
	    'after': true,
	    'before': true
	};
	var nonFreezePseudoClasses = {
	    'link': true,
	    'visited': true,
	    'hover': true,
	    'active': true,
	    'first-letter': true,
	    'first-line': true,
	    'after': true,
	    'before': true
	};

	var processSelector = function freeze(node, usageData) {
	    var pseudos = Object.create(null);
	    var hasPseudo = false;

	    node.prelude.children.each(function(simpleSelector) {
	        var tagName = '*';
	        var scope = 0;

	        simpleSelector.children.each(function(node) {
	            switch (node.type) {
	                case 'ClassSelector':
	                    if (usageData && usageData.scopes) {
	                        var classScope = usageData.scopes[node.name] || 0;

	                        if (scope !== 0 && classScope !== scope) {
	                            throw new Error('Selector can\'t has classes from different scopes: ' + generate$1(simpleSelector));
	                        }

	                        scope = classScope;
	                    }
	                    break;

	                case 'PseudoClassSelector':
	                    var name = node.name.toLowerCase();

	                    if (!nonFreezePseudoClasses.hasOwnProperty(name)) {
	                        pseudos[':' + name] = true;
	                        hasPseudo = true;
	                    }
	                    break;

	                case 'PseudoElementSelector':
	                    var name = node.name.toLowerCase();

	                    if (!nonFreezePseudoElements.hasOwnProperty(name)) {
	                        pseudos['::' + name] = true;
	                        hasPseudo = true;
	                    }
	                    break;

	                case 'TypeSelector':
	                    tagName = node.name.toLowerCase();
	                    break;

	                case 'AttributeSelector':
	                    if (node.flags) {
	                        pseudos['[' + node.flags.toLowerCase() + ']'] = true;
	                        hasPseudo = true;
	                    }
	                    break;

	                case 'WhiteSpace':
	                case 'Combinator':
	                    tagName = '*';
	                    break;
	            }
	        });

	        simpleSelector.compareMarker = specificity(simpleSelector).toString();
	        simpleSelector.id = null; // pre-init property to avoid multiple hidden class
	        simpleSelector.id = generate$1(simpleSelector);

	        if (scope) {
	            simpleSelector.compareMarker += ':' + scope;
	        }

	        if (tagName !== '*') {
	            simpleSelector.compareMarker += ',' + tagName;
	        }
	    });

	    // add property to all rule nodes to avoid multiple hidden class
	    node.pseudoSignature = hasPseudo && Object.keys(pseudos).sort().join(',');
	};

	var resolveKeyword$2 = csstree_min.keyword;
	var walk$3 = csstree_min.walk;
	var generate$2 = csstree_min.generate;



	var prepare = function prepare(ast, options) {
	    var markDeclaration = createDeclarationIndexer();

	    walk$3(ast, {
	        visit: 'Rule',
	        enter: function processRule(node) {
	            node.block.children.each(markDeclaration);
	            processSelector(node, options.usage);
	        }
	    });

	    walk$3(ast, {
	        visit: 'Atrule',
	        enter: function(node) {
	            if (node.prelude) {
	                node.prelude.id = null; // pre-init property to avoid multiple hidden class for generate
	                node.prelude.id = generate$2(node.prelude);
	            }

	            // compare keyframe selectors by its values
	            // NOTE: still no clarification about problems with keyframes selector grouping (issue #197)
	            if (resolveKeyword$2(node.name).basename === 'keyframes') {
	                node.block.avoidRulesMerge = true;  /* probably we don't need to prevent those merges for @keyframes
	                                                       TODO: need to be checked */
	                node.block.children.each(function(rule) {
	                    rule.prelude.children.each(function(simpleselector) {
	                        simpleselector.compareMarker = simpleselector.id;
	                    });
	                });
	            }
	        }
	    });

	    return {
	        declaration: markDeclaration
	    };
	};

	var List$1 = csstree_min.List;
	var resolveKeyword$3 = csstree_min.keyword;
	var hasOwnProperty$2 = Object.prototype.hasOwnProperty;
	var walk$4 = csstree_min.walk;

	function addRuleToMap(map, item, list, single) {
	    var node = item.data;
	    var name = resolveKeyword$3(node.name).basename;
	    var id = node.name.toLowerCase() + '/' + (node.prelude ? node.prelude.id : null);

	    if (!hasOwnProperty$2.call(map, name)) {
	        map[name] = Object.create(null);
	    }

	    if (single) {
	        delete map[name][id];
	    }

	    if (!hasOwnProperty$2.call(map[name], id)) {
	        map[name][id] = new List$1();
	    }

	    map[name][id].append(list.remove(item));
	}

	function relocateAtrules(ast, options) {
	    var collected = Object.create(null);
	    var topInjectPoint = null;

	    ast.children.each(function(node, item, list) {
	        if (node.type === 'Atrule') {
	            var name = resolveKeyword$3(node.name).basename;

	            switch (name) {
	                case 'keyframes':
	                    addRuleToMap(collected, item, list, true);
	                    return;

	                case 'media':
	                    if (options.forceMediaMerge) {
	                        addRuleToMap(collected, item, list, false);
	                        return;
	                    }
	                    break;
	            }

	            if (topInjectPoint === null &&
	                name !== 'charset' &&
	                name !== 'import') {
	                topInjectPoint = item;
	            }
	        } else {
	            if (topInjectPoint === null) {
	                topInjectPoint = item;
	            }
	        }
	    });

	    for (var atrule in collected) {
	        for (var id in collected[atrule]) {
	            ast.children.insertList(
	                collected[atrule][id],
	                atrule === 'media' ? null : topInjectPoint
	            );
	        }
	    }
	}
	function isMediaRule(node) {
	    return node.type === 'Atrule' && node.name === 'media';
	}

	function processAtrule(node, item, list) {
	    if (!isMediaRule(node)) {
	        return;
	    }

	    var prev = item.prev && item.prev.data;

	    if (!prev || !isMediaRule(prev)) {
	        return;
	    }

	    // merge @media with same query
	    if (node.prelude &&
	        prev.prelude &&
	        node.prelude.id === prev.prelude.id) {
	        prev.block.children.appendList(node.block.children);
	        list.remove(item);

	        // TODO: use it when we can refer to several points in source
	        // prev.loc = {
	        //     primary: prev.loc,
	        //     merged: node.loc
	        // };
	    }
	}

	var _1MergeAtrule = function rejoinAtrule(ast, options) {
	    relocateAtrules(ast, options);

	    walk$4(ast, {
	        visit: 'Atrule',
	        reverse: true,
	        enter: processAtrule
	    });
	};

	var hasOwnProperty$3 = Object.prototype.hasOwnProperty;

	function isEqualSelectors(a, b) {
	    var cursor1 = a.head;
	    var cursor2 = b.head;

	    while (cursor1 !== null && cursor2 !== null && cursor1.data.id === cursor2.data.id) {
	        cursor1 = cursor1.next;
	        cursor2 = cursor2.next;
	    }

	    return cursor1 === null && cursor2 === null;
	}

	function isEqualDeclarations(a, b) {
	    var cursor1 = a.head;
	    var cursor2 = b.head;

	    while (cursor1 !== null && cursor2 !== null && cursor1.data.id === cursor2.data.id) {
	        cursor1 = cursor1.next;
	        cursor2 = cursor2.next;
	    }

	    return cursor1 === null && cursor2 === null;
	}

	function compareDeclarations(declarations1, declarations2) {
	    var result = {
	        eq: [],
	        ne1: [],
	        ne2: [],
	        ne2overrided: []
	    };

	    var fingerprints = Object.create(null);
	    var declarations2hash = Object.create(null);

	    for (var cursor = declarations2.head; cursor; cursor = cursor.next)  {
	        declarations2hash[cursor.data.id] = true;
	    }

	    for (var cursor = declarations1.head; cursor; cursor = cursor.next)  {
	        var data = cursor.data;

	        if (data.fingerprint) {
	            fingerprints[data.fingerprint] = data.important;
	        }

	        if (declarations2hash[data.id]) {
	            declarations2hash[data.id] = false;
	            result.eq.push(data);
	        } else {
	            result.ne1.push(data);
	        }
	    }

	    for (var cursor = declarations2.head; cursor; cursor = cursor.next)  {
	        var data = cursor.data;

	        if (declarations2hash[data.id]) {
	            // when declarations1 has an overriding declaration, this is not a difference
	            // unless no !important is used on prev and !important is used on the following
	            if (!hasOwnProperty$3.call(fingerprints, data.fingerprint) ||
	                (!fingerprints[data.fingerprint] && data.important)) {
	                result.ne2.push(data);
	            }

	            result.ne2overrided.push(data);
	        }
	    }

	    return result;
	}

	function addSelectors(dest, source) {
	    source.each(function(sourceData) {
	        var newStr = sourceData.id;
	        var cursor = dest.head;

	        while (cursor) {
	            var nextStr = cursor.data.id;

	            if (nextStr === newStr) {
	                return;
	            }

	            if (nextStr > newStr) {
	                break;
	            }

	            cursor = cursor.next;
	        }

	        dest.insert(dest.createItem(sourceData), cursor);
	    });

	    return dest;
	}

	// check if simpleselectors has no equal specificity and element selector
	function hasSimilarSelectors(selectors1, selectors2) {
	    var cursor1 = selectors1.head;

	    while (cursor1 !== null) {
	        var cursor2 = selectors2.head;

	        while (cursor2 !== null) {
	            if (cursor1.data.compareMarker === cursor2.data.compareMarker) {
	                return true;
	            }

	            cursor2 = cursor2.next;
	        }

	        cursor1 = cursor1.next;
	    }

	    return false;
	}

	// test node can't to be skipped
	function unsafeToSkipNode(node) {
	    switch (node.type) {
	        case 'Rule':
	            // unsafe skip ruleset with selector similarities
	            return hasSimilarSelectors(node.prelude.children, this);

	        case 'Atrule':
	            // can skip at-rules with blocks
	            if (node.block) {
	                // unsafe skip at-rule if block contains something unsafe to skip
	                return node.block.children.some(unsafeToSkipNode, this);
	            }
	            break;

	        case 'Declaration':
	            return false;
	    }

	    // unsafe by default
	    return true;
	}

	var utils$1 = {
	    isEqualSelectors: isEqualSelectors,
	    isEqualDeclarations: isEqualDeclarations,
	    compareDeclarations: compareDeclarations,
	    addSelectors: addSelectors,
	    hasSimilarSelectors: hasSimilarSelectors,
	    unsafeToSkipNode: unsafeToSkipNode
	};

	var walk$5 = csstree_min.walk;


	function processRule(node, item, list) {
	    var selectors = node.prelude.children;
	    var declarations = node.block.children;

	    list.prevUntil(item.prev, function(prev) {
	        // skip non-ruleset node if safe
	        if (prev.type !== 'Rule') {
	            return utils$1.unsafeToSkipNode.call(selectors, prev);
	        }

	        var prevSelectors = prev.prelude.children;
	        var prevDeclarations = prev.block.children;

	        // try to join rulesets with equal pseudo signature
	        if (node.pseudoSignature === prev.pseudoSignature) {
	            // try to join by selectors
	            if (utils$1.isEqualSelectors(prevSelectors, selectors)) {
	                prevDeclarations.appendList(declarations);
	                list.remove(item);
	                return true;
	            }

	            // try to join by declarations
	            if (utils$1.isEqualDeclarations(declarations, prevDeclarations)) {
	                utils$1.addSelectors(prevSelectors, selectors);
	                list.remove(item);
	                return true;
	            }
	        }

	        // go to prev ruleset if has no selector similarities
	        return utils$1.hasSimilarSelectors(selectors, prevSelectors);
	    });
	}

	// NOTE: direction should be left to right, since rulesets merge to left
	// ruleset. When direction right to left unmerged rulesets may prevent lookup
	// TODO: remove initial merge
	var _2InitialMergeRuleset = function initialMergeRule(ast) {
	    walk$5(ast, {
	        visit: 'Rule',
	        enter: processRule
	    });
	};

	var List$2 = csstree_min.List;
	var walk$6 = csstree_min.walk;

	function processRule$1(node, item, list) {
	    var selectors = node.prelude.children;

	    // generate new rule sets:
	    // .a, .b { color: red; }
	    // ->
	    // .a { color: red; }
	    // .b { color: red; }

	    // while there are more than 1 simple selector split for rulesets
	    while (selectors.head !== selectors.tail) {
	        var newSelectors = new List$2();
	        newSelectors.insert(selectors.remove(selectors.head));

	        list.insert(list.createItem({
	            type: 'Rule',
	            loc: node.loc,
	            prelude: {
	                type: 'SelectorList',
	                loc: node.prelude.loc,
	                children: newSelectors
	            },
	            block: {
	                type: 'Block',
	                loc: node.block.loc,
	                children: node.block.children.copy()
	            },
	            pseudoSignature: node.pseudoSignature
	        }), item);
	    }
	}

	var _3DisjoinRuleset = function disjoinRule(ast) {
	    walk$6(ast, {
	        visit: 'Rule',
	        reverse: true,
	        enter: processRule$1
	    });
	};

	var List$3 = csstree_min.List;
	var generate$3 = csstree_min.generate;
	var walk$7 = csstree_min.walk;

	var REPLACE = 1;
	var REMOVE = 2;
	var TOP = 0;
	var RIGHT = 1;
	var BOTTOM = 2;
	var LEFT = 3;
	var SIDES = ['top', 'right', 'bottom', 'left'];
	var SIDE = {
	    'margin-top': 'top',
	    'margin-right': 'right',
	    'margin-bottom': 'bottom',
	    'margin-left': 'left',

	    'padding-top': 'top',
	    'padding-right': 'right',
	    'padding-bottom': 'bottom',
	    'padding-left': 'left',

	    'border-top-color': 'top',
	    'border-right-color': 'right',
	    'border-bottom-color': 'bottom',
	    'border-left-color': 'left',
	    'border-top-width': 'top',
	    'border-right-width': 'right',
	    'border-bottom-width': 'bottom',
	    'border-left-width': 'left',
	    'border-top-style': 'top',
	    'border-right-style': 'right',
	    'border-bottom-style': 'bottom',
	    'border-left-style': 'left'
	};
	var MAIN_PROPERTY = {
	    'margin': 'margin',
	    'margin-top': 'margin',
	    'margin-right': 'margin',
	    'margin-bottom': 'margin',
	    'margin-left': 'margin',

	    'padding': 'padding',
	    'padding-top': 'padding',
	    'padding-right': 'padding',
	    'padding-bottom': 'padding',
	    'padding-left': 'padding',

	    'border-color': 'border-color',
	    'border-top-color': 'border-color',
	    'border-right-color': 'border-color',
	    'border-bottom-color': 'border-color',
	    'border-left-color': 'border-color',
	    'border-width': 'border-width',
	    'border-top-width': 'border-width',
	    'border-right-width': 'border-width',
	    'border-bottom-width': 'border-width',
	    'border-left-width': 'border-width',
	    'border-style': 'border-style',
	    'border-top-style': 'border-style',
	    'border-right-style': 'border-style',
	    'border-bottom-style': 'border-style',
	    'border-left-style': 'border-style'
	};

	function TRBL(name) {
	    this.name = name;
	    this.loc = null;
	    this.iehack = undefined;
	    this.sides = {
	        'top': null,
	        'right': null,
	        'bottom': null,
	        'left': null
	    };
	}

	TRBL.prototype.getValueSequence = function(declaration, count) {
	    var values = [];
	    var iehack = '';
	    var hasBadValues = declaration.value.type !== 'Value' || declaration.value.children.some(function(child) {
	        var special = false;

	        switch (child.type) {
	            case 'Identifier':
	                switch (child.name) {
	                    case '\\0':
	                    case '\\9':
	                        iehack = child.name;
	                        return;

	                    case 'inherit':
	                    case 'initial':
	                    case 'unset':
	                    case 'revert':
	                        special = child.name;
	                        break;
	                }
	                break;

	            case 'Dimension':
	                switch (child.unit) {
	                    // is not supported until IE11
	                    case 'rem':

	                    // v* units is too buggy across browsers and better
	                    // don't merge values with those units
	                    case 'vw':
	                    case 'vh':
	                    case 'vmin':
	                    case 'vmax':
	                    case 'vm': // IE9 supporting "vm" instead of "vmin".
	                        special = child.unit;
	                        break;
	                }
	                break;

	            case 'Hash': // color
	            case 'Number':
	            case 'Percentage':
	                break;

	            case 'Function':
	                if (child.name === 'var') {
	                    return true;
	                }

	                special = child.name;
	                break;

	            case 'WhiteSpace':
	                return false; // ignore space

	            default:
	                return true;  // bad value
	        }

	        values.push({
	            node: child,
	            special: special,
	            important: declaration.important
	        });
	    });

	    if (hasBadValues || values.length > count) {
	        return false;
	    }

	    if (typeof this.iehack === 'string' && this.iehack !== iehack) {
	        return false;
	    }

	    this.iehack = iehack; // move outside

	    return values;
	};

	TRBL.prototype.canOverride = function(side, value) {
	    var currentValue = this.sides[side];

	    return !currentValue || (value.important && !currentValue.important);
	};

	TRBL.prototype.add = function(name, declaration) {
	    function attemptToAdd() {
	        var sides = this.sides;
	        var side = SIDE[name];

	        if (side) {
	            if (side in sides === false) {
	                return false;
	            }

	            var values = this.getValueSequence(declaration, 1);

	            if (!values || !values.length) {
	                return false;
	            }

	            // can mix only if specials are equal
	            for (var key in sides) {
	                if (sides[key] !== null && sides[key].special !== values[0].special) {
	                    return false;
	                }
	            }

	            if (!this.canOverride(side, values[0])) {
	                return true;
	            }

	            sides[side] = values[0];
	            return true;
	        } else if (name === this.name) {
	            var values = this.getValueSequence(declaration, 4);

	            if (!values || !values.length) {
	                return false;
	            }

	            switch (values.length) {
	                case 1:
	                    values[RIGHT] = values[TOP];
	                    values[BOTTOM] = values[TOP];
	                    values[LEFT] = values[TOP];
	                    break;

	                case 2:
	                    values[BOTTOM] = values[TOP];
	                    values[LEFT] = values[RIGHT];
	                    break;

	                case 3:
	                    values[LEFT] = values[RIGHT];
	                    break;
	            }

	            // can mix only if specials are equal
	            for (var i = 0; i < 4; i++) {
	                for (var key in sides) {
	                    if (sides[key] !== null && sides[key].special !== values[i].special) {
	                        return false;
	                    }
	                }
	            }

	            for (var i = 0; i < 4; i++) {
	                if (this.canOverride(SIDES[i], values[i])) {
	                    sides[SIDES[i]] = values[i];
	                }
	            }

	            return true;
	        }
	    }

	    if (!attemptToAdd.call(this)) {
	        return false;
	    }

	    // TODO: use it when we can refer to several points in source
	    // if (this.loc) {
	    //     this.loc = {
	    //         primary: this.loc,
	    //         merged: declaration.loc
	    //     };
	    // } else {
	    //     this.loc = declaration.loc;
	    // }
	    if (!this.loc) {
	        this.loc = declaration.loc;
	    }

	    return true;
	};

	TRBL.prototype.isOkToMinimize = function() {
	    var top = this.sides.top;
	    var right = this.sides.right;
	    var bottom = this.sides.bottom;
	    var left = this.sides.left;

	    if (top && right && bottom && left) {
	        var important =
	            top.important +
	            right.important +
	            bottom.important +
	            left.important;

	        return important === 0 || important === 4;
	    }

	    return false;
	};

	TRBL.prototype.getValue = function() {
	    var result = new List$3();
	    var sides = this.sides;
	    var values = [
	        sides.top,
	        sides.right,
	        sides.bottom,
	        sides.left
	    ];
	    var stringValues = [
	        generate$3(sides.top.node),
	        generate$3(sides.right.node),
	        generate$3(sides.bottom.node),
	        generate$3(sides.left.node)
	    ];

	    if (stringValues[LEFT] === stringValues[RIGHT]) {
	        values.pop();
	        if (stringValues[BOTTOM] === stringValues[TOP]) {
	            values.pop();
	            if (stringValues[RIGHT] === stringValues[TOP]) {
	                values.pop();
	            }
	        }
	    }

	    for (var i = 0; i < values.length; i++) {
	        if (i) {
	            result.appendData({ type: 'WhiteSpace', value: ' ' });
	        }

	        result.appendData(values[i].node);
	    }

	    if (this.iehack) {
	        result.appendData({ type: 'WhiteSpace', value: ' ' });
	        result.appendData({
	            type: 'Identifier',
	            loc: null,
	            name: this.iehack
	        });
	    }

	    return {
	        type: 'Value',
	        loc: null,
	        children: result
	    };
	};

	TRBL.prototype.getDeclaration = function() {
	    return {
	        type: 'Declaration',
	        loc: this.loc,
	        important: this.sides.top.important,
	        property: this.name,
	        value: this.getValue()
	    };
	};

	function processRule$2(rule, shorts, shortDeclarations, lastShortSelector) {
	    var declarations = rule.block.children;
	    var selector = rule.prelude.children.first().id;

	    rule.block.children.eachRight(function(declaration, item) {
	        var property = declaration.property;

	        if (!MAIN_PROPERTY.hasOwnProperty(property)) {
	            return;
	        }

	        var key = MAIN_PROPERTY[property];
	        var shorthand;
	        var operation;

	        if (!lastShortSelector || selector === lastShortSelector) {
	            if (key in shorts) {
	                operation = REMOVE;
	                shorthand = shorts[key];
	            }
	        }

	        if (!shorthand || !shorthand.add(property, declaration)) {
	            operation = REPLACE;
	            shorthand = new TRBL(key);

	            // if can't parse value ignore it and break shorthand children
	            if (!shorthand.add(property, declaration)) {
	                lastShortSelector = null;
	                return;
	            }
	        }

	        shorts[key] = shorthand;
	        shortDeclarations.push({
	            operation: operation,
	            block: declarations,
	            item: item,
	       