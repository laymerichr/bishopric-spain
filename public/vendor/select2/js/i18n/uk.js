
var assert = require('assert');
var CE = require('../');

describe('CustomEvent', function () {

  describe('new CustomEvent()', function () {

    it('should create a `CustomEvent` instance', function () {
      var e = new CE('cat');

      assert.equal(e.type, 'cat');
      assert.equal(e.bubbles, false);
      assert.equal(e.cancelable, false);
      assert.equal(e.detail, undefined);
    });

    it('should create a `CustomEvent` instance with a `details` object', function () {
      var e = new CE('meow', { detail: { foo: 'bar' } });

      assert.equal(e.type, 'meow');
      assert.equal(e.bubbles, false);
      assert.equal(e.cancelable, false);
      assert.equal(e.detail.foo, 'bar');
    });

    it('should create a `CustomEvent` instance with a `bubbles` boolean', function () {
      var e = new CE('purr', { bubbles: true });

      assert.equal(e.type, 'purr');
      assert.equal(e.bubbles, true);
      assert.equal(e.cancelable, false);
      assert.equal(e.detail, undefined);
    });

    it('should create a `CustomEvent` instance with a `cancelable` boolean', function () {
      var e = new CE('scratch', { cancelable: true