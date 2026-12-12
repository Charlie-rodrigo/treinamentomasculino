<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Access control lives in Postgres RLS (`is_active_admin`, `can_access_training`); admin-only writes to profiles/auth go through server functions that re-check `is_active_admin`. Why: users must never self-authorize.
- Roles are in `user_roles`, never on profiles. Why: prevents privilege escalation.
- Video links are converted to embeds by `src/lib/video.ts`. Why: one place for Drive/YouTube/Vimeo support.
- AuthProvider at the root owns the single identity-change listener and shared session state. Why: prevent duplicate auth queries and clear private caches on sign-out.
- Invitation and recovery links return to a public password-setting page. Why: exchange the email link before entering protected content.
- Owner administration is pinned to the provisioned user UUID in Postgres, never email or browser state. Why: changing or registering an email cannot grant administrator privileges.
- Drive imports identify modules and lessons by their source IDs and only insert missing records. Why: repeat imports must preserve existing titles, order and content.
- Course introductions use lesson position zero in an existing module and are displayed before the module list. Why: preserve normal lesson permissions without creating an extra module.
