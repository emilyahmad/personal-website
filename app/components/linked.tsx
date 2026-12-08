import { root, type FolderItem } from "../data/files";

/** Text with its [words](folder) links turned into buttons, and [words](https://...) ones into web links. */
export function linked(text: string, onOpenFolder: (folder: FolderItem) => void) {
  // Splitting on the pattern gives: plain, words, folder, plain, words, folder, ..., plain.
  const parts = text.split(/\[([^\]]+)\]\(([^)]+)\)/);
  return parts.map((part, i) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 2) return null;
    if (parts[i + 1].startsWith("https://")) {
      return (
        <a key={i} href={parts[i + 1]} target="_blank" rel="noreferrer" className="text-[#4ea1ff] underline">
          {part}
        </a>
      );
    }
    const folder = root.children.find((item): item is FolderItem => "children" in item && item.name === parts[i + 1]);
    if (!folder) return part;
    return (
      <button key={i} type="button" onClick={() => onOpenFolder(folder)} className="cursor-pointer text-[#4ea1ff] underline">
        {part}
      </button>
    );
  });
}
