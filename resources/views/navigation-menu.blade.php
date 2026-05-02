next = 45;
                  break;
                }

                _context2.next = 45;
                return _awaitAsyncGenerator(_iterator2.return());

              case 45:
                _context2.prev = 45;

                if (!_didIteratorError2) {
                  _context2.next = 48;
                  break;
                }

                throw _iteratorError2;

              case 48:
                return _context2.finish(45);

              case 49:
                return _context2.finish(40);

              case 50:
              case "end":
                return _context2.stop();
            }
          }
        }, _callee2, null, [[2, 36, 40, 50], [14, 25, 28, 31], [41,, 45, 49]]);
      }))();
    }
  }, {
    key: "parse",
    value: function parse() {
      var _this2 = this;

      return _wrapAsyncGenerator( /*#__PURE__*/regeneratorRuntime.mark(function _callee3() {
        var iterator, options, emitSheet, emitHyperlinks, hyperlinks, _this2$workbook, sharedStrings, styles, properties, inCols, inRows, inHyperlinks, cols, row, c, current, _iteratorNormalCompletion3, _didIteratorError3, _iteratorError3, _iterator3, _step3, _value3, events, worksheetEvents, _iterator6, _step6, _step6$value, eventType, value, node, r, styleId, style, hyperlink, _node, address, cell, _style, cellValue, index, _hyperlink;

        return regeneratorRuntime.wrap(function _callee3$(_context3) {
          while (1) {
            switch (_context3.prev = _context3.next) {
              case 0:
                iterator = _this2.iterator, options = _this2.options;
                emitSheet = false;
                emitHyperlinks = false;
                hyperlinks = null;
                _context3.t0 = options.worksheets;
                _context3.next = _context3.t0 === 'emit' ? 7 : _context3.t0 === 'prep' ? 9 : 10;
                break;

              case 7:
                emitSheet = true;
                return _context3.abrupt("break", 11);

              case 9:
                return _context3.abrupt("break", 11);

              case 10:
                return _context3.abrupt("break", 11);

              case 11:
                _context3.t1 = options.hyperlinks;
                _context3.next = _context3.t1 === 'emit' ? 14 : _context3.t1 === 'cache' ? 16 : 18;
                break;

              case 14:
                emitHyperlinks = true;
                return _context3.abrupt("break", 19);

              case 16:
                _this2.hyperlinks = hyperlinks = {};
                return _context3.abrupt("break", 19);

              case 18:
                return _context3.abrupt("break", 19);

              case 19:
                if (!(!emitSheet && !emitHyperlinks && !hyperlinks)) {
                  _context3.next = 21;
                  break;
                }

                return _context3.abrupt("return");

              case 21:
                // references
                _this2$workbook = _this2.workbook, sharedStrings = _this2$workbook.sharedStrings, styles = _this2$workbook.styles, properties = _this2$workbook.properties; // xml position

                inCols = false;
                inRows = false;
                inHyperlinks = false; // parse state

                cols = null;
                row = null;
                c = null;
                current = null;
                _iteratorNormalCompletion3 = true;
                _didIteratorError3 = false;
                _context3.prev = 31;
                _iterator3 = _asyncIterator(parseSax(iterator));

              case 33:
                _context3.next = 35;
                return _awaitAsyncGenerator(_iterator3.next());

              case 35:
                _step3 = _context3.sent;
                _iteratorNormalCompletion3 = _step3.done;
                _context3.next = 39;
                return _awaitAsyncGenerator(_step3.value);

              case 39:
                _value3 = _context3.sent;

                if (_iteratorNormalCompletion3) {
                  _context3.next = 153;
                  break;
                }

                events = _value3;
                worksheetEvents = [];
                _iterator6 = _createForOfIteratorHelper(events);
                _context3.prev = 44;

                _iterator6.s();

              case 46:
                if ((_step6 = _iterator6.n()).done) {
                  _context3.next = 139;
                  break;
                }

                _step6$value = _step6.value, eventType = _step6$value.eventType, value = _step6$value.value;

                if (!(eventType === 'opentag')) {
                  _context3.next = 82;
                  break;
                }

                node = value;

                if (!emitSheet) {
                  _context3.next = 71;
                  break;
                }

                _context3.t2 = node.name;
                _context3.next = _context3.t2 === 'cols' ? 54 : _context3.t2 === 'sheetData' ? 57 : _context3.t2 === 'col' ? 59 : _context3.t2 === 'row' ? 61 : _context3.t2 === 'c' ? 63 : _context3.t2 === 'f' ? 65 : _context3.t2 === 'v' ? 67 : _context3.t2 === 'mergeCell' ? 69 : 70;
                break;

              case 54:
                inCols = true;
                cols = [];
                return _context3.abrupt("break", 71);

              case 57:
                inRows = true;
                return _context3.abrupt("break", 71);

              case 59:
                if (inCols) {
                  cols.push({
                    min: parseInt(node.attributes.min, 10),
                    max: parseInt(node.attributes.max, 10),
                    width: parseFloat(node.attributes.width),
                    styleId: parseInt(node.attributes.style || '0', 10)
                  });
                }

                return _context3.abrupt("break", 71);

              case 61:
                if (inRows) {
                  r = parseInt(node.attributes.r, 10);
                  row = new Row(_this2, r);

                  if (node.attributes.ht) {
                    row.height = parseFloat(node.attributes.ht);
                  }

                  if (node.attributes.s) {
                    styleId = parseInt(node.attributes.s, 10);
                    style = styles.getStyleModel(styleId);

                    if (style) {
                      row.style = style;
                    }
                  }
                }

                return _context3.abrupt("break", 71);

              case 63:
                if (row) {
                  c = {
                    ref: node.attributes.r,
                    s: parseInt(node.attributes.s, 10),
                    t: node.attributes.t
                  };
                }

                return _context3.abrupt("break", 71);

              case 65:
                if (c) {
                  current = c.f = {
                    text: ''
                  };
                }

                return _context3.abrupt("break", 71);

              case 67:
                if (c) {
                  current = c.v = {
                    text: ''
                  };
                }

                return _context3.abrupt("break", 71);

              case 69:
                return _context3.abrupt("break", 71);

              case 70:
                return _context3.abrupt("break", 71);

              case 71:
                if (!(emitHyperlinks || hyperlinks)) {
                  _context3.next = 80;
                  break;
                }

                _context3.t3 = node.name;
                _context3.next = _context3.t3 === 'hyperlinks' ? 75 : _context3.t3 === 'hyperlink' ? 77 : 79;
                break;

              case 75:
                inHyperlinks = true;
                return _context3.abrupt("break", 80);

              case 77:
                if (inHyperlinks) {
                  hyperlink = {
                    ref: node.attributes.ref,
                    rId: node.attributes['r:id']
                  };

                  if (emitHyperlinks) {
                    worksheetEvents.push({
                      eventType: 'hyperlink',
                      value: hyperlink
                    });
                  } else {
                    hyperlinks[hyperlink.ref] = hyperlink;
                  }
                }

                return _context3.abrupt("break", 80);

              case 79:
                return _context3.abrupt("break", 80);

              case 80:
                _context3.next = 137;
                break;

              case 82:
                if (!(eventType === 'text')) {
                  _context3.next = 86;
                  break;
                }

                // only text data is for sheet values
                if (emitSheet) {
                  if (current) {
                    current.text += value;
                  }
                }

                _context3.next = 137;
                break;

              case 86:
                if (!(eventType === 'closetag')) {
                  _context3.next = 137;
                  break;
                }

                _node = value;

                if (!emitSheet) {
                  _context3.next = 130;
                  break;
                }

                _context3.t4 = _node.name;
                _context3.next = _context3.t4 === 'cols' ? 92 : _context3.t4 === 'sheetData' ? 95 : _context3.t4 === 'row' ? 97 : _context3.t4 === 'c' ? 101 : 129;
                break;

              case 92:
                inCols = false;
                _this2._columns = Column.fromModel(cols);
                return _context3.abrupt("break", 130);

              case 95:
                inRows = false;
                return _context3.abrupt("break", 130);

              case 97:
                _this2._dimensions.expandRow(row);

                worksheetEvents.push({
                  eventType: 'row',
                  value: row
                });
                row = null;
                return _context3.abrupt("break", 130);

              case 101:
                if (!(row && c)) {
                  _context3.next = 128;
                  break;
                }

                address = colCache.decodeAddress(c.ref);
                cell = row.getCell(address.col);

                if (c.s) {
                  _style = styles.getStyleModel(c.s);

                  if (_style) {
                    cell.style = _style;
                  }
                }

                if (!c.f) {
                  _context3.next = 111;
                  break;
                }

                cellValue = {
                  formula: c.f.text
                };

                if (c.v) {
                  if (c.t === 'str') {
                    cellValue.result = utils.xmlDecode(c.v.text);
                  } else {
                    cellValue.result = parseFloat(c.v.text);
                  }
                }

                cell.value = cellValue;
                _context3.next = 126;
                break;

              case 111:
                if (!c.v) {
                  _context3.next = 126;
                  break;
                }

                _context3.t5 = c.t;
                _context3.next = _context3.t5 === 's' ? 115 : _context3.t5 === 'str' ? 118 : _context3.t5 === 'e' ? 120 : _context3.t5 === 'b' ? 122 : 124;
                break;

              case 115:
                index = parseInt(c.v.text, 10);

                if (sharedStrings) {
                  cell.value = sharedStrings[index];
                } else {
                  cell.value = {
                    sharedString: index
                  };
                }

              