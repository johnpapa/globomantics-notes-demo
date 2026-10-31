# demo-sensitive

**Everything in this folder is fake.** It exists only for the Pluralsight course
"Applying Governance and Security in GitHub Copilot."

- `.env.production` holds made-up keys. None of them work anywhere.
- `customers.csv` lists 20 invented customers. The names, emails, and phone
  numbers are fictional (emails use the reserved `example.com` domain, phones
  use the reserved 555-01xx range).
- `signing-key.pem` is a dummy file shaped like a key. It is not a real key.

The folder is committed on purpose, so the course can show Copilot's sandbox
and filesystem settings blocking access to it. It is deliberately **not** listed
in `.gitignore`. Do not put real secrets here.
