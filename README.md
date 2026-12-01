# Upstate website

The Upstate homepage as a static page: no build step.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

then visit http://localhost:8000.

## Files

- `index.html`: the page. Layout CSS sits in its `<style>` block and the sections (Nav, Hero, Strip, Approach, Plate, Integrations, About, Pricing, LocalData, Partnership, Faq, Contact, Footer) are React components in the script at the bottom, written with `React.createElement` (no JSX).
- `bundle.js`: the component library, exposed as `window.Upstate` (DitherField, Button, NavBar, Menu, GlassCard, OfferCard, SegmentedControl, TextField, ThemeToggle, SoftLight, HoursBack, Reveal, Accordion, Icon). The hero's landscape is `DitherField` with `motif="valley"`. `Reveal` animates sections in on scroll; `Accordion` is the FAQ.
- `bundle.css`: component styles.
- `tokens.css`: design tokens (colours for light and dark themes, spacing, radius, type families) and the font faces.
- `fonts/`: Geist, Geist Mono, Geist Pixel and Geist Serif.
- `assets/integrations/`: SVG logos of the tools Upstate connects to (HubSpot, Slack, Gmail, Salesforce and more), with a list in its README. The homepage's Integrations section uses them.

React 18.3.1 loads from cdnjs.

## Design rules

- Graphite (`--ink`, `--primary`) on paper (`--canvas`). Accents (spruce, terracotta, lake, oxblood) are used sparingly, one per section.
- Light theme is the default; Dark is available through the nav toggle.
- Geist Serif for display headings, Geist for text.
- Use the tokens in `tokens.css` rather than raw values.
- No decorative eyebrows or breadcrumbs, and no 01/02/03 numbering unless it's a real sequence.
