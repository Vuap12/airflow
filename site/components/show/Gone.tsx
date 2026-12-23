import { Cloud } from "@/components/Cloud";
import type { ShowWords } from "@/lib/words";

/** What is left when somebody presses Quit: the cloud drifts away until it is called back. */
export function Gone({ words, comeBack }: { words: ShowWords["gone"]; comeBack: () => void }) {
  return (
    <div className="gone">
      <Cloud className="gone-cloud" />
      <p>{words.line}</p>
      <button type="button" className="chip" onClick={comeBack}>{words.back}</button>
    </div>
  );
}
