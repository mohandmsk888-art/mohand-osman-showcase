import test from "node:test";
import assert from "node:assert/strict";
import { classifyBookEvidence, extractIsbn, isValidIsbn, usableBookTitle } from "../src/lib/book-import-normalize";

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

test("classifies only products with verifiable book evidence as books", () => {
  const base = {
    path: "/dp/B0D5HVSW5T",
    title: "Little Corner",
    author: "Coco Wyo",
    category: "",
    hasIsbn: false,
    hasBookSchema: false,
    hasBookFormat: false,
  };
  assert.equal(classifyBookEvidence(base), "unverified");
  assert.equal(classifyBookEvidence({ ...base, hasIsbn: true }), "book");
  assert.equal(classifyBookEvidence({ ...base, hasBookSchema: true }), "book");
  assert.equal(classifyBookEvidence({ ...base, hasBookFormat: true }), "book");
  assert.equal(classifyBookEvidence({ ...base, category: "Books > Coloring Books" }), "book");
  assert.equal(classifyBookEvidence({ ...base, title: "Adult Coloring Book" }), "book");
  assert.equal(classifyBookEvidence({ ...base, title: "Acoustic Guitar", path: "/dp/B000000000" }), "unverified");
  assert.equal(classifyBookEvidence({ ...base, title: "Acoustic Guitar", path: "/guitar/accessories" }), "not_book");
  assert.equal(classifyBookEvidence({ ...base, category: "Electronics" }), "not_book");
});
