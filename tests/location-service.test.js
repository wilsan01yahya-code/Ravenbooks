import {
  buildBookLocation,
  parseShelfLocation
} from "../src/services/location.js";

// Real shelf-code shapes observed in Ravenbooks.sql (measured). Keep raw string.
describe("parseShelfLocation", () => {
  test.each([
    {
      name: "number + author code",
      raw: "Adulte - 001 MOZ",
      expected: {
        raw: "Adulte - 001 MOZ",
        section: "Adulte",
        classification: "001",
        authorCode: "MOZ",
        recorded: true
      }
    },
    {
      name: "decimal classification",
      raw: "Adolescent - 001.015 NES",
      expected: {
        raw: "Adolescent - 001.015 NES",
        section: "Adolescent",
        classification: "001.015",
        authorCode: "NES",
        recorded: true
      }
    },
    {
      name: "space inside the number",
      raw: "Adulte - 070.570 6 GUI",
      expected: {
        raw: "Adulte - 070.570 6 GUI",
        section: "Adulte",
        classification: "070.570 6",
        authorCode: "GUI",
        recorded: true
      }
    },
    {
      name: "letter + author code (common jeunesse shape)",
      raw: "Jeunesse - A ABI",
      expected: {
        raw: "Jeunesse - A ABI",
        section: "Jeunesse",
        classification: "A",
        authorCode: "ABI",
        recorded: true
      }
    },
    {
      name: "trailing volume number",
      raw: "Jeunesse - BD ADE 2",
      expected: {
        raw: "Jeunesse - BD ADE 2",
        section: "Jeunesse",
        classification: "BD 2",
        authorCode: "ADE",
        recorded: true
      }
    },
    {
      name: "extra letter in classification",
      raw: "Fonds Anglais - E A BEA",
      expected: {
        raw: "Fonds Anglais - E A BEA",
        section: "Fonds Anglais",
        classification: "E A",
        authorCode: "BEA",
        recorded: true
      }
    },
    {
      name: "fonds local with spaced classification",
      raw: "Fonds local - FL D 307.7 CHI",
      expected: {
        raw: "Fonds local - FL D 307.7 CHI",
        section: "Fonds local",
        classification: "FL D 307.7",
        authorCode: "CHI",
        recorded: true
      }
    },
    {
      name: "BD adulte code",
      raw: "BD Adulte - BD ABD",
      expected: {
        raw: "BD Adulte - BD ABD",
        section: "BD Adulte",
        classification: "BD",
        authorCode: "ABD",
        recorded: true
      }
    },
    {
      name: "no author code (periodical)",
      raw: "Adolescent - Périodique",
      expected: {
        raw: "Adolescent - Périodique",
        section: "Adolescent",
        classification: "Périodique",
        authorCode: null,
        recorded: true
      }
    },
    {
      name: "apostrophe in section name",
      raw: "Bibliothèque de l'apprenant - C PAT",
      expected: {
        raw: "Bibliothèque de l'apprenant - C PAT",
        section: "Bibliothèque de l'apprenant",
        classification: "C",
        authorCode: "PAT",
        recorded: true
      }
    },
    {
      name: "UD location without section separator",
      raw: "UD-Balballa",
      expected: {
        raw: "UD-Balballa",
        section: null,
        classification: "UD-Balballa",
        authorCode: null,
        recorded: true
      }
    },
    {
      name: "missing null value",
      raw: null,
      expected: {
        raw: null,
        section: null,
        classification: null,
        authorCode: null,
        recorded: false
      }
    },
    {
      name: "missing empty string",
      raw: "   ",
      expected: {
        raw: null,
        section: null,
        classification: null,
        authorCode: null,
        recorded: false
      }
    }
  ])("parses $name", ({ raw, expected }) => {
    expect(parseShelfLocation(raw)).toEqual(expected);
  });
});

describe("buildBookLocation", () => {
  test("includes library and a recorded label", () => {
    expect(
      buildBookLocation({
        library: "Institut_Francais",
        shelfLocation: "Adulte - 001 MOZ"
      })
    ).toEqual({
      library: "Institut_Francais",
      shelfCode: "Adulte - 001 MOZ",
      section: "Adulte",
      classification: "001",
      authorCode: "MOZ",
      recorded: true,
      label: "Adulte - 001 MOZ"
    });
  });

  test("uses a clear not-recorded label when shelf code is missing", () => {
    expect(buildBookLocation({ library: "UD", shelfLocation: null })).toEqual({
      library: "UD",
      shelfCode: null,
      section: null,
      classification: null,
      authorCode: null,
      recorded: false,
      label: "Emplacement non renseigné"
    });
  });
});
