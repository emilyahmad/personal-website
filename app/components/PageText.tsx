import { fileNamed, pages, type Page } from "../data/pages";

/** Text with the [words](target) syntax from files.ts, as ordinary links. */
function withLinks(text: string) {
  // Splitting on two groups gives: text, words, target, text, words, target, ...
  const parts = text.split(/\[([^\]]+)\]\(([^)]+)\)/g);
  return parts.map((part, i) => {
    if (i % 3 === 2) return null;
    if (i % 3 === 0) return part;
    const target = parts[i + 1];
    const href = target.startsWith("http")
      ? target
      : target.startsWith("file:")
        ? fileNamed(target.slice(5).split(",")[0])?.path
        : pages.find((p) => p.item.name === target)?.path;
    return (
      <a key={i} href={href} tabIndex={-1}>
        {part}
      </a>
    );
  });
}

function Content({ page: { item } }: { page: Page }) {
  if ("children" in item) return null;
  // The README gives an age and a school email, so search engines are asked not to quote it.
  if ("text" in item)
    return (
      <div data-nosnippet={item.name === "README.md" || undefined} style={{ whiteSpace: "pre-line" }}>
        {withLinks(item.text)}
      </div>
    );
  const content = "game" in item ? item.game : "story" in item ? item.story : "slideshow" in item ? item.slideshow : item.project;
  const description = "caption" in content ? content.caption : content.description;
  const images =
    "slideshow" in item
      ? item.slideshow.images.map((src) => ({ src, alt: item.slideshow.alt }))
      : "story" in item
        ? item.story.images
        : "game" in item
          ? (item.game.screenshots ?? [])
          : [];
  return (
    <>
      {description && <p>{withLinks(description)}</p>}
      {images.map(({ src, alt }) => (
        <img key={src} src={src} alt={alt} loading="lazy" />
      ))}
      {content.links?.map((link) => (
        <a key={link.href} href={link.href} tabIndex={-1}>
          {link.label}
        </a>
      ))}
    </>
  );
}

/**
 * The page's words as plain HTML, hidden from view. Windows are only drawn in the browser after the page
 * loads, so without this search engines and screen readers would find just a folder. It must only ever say
 * what the windows say: search engines penalize hidden text that differs.
 */
export function PageText({ page }: { page?: Page }) {
  const shown = page ? [page] : ["README.md", "WORK.md"].flatMap((name) => fileNamed(name) ?? []);
  return (
    <div className="sr-only">
      <h1>{page?.heading ?? "Emily Ahmad"}</h1>
      {shown.map((p) => (
        <Content key={p.path} page={p} />
      ))}
      <nav aria-label="All pages">
        <a href="/" tabIndex={-1}>
          Emily Ahmad
        </a>
        {pages.map((p) => (
          <a key={p.path} href={p.path} tabIndex={-1}>
            {p.heading}
          </a>
        ))}
      </nav>
    </div>
  );
}
