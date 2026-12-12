# Security and release gates

- No wallet connection, custody, betting execution or payment flow is part of this MVP.
- Never store API secrets in Git; use deployment environment variables.
- Keep provider keys server-side; never expose private keys or secret tokens with NEXT_PUBLIC_.
- Supabase tables have RLS enabled and no permissive public policies in the initial migration.
- Do not enable public writes until authentication, authorization and abuse controls are reviewed.
- Demo data must remain labeled fictitious.
- No deployment is triggered by repository commits.

## Release checklist
- [ ] Select and verify a compliant data provider and coverage.
- [ ] Implement server-side provider adapter and schema validation.
- [ ] Add persistent prediction snapshots and result ingestion.
- [ ] Add automated tests for Poisson distribution and market aggregation.
- [ ] Run typecheck and production build.
- [ ] Review accessibility, mobile layout and security.
- [ ] Configure environment variables.
- [ ] Obtain explicit owner approval before any deployment.
