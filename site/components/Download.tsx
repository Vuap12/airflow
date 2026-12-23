import { Mark } from "@/components/Mark";
import { readVersion } from "@/lib/github";
import { DOWNLOAD_PATH } from "@/lib/links";
import type { DownloadWords } from "@/lib/words";

/** The installer for the Mac, and the systems that come after it. */
export async function Download({ words }: { words: DownloadWords }) {
  const version = await readVersion();

  return (
    <div className="download" data-part="download">
      <div className="download-row">
        <a className="start" href={DOWNLOAD_PATH}><Mark system="macos" />{words.mac}</a>
        <span className="soon"><Mark system="windows" />Windows <small>{words.soon}</small></span>
        <span className="soon"><Mark system="linux" />Linux <small>{words.soon}</small></span>
      </div>
      <p>{version && `v${version} · `}{words.requires}</p>
    </div>
  );
}
