const SHELF_LOCATION_NOT_RECORDED = "Emplacement non renseigné";

function normalizeText(value) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export function parseShelfLocation(rawShelfLocation) {
  const raw = normalizeText(rawShelfLocation);

  if (!raw) {
    return {
      raw: null,
      section: null,
      classification: null,
      authorCode: null,
      recorded: false
    };
  }

  const separatorIndex = raw.indexOf(" - ");
  const hasSection = separatorIndex > -1;
  const section = hasSection
    ? normalizeText(raw.slice(0, separatorIndex))
    : null;
  const details = hasSection
    ? normalizeText(raw.slice(separatorIndex + 3))
    : raw;

  if (!details) {
    return {
      raw,
      section,
      classification: null,
      authorCode: null,
      recorded: true
    };
  }

  const tokens = details.split(/\s+/).filter(Boolean);
  let classification = details;
  let authorCode = null;

  if (tokens.length >= 2) {
    const last = tokens[tokens.length - 1];
    const previous = tokens[tokens.length - 2];
    const isAuthorCode = (value) => /^[\p{L}.]{2,10}$/u.test(value);

    if (isAuthorCode(last)) {
      authorCode = last;
      classification = tokens.slice(0, -1).join(" ");
    } else if (/^\d{1,3}$/.test(last) && isAuthorCode(previous)) {
      // Real-data case: trailing volume number (e.g. "BD ADE 2").
      authorCode = previous;
      classification = [...tokens.slice(0, -2), last].join(" ");
    }
  }

  return {
    raw,
    section,
    classification: classification || null,
    authorCode,
    recorded: true
  };
}

export function buildBookLocation({ library, shelfLocation }) {
  const parsed = parseShelfLocation(shelfLocation);

  return {
    library: library ?? null,
    shelfCode: parsed.raw,
    section: parsed.section,
    classification: parsed.classification,
    authorCode: parsed.authorCode,
    recorded: parsed.recorded,
    label: parsed.recorded ? parsed.raw : SHELF_LOCATION_NOT_RECORDED
  };
}

export { SHELF_LOCATION_NOT_RECORDED };
