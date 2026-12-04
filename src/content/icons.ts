const SVG_NS = "http://www.w3.org/2000/svg";

type Attributes = Readonly<Record<string, string>>;

const STROKE: Attributes = {
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "2",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
};

function setAttributes(node: Element, attributes: Attributes): void {
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
}

/** Returns a factory, so each button gets its own SVG node without parsing markup. */
function icon(viewBox: string, paint: Attributes, d: string): () => SVGSVGElement {
  return () => {
    const svg = document.createElementNS(SVG_NS, "svg");
    setAttributes(svg, { class: "h-5 w-5", viewBox, "aria-hidden": "true", ...paint });
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.append(path);
    return svg;
  };
}

export const grokIcon = icon(
  "0 0 33 32",
  { fill: "currentColor" },
  "M12.745 20.54l10.97-8.19c.539-.4 1.307-.244 1.564.38 1.349 3.288.746 7.241-1.938 9.955-2.683 2.714-6.417 3.31-9.83 1.954l-3.728 1.745c5.347 3.697 11.84 2.782 15.898-1.324 3.219-3.255 4.216-7.692 3.284-11.693l.008.009c-1.351-5.878.332-8.227 3.782-13.031L33 0l-4.54 4.59v-.014L12.743 20.544m-2.263 1.987c-3.837-3.707-3.175-9.446.1-12.755 2.42-2.449 6.388-3.448 9.852-1.979l3.72-1.737c-.67-.49-1.53-1.017-2.515-1.387-4.455-1.854-9.789-.931-13.41 2.728-3.483 3.523-4.579 8.94-2.697 13.561 1.405 3.454-.899 5.898-3.22 8.364C1.49 30.2.666 31.074 0 32l10.478-9.466",
);

export const grokBotIcon = icon(
  "0 0 100 100",
  { fill: "currentColor", "fill-rule": "evenodd" },
  "M99.9 50L99.9 52L99.7 53.9L98.7 58.4L98.4 59.6L97.9 60.8L97 62.6L94.5 66.4L93.4 68L92.5 68.9L88.1 72.7L86 74.1L80 77L78.3 77.6L76.6 78L75.9 78.8L74.2 80.6L70.6 83.7L68.5 85.2L67.1 85.9L62.4 88.1L59.9 88.8L57.8 89.2L53.6 89.6L52.1 89.7L50.5 89.7L48.5 89.4L46.4 89L44.9 88.6L42 87.6L39.6 88.7L38.4 89.2L36.6 89.6L32.7 90.2L30.8 90.2L28.9 90.1L27.1 89.8L24.6 89.1L21.7 87.9L20.1 87L19 86.3L16.5 84.4L15.1 83.1L14.3 82.2L12.3 79.8L10.6 77.1L9.6 74.8L8.8 72.4L8.3 69.9L8 66.8L7.9 64.9L8.1 63L8.3 61.8L8.9 59.9L10.3 56.3L10.8 55.2L10.9 54.6L10.3 53.1L9.8 51.6L9.3 48.9L9 46.2L8.9 42.4L9 40.7L9.4 38L10.8 33.1L11.3 31.5L12 30L12.8 28.5L14.7 25.7L16.3 23.4L17.8 21.8L22.1 18.2L23.4 17.2L24.9 16.4L27.4 15.2L30.4 13.9L32.5 13.2L34.1 12.9L39.4 12.2L42 12.1L43.5 12.2L45.1 12.4L50.5 13.6L51 13.5L51.9 12.9L53.5 12.3L55 11.8L58.8 11.2L60.5 11L61.6 11L64.3 11.2L66.5 11.6L69.1 12.5L71.6 13.7L73 14.5L75.3 16.2L76.9 17.6L78.1 18.8L79.2 20.1L80.1 21.4L81.5 23.8L82.2 25.3L82.5 25.7L82.9 26.1L85.8 27.4L87.4 28.4L88.5 29.1L89.9 30.3L92.3 32.5L93.2 33.4L94.5 34.9L95.3 36L96.6 38.2L97.5 39.9L98 41.1L98.6 43L99.5 46.8L99.8 48.7Z M54.1 46.7L49 35.7L48.5 34.2L48.6 32.7L49.1 31.4L50 30.3L51.3 29.7L52.8 29.5L54.4 29.8L55.8 30.5L57.1 31.6L58 33L61.6 40.7L63.1 44L63.5 45.5L63.5 47L63 48.3L62 49.3L60.8 50L59.3 50.2L57.7 49.9L56.2 49.2L55 48.1Z M73.5 41.2L68.4 30.1L67.9 28.7L67.9 27.2L68.4 26L69.2 25.1L70.4 24.5L71.8 24.5L73.3 24.8L74.7 25.6L75.9 26.8L76.7 28.2L81.9 39.2L82.3 40.7L82.4 42.1L81.9 43.3L81.1 44.3L79.9 44.8L78.5 44.9L77 44.5L75.6 43.7L74.4 42.5Z",
);

export const plusIcon = icon("0 0 24 24", STROKE, "M12 5v14M5 12h14");

export const checkIcon = icon("0 0 24 24", STROKE, "M20 6 9 17l-5-5");

export const bookIcon = icon("0 0 24 24", STROKE, "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20");

export const trashIcon = icon("0 0 24 24", STROKE, "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6");

export const closeIcon = icon("0 0 24 24", STROKE, "M18 6 6 18M6 6l12 12");
