import { hiddenFiles, root, type FileItem, type FolderItem } from "../data/files";

/** The file with this name, wherever it is in the folders. */
function findFile(name: string, folder?: FolderItem): FileItem | undefined {
  if (!folder) return findFile(name, root) ?? hiddenFiles.find((file) => file.name === name);
  for (const item of folder.children) {
    if ("children" in item) {
      const found = findFile(name, item);
      if (found) return found;
    } else if (item.name === name) return item;
  }
}

/**
 * Text with its [words](folder) links turned into buttons, [words](file:name.ext) ones into buttons that open that
 * file (or several, in order, if the names are separated by commas), and [words](https://...) ones into web links.
 */
export function linked(text: string, onOpenFolder: (folder: FolderItem) => void, onOpenFile?: (files: FileItem[]) => void) {
  // Splitting on the pattern gives: plain, words, folder, plain, words, folder, ..., plain.
  const parts = text.split(/\[([^\]]+)\]\(([^)]+)\)/);
  return parts.map((part, i) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 2) return null;
    if (parts[i + 1].startsWith("https://")) {
      return (
        <a key={i} href={parts[i + 1]} target="_blank" rel="noreferrer" className="text-link underline">
          {part}
        </a>
      );
    }
    if (parts[i + 1].startsWith("file:")) {
      const files = parts[i + 1].slice(5).split(",").map((name) => findFile(name.trim()));
      if (!onOpenFile || files.some((file) => !file)) return part;
      return (
        <button key={i} type="button" onClick={() => onOpenFile(files as FileItem[])} className="cursor-pointer text-link underline">
          {part}
        </button>
      );
    }
    const folder = root.children.find((item): item is FolderItem => "children" in item && item.name === parts[i + 1]);
    if (!folder) return part;
    return (
      <button key={i} type="button" onClick={() => onOpenFolder(folder)} className="cursor-pointer text-link underline">
        {part}
      </button>
    );
  });
}
