import { readInstaller } from "@/lib/github";

const TEMPORARY_REDIRECT = 307;

export const dynamic = "force-dynamic";

/** Sends whoever asks to the newest installer, whatever its version is by then. */
export async function GET(): Promise<Response> {
  return Response.redirect(await readInstaller(), TEMPORARY_REDIRECT);
}
