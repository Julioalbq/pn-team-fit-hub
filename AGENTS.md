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

## PN CLUB rules
- Roles live only in `user_roles`; public signup gets the student role, staff roles come from single-use email-bound invitations. Why: prevents self-promotion.
- Health data access is scoped by `student_teams`: personal acts on workouts/pain, nutritionist on meals/nutrition, admin manages access only. Why: least-privilege access to sensitive data.
- Signed-out visitors see an in-memory demo with a profile switcher; signed-in users only see Cloud data. Why: demo never mixes with real records.
- Screen logic lives in `src/features/pn/`; route files only set head metadata and render a screen. Why: keeps routes thin and shared UI in one place.
- Workout and nutrition prescriptions are one weekly plan per student and kind in `care_plans.content.days` (mon…sun); parsing and weekday rules live in `src/features/pn/week.ts`. Why: one source for staff editing and the student's day view.
- Workout history and progress rules live in `progression.ts`; each set event carries session, weekday, series number and effort, and each series target uses its own previous set. Why: daily targets and summaries use the same durable records without mixing different series.
- Meal intake lives in `meal_logs`, separate from photo-validation events; `foods.ts` calculates approximate macros and equivalent swaps, and `nutrition.ts` calculates adherence. Why: marking an item eaten is not approving a plate photo.
- Health details and evolution logs use team-scoped tables, while notification preferences remain on the user's profile; read receipts use `channel_reads`. Why: sensitive data and per-user preferences have different access scopes.
- Private images, videos and audio share `attachment.tsx` with short-lived signed URLs. Why: all attachment surfaces recheck current team access when renewing links.
- Demo fixtures use a fixed reference date and authenticated profile forms wait for account loading. Why: server rendering must match hydration and real account forms must never start with demo values.
- Theme state lives in a shared client-side provider, restores device storage after hydration, and switches global semantic CSS tokens and toast appearance. Why: every screen uses the same preference without mixing presentation settings into health records.
- PDF prescription imports extract selectable text in the browser and send only that text to an authenticated AI server function; staff preview and choose how to merge before saving. Why: avoids storing health PDFs and preserves role checks and explicit confirmation.

- All in-app brand images render through the shared Logo component using the theme provider. Why: headers and account screens switch bear assets consistently.
