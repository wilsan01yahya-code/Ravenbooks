import { escapeHtml } from "../src/services/escape.js";

describe("escapeHtml", () => {
  test("escapes HTML metacharacters", () => {
    expect(escapeHtml(`<script>alert("x") & 'y'</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;"
    );
  });

  test("escapes ampersands first so entities are not double-escaped", () => {
    expect(escapeHtml("&lt;")).toBe("&amp;lt;");
  });

  test.each([
    [null, ""],
    [undefined, ""],
    [0, "0"],
    [42, "42"]
  ])("converts %p to %p", (value, expected) => {
    expect(escapeHtml(value)).toBe(expected);
  });
});
