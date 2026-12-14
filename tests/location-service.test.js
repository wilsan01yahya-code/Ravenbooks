import {
  buildBookLocation,
  parseShelfLocation
} from "../src/services/location.js";

describe("parseShelfLocation", () => {
  test.each([
    {
      name: "standard IF shelf code",
      raw: "Adulte - 936.402 CES",
      expected: {
        raw: "Adulte - 936.402 CES",
        section: "Adulte",
        classification: "936.402",
        authorCode: "CES",
        recorded: true
      }
    },
    {
      name: "adolescent shelf code",
      raw: "Adolescent - 936.402 CES",
      expected: {
        raw: "Adolescent - 936.402 CES",
        section: "Adolescent",
        classification: "936.402",
        authorCode: "CES",
        recorded: true
      }
    },
    {
      name: "decimal classification",
      raw: "Adulte - 937.03 CES",
      expected: {
        raw: "Adulte - 937.03 CES",
        section: "Adulte",
        classification: "937.03",
        authorCode: "CES",
        recorded: true
      }
    },
    {
      name: "scolaire code with dot in classification",
      raw: "Scolaire - 842.4 MOL",
      expected: {
        raw: "Scolaire - 842.4 MOL",
        section: "Scolaire",
        classification: "842.4",
        authorCode: "MOL",
        recorded: true
      }
    },
    {
      name: "fonds local code",
      raw: "Fonds local - FL 967.71 DJI",
      expected: {
        raw: "Fonds local - FL 967.71 DJI",
        section: "Fonds local",
        classification: "FL 967.71",
        authorCode: "DJI",
        recorded: true
      }
    },
    {
      name: "jeunesse periodical without author code shape",
      raw: "Jeunesse - Périodique",
      expected: {
        raw: "Jeunesse - Périodique",
        section: "Jeunesse",
        classification: "Périodique",
        authorCode: null,
        recorded: true
      }
    },
    {
      name: "premiere lecture code",
      raw: "Première Lecture - PL GUI",
      expected: {
        raw: "Première Lecture - PL GUI",
        section: "Première Lecture",
        classification: "PL",
        authorCode: "GUI",
        recorded: true
      }
    },
    {
      name: "comic shelf code",
      raw: "Adolescent - BD AVE",
      expected: {
        raw: "Adolescent - BD AVE",
        section: "Adolescent",
        classification: "BD",
        authorCode: "AVE",
        recorded: true
      }
    },
    {
      name: "long learner-library section name",
      raw: "Bibliothèque de l'apprenant - E US 423 COL",
      expected: {
        raw: "Bibliothèque de l'apprenant - E US 423 COL",
        section: "Bibliothèque de l'apprenant",
        classification: "E US 423",
        authorCode: "COL",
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
        shelfLocation: "Adulte - 936.402 CES"
      })
    ).toEqual({
      library: "Institut_Francais",
      shelfCode: "Adulte - 936.402 CES",
      section: "Adulte",
      classification: "936.402",
      authorCode: "CES",
      recorded: true,
      label: "Adulte - 936.402 CES"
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
