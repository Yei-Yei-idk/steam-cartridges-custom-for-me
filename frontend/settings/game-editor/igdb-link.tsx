// Game Data editor: the IGDB link card. Enter the game's IGDB id, search it, then save its game data: its Game Info
// comes from IGDB, kept as the user's own edit (ADR-0077, ADR-0079). The card itself: id-link.tsx.
import { usePanelContext, type EditorSnapshot } from "../context";
import { IdLinkCard } from "./id-link";
import type { RunAction } from "./styles";

/** A positive IGDB ID or a game slug taken from an IGDB URL. */
function igdbId(input: string): number | string | undefined {
    const cleaned = input.trim();
    const numeric = (value: string): number | undefined => {
        if (!/^\d+$/.test(value)) return undefined;
        const id = Number(value);
        return Number.isSafeInteger(id) && id > 0 ? id : undefined;
    };

    const labeledId = cleaned.match(/^igdb(?:\s+game)?(?:\s+id)?\s*[:#]\s*(\d+)$/i)?.[1];
    const id = numeric(labeledId ?? cleaned);
    if (id !== undefined) return id;

    const apiId = cleaned.match(/^(?:https?:\/\/)?api\.igdb\.com\/v4\/games\/(\d+)(?:[/?#].*)?$/i)?.[1];
    const apiGameId = apiId && numeric(apiId);
    if (apiGameId !== undefined) return apiGameId;

    const pageSlug = cleaned.match(/^(?:https?:\/\/)?(?:www\.)?igdb\.com\/games\/([^/?#]+)(?:[/?#].*)?$/i)?.[1];
    const pageId = pageSlug && numeric(pageSlug);
    if (pageId !== undefined) return pageId;
    const rawSlug = pageSlug ?? cleaned.replace(/^slug:/i, "");
    let slug: string;
    try {
        slug = decodeURIComponent(rawSlug).toLowerCase();
    } catch {
        return undefined;
    }
    return /^[a-z0-9][a-z0-9_-]*$/.test(slug) ? `slug:${slug}` : undefined;
}

export function IgdbLink({ snapshot, busy, run, status }: { snapshot: EditorSnapshot; busy: boolean; run: RunAction; status?: string }) {
    const editor = usePanelContext().editor;
    return (
        <IdLinkCard
            source="IGDB"
            cardId="igdb"
            statusLine={
                snapshot.metadata.igdb_id
                    ? `Linked to IGDB game #${snapshot.metadata.igdb_id}${snapshot.metadata.matched_title ? ` (${snapshot.metadata.matched_title})` : ""}`
                    : "Not linked to an IGDB game."
            }
            idLabel="IGDB game id or URL"
            idDescription="Paste a numeric id, a game slug, or its igdb.com/games/... page address; Enter searches it"
            parseId={igdbId}
            preview={(id) => editor.previewIgdb(snapshot.appid, id)}
            link={(id) => editor.linkIgdb(snapshot.appid, id)}
            busy={busy}
            run={run}
            status={status}
        />
    );
}
