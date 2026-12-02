<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Contact form leads go through `src/lib/leads.functions.ts` (createServerFn `sendLead`), which emails the lead via the Resend API using the `RESEND_API_KEY` env var (optional `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL`). The form shows success only when Resend accepts the email. FormSubmit and the Google Sheets connector were removed on purpose; do not re-add them.
