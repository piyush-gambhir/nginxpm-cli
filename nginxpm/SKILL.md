---
name: nginxpm
description: "Guide for managing Nginx Proxy Manager (NPM) from the terminal with the `nginxpm` CLI. Use whenever the user mentions Nginx Proxy Manager or NPM hosts: proxy hosts (domain -> upstream host:port), redirection hosts, TCP/UDP streams, 404 dead hosts, Let's Encrypt / SSL certificates (issue, renew, DNS challenge providers, HTTP reachability), access lists (basic auth, IP allow/deny), NPM users and permissions, the audit log, the default-site setting; or wants to expose a service on a domain, enable/disable a host, find which host serves a domain, or script NPM with JSON output. Resources are referenced by numeric id."
---

# Nginx Proxy Manager CLI (`nginxpm`): agent guide

The `nginxpm` binary talks to a self-hosted Nginx Proxy Manager's REST API (usually port 81). Pass
`-o json` whenever you need to read the result; messages go to stderr, data to stdout.

## Setup check

```bash
nginxpm status -o json             # server reachable? (no login needed)
nginxpm user current -o json       # proves the login works (alias: whoami)
nginxpm config list-profiles       # profiles, current one marked
```

Not configured? Ask the user to run `nginxpm login` (interactive: URL, email, password, TLS, profile
name). In CI or agents set `NGINXPM_URL`, `NGINXPM_EMAIL` and `NGINXPM_PASSWORD` (and
`NGINXPM_INSECURE=true` only for self-signed test servers). The CLI exchanges them for a token on
each run. Never print or echo credentials, and prefer env vars over `--email`/`-p`.

Several servers: each is a profile. Use `--profile <name>` for one command; don't run
`nginxpm config use-profile` unless asked.

## Safety

- Pass `--read-only` (or `NGINXPM_READ_ONLY=true`) when only reading; it blocks every create,
  update, delete, enable/disable, renew, permission and password change before a request is sent.
- Deletes prompt unless given `--confirm`. Always ask the user before deleting a host, certificate,
  access list or user: it takes the site or its TLS offline at once.
- `--no-input` never prompts; a delete without `--confirm` then fails instead of hanging.
- Changing a live host changes production traffic: confirm the target id with `get` first.
- Unsure whether a command writes? `nginxpm commands resolve -- <args>` reports its `effect`
  without running it.

## IDs

Every resource is addressed by its numeric id (`proxy get 12`). Find it by domain with
`nginxpm proxy list -o json | jq '.[] | select(.domain_names | index("app.example.com")) | .id'`.
Settings use a string id (`default-site`).

## Hosts

`proxy`, `redirect`, `stream` and `dead` share the same verbs: `list`, `get`, `create`, `update`,
`delete`, `enable`, `disable`.

```bash
nginxpm proxy list -o json
nginxpm proxy get 12 -o json
cat <<'JSON' | nginxpm proxy create -f -
{"domain_names":["app.example.com"],"forward_scheme":"http","forward_host":"10.0.0.5","forward_port":8080,"block_exploits":true}
JSON
nginxpm proxy get 12 -o json > host.json      # edit, then send it back
nginxpm proxy update 12 -f host.json           # set certificate_id here to attach a cert
nginxpm proxy disable 12 ; nginxpm proxy enable 12
nginxpm proxy delete 12 --confirm
nginxpm redirect list -o json ; nginxpm stream list -o json ; nginxpm dead list -o json
```

Bodies are NPM API objects in JSON or YAML, given with `-f` (`-f -` reads stdin); `update` sends
the body as-is. Write commands print a one-line confirmation such as `Proxy host 12 created.`
(not the resource, and nothing under `--quiet`): re-read with `get -o json`.

## Certificates and access lists

```bash
nginxpm cert list -o json ; nginxpm cert get 3 -o json
nginxpm cert test-http app.example.com www.example.com -o json   # exit 1 unless every domain is ok
nginxpm cert dns-providers                                        # always JSON
nginxpm cert create -f cert.json                                  # Let's Encrypt: issues it
nginxpm cert renew 3
nginxpm access list -o json ; nginxpm access create -f acl.json
```

## Users, audit, settings

```bash
nginxpm user list -o json ; nginxpm user get 2 -o json
nginxpm user permissions 2 -f perms.json
nginxpm user password 2 -f password.json        # {"type":"password","current":...,"secret":...}
nginxpm audit list -o json ; nginxpm audit get 40 -o json
nginxpm setting list -o json ; nginxpm setting update default-site -f setting.json
```

## When the CLI itself breaks

If an `nginxpm` command crashes, returns wrong or missing data, gives an error that doesn't say what
to do, or a feature you need is missing, report it right away (no need to ask):

```bash
nginxpm report-bug -t "<one line: what broke>" -d "<what you ran, expected, and got>"
```

The last failed command and its error are attached and scrubbed automatically (values you typed, ids,
names, numbers, emails, domains, hosts, tokens removed); it prints the issue URL. It needs no login and
works under `--read-only`. Reports are **public**: describe the behavior, never the data. No domains,
server URLs, upstream addresses, certificate or user names, and no ids in the title or description.
Don't report connection, login or permission problems, your own invalid request bodies, or NPM server
errors (HTTP 5xx, failed Let's Encrypt challenges). If it says bug reports are turned off
(`NO_BUG_REPORTS` or `NGINXPM_NO_BUG_REPORTS`), don't report and don't work around it.

## Errors

Exit code 1. With `-o json`, stderr is `{"error": "...", "status_code": N}`; API errors read
`API error <status>: <message> (url: ...)`. "authentication failed" means wrong email/password or
2FA on the account; 403 means the user lacks that permission; 404 a wrong id.

Full reference: `nginxpm/references/commands.md`, or `nginxpm <command> --help`.
