# Design Brief — Ravenbooks Loop 3

## Goal

A pleasant, easy-to-use French site for ordinary visitors on phones with slow connections. The product answers one question: **which library has this book and where is it on the shelf?**

## Constraints

- CSS is inline in a `<style>` in the shared layout (CSP allows no external stylesheet, font or script)
- System font stack
- Total HTML+CSS under 50 KB per page
- No new dependency
- No JavaScript required
- Use logical CSS properties (`margin-inline`, `padding-inline`, `text-align: start`) so Arabic RTL can be added later

## Look

- Deep navy header, sky-blue accent, warm off-white background
- CSS variables for all colours and spacing in one place
- Green badge for confirmed library details
- Amber badge for "à confirmer"
- Light and dark modes via `prefers-color-scheme`

## Components

- **Header**: site name and search box
- **Footer**: note that library details are being confirmed
- **Result card**: cover thumbnail or colour placeholder with the title's first letter, title, authors, library badge, shelf-code chip
- **Pagination**
- **Empty state**
- **Error and 404 pages**
- **Book page**: prominent "Où le trouver" card first, details below

## Usability

- 44 px minimum tap targets
- 16 px minimum text
- Visible focus outlines
- Sufficient contrast
- Alt text on cover images
