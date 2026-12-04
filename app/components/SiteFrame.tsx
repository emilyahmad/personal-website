/**
 * The page frame every page uses, so "emily ahmad" and the file-tree navigation sit in exactly the same
 * place on every page. Layout, top to bottom, in one column centered on the screen:
 *   heading  - "emily ahmad"
 *   children - the main box, 16:9. On the home page it holds the video, then the menu; on other pages it
 *              holds the page's file-tree path and its content. It grows taller if the content needs it.
 *   footer   - one line of small text (the home page's subtitle). It always takes up its space, even when
 *              empty, so the column is the same height and the heading doesn't shift between pages.
 */
export function SiteFrame({
  heading,
  footer,
  children,
}: {
  heading: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-white px-6 py-6 sm:px-12">
      {/*
        The heading, main box and footer share this column, so their left edges line up.
        Size: the column fills the page width, but max-w-[...] caps it so everything fits on screen.
        8rem is the height kept free for the heading, footer and page padding; lower it to let the box
        grow taller. 16/9 must match the box's aspect-[...] below.
      */}
      <div className="w-full max-w-[calc((100svh-8rem)*16/9)]">
        <div className="mb-3 text-left text-xl tracking-tight sm:text-2xl">{heading}</div>
        <div className="relative aspect-[1920/1080]">{children}</div>
        <div className="mt-3 text-sm sm:text-base">{footer ?? " "}</div>
      </div>
      {/* Pinned to the bottom of the page, outside the column, so it never moves the heading. */}
      <p className="absolute inset-x-0 bottom-3 text-center text-xs text-neutral-400">
        made with <span aria-label="love">&hearts;</span> by emily ahmad
      </p>
    </main>
  );
}
