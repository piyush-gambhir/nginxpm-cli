# Security policy

Report vulnerabilities privately through GitHub's "Report a vulnerability"
([Security tab](https://github.com/piyush-gambhir/nginxpm-cli/security/advisories/new)) rather than a
public issue. You'll get a reply within a week.

## How the CLI handles credentials

- Profiles live in `~/.config/nginxpm-cli/config.yaml` (`$XDG_CONFIG_HOME/nginxpm-cli/` when set),
  mode `0600` in a `0700` directory, written atomically under a file lock.
- A profile stores the NPM email and password in plain text in that file: the CLI exchanges them for
  an NPM token on each run and keeps that token in memory only, never on disk. To keep the password
  off disk, set `NGINXPM_EMAIL` and `NGINXPM_PASSWORD` in the environment instead of saving them with
  `nginxpm login`; prefer env vars over `--password`, which ends up in shell history.
- `nginxpm config view` masks saved passwords. `--verbose` redacts `Authorization`, `Cookie` and
  `Set-Cookie` headers.
- TLS is verified against the system roots. `--insecure`/`NGINXPM_INSECURE` turns verification off;
  use it only for self-signed test servers.
- `nginxpm update` verifies the SHA-256 checksum of the downloaded release before installing it.
- `nginxpm report-bug` files only the command's words and flag names (every value is replaced) and
  removes the typed values, tokens, emails, URLs, domain names, hosts, IPs, ids, names and quoted text
  from error text before filing. Reports are public GitHub issues. `NO_BUG_REPORTS=1` or
  `NGINXPM_NO_BUG_REPORTS=1` turns reporting off: nothing is recorded and nothing is filed.
