import test from "node:test";
import assert from "node:assert/strict";
import { extractIsbn, isValidIsbn, usableBookTitle } from "../src/lib/book-import-normalize";

test("validates ISBN-13 and ISBN-10 checksums", () => {
  assert.equal(isValidIsbn("9798326983169"), true);
  assert.equal(isValidIsbn("9798321649268"), true);
  assert.equal(isValidIsbn("0525610472"), true);
  assert.equal(isValidIsbn("9798326983160"), false);
  assert.equal(isValidIsbn("B0D5HVSW5T"), false);
});

test("extracts ISBN from labeled details and JSON-LD without treating ASIN as ISBN", () => {
  assert.equal(extractIsbn('<li>ISBN-13: 979-8326-98316-9</li>'), "9798326983169");
  assert.equal(extractIsbn('<script type="application/ld+json">{"isbn":"9798321649268"}</script>'), "9798321649268");
  assert.equal(extractIsbn('<div data-asin="B0D5HVSW5T"></div>'), "");
});

test("keeps a bibliographic main title separate from obvious Amazon subtitle keywords", () => {
  assert.equal(usableBookTitle("Little Corner: Coloring Book for Adults and Teens, Super Cute Designs of Cozy Spaces"), "Little Corner");
  assert.equal(usableBookTitle("A Space: A Novel"), "A Space: A Novel");
  assert.equal(usableBookTitle("Amazon.com: Online Shopping"), "");
});
