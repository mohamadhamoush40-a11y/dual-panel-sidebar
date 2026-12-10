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

## Dual sidebar block (src/components/blocks/dual-sidebar)
- Spec: the user's "Dual-Panel Sidebar Block: Build Plan (v4)"; work proceeds by its milestones (M1 core shell → M2 hardening → M3 Studio).
- Custom rail + panel instead of nesting shadcn `Sidebar`: the hover overlay and two-panel layout fight shadcn's provider state; do not fork `components/ui/sidebar.tsx`.
- Routing goes only through `SidebarRouter` (`router-adapter.tsx`); components never import a router, so the block moves between TanStack and react-router apps.
- Menu content lives only in `nav-config.tsx`; adding a module/group/item must not touch components.
- Mode-dependent visuals are CSS-only (`html[data-mode]`, `[data-hover-open]`, `rail-open:`/`rail-closed:`/`in-data-[mode=…]:` variants) so SSR and client markup match and the boot script in `__root.tsx` gives a correct first paint.
- Colors come from `--sidebar-*` tokens in styles.css (incl. `--sidebar-primary-soft`, `--sidebar-primary-border`, `--sidebar-indicator`); no hex in components.
- Rail opens on keyboard focus only (`:focus-visible`), never pointer focus: opening reflows items between mousedown and mouseup and swallows clicks.
- Mode state machine is the pure `sidebarModeReducer`; tests in src/test/dual-sidebar.test.ts.
- Appearance is normalized and versioned in `appearance/`; root attributes and inherited tokens control presentation, while mode behavior uses the same normalized delays. This keeps presets portable without component rewrites.
- Public `getSidebarBootScript` and `getAppearanceBootScript` share the full appearance boot runtime; local appearance providers never persist or overwrite document tokens, to isolate future Studio previews.
- Menu icons use semantic keys resolved by `NavIcon`; Lucide is the bundled fallback and alternate icon maps can be injected through `IconProvider`, to keep navigation configuration library-independent.
- The appearance Customize panel lives in src/components/demo (demo-only, outside the block); it changes looks only through useSidebarAppearance so the block stays panel-free.
- Extra icon sets (Tabler, Phosphor) are loaded on demand from appearance/icon-sets so the Lucide default keeps the first load small.
