export const site = {
  name: 'nginxpm CLI',
  binary: 'nginxpm',
  repo: 'piyush-gambhir/nginxpm-cli',
  tagline: 'Nginx Proxy Manager from your terminal',
  description:
    'A fast, scriptable CLI for proxy hosts, redirections, streams, certificates, access lists, users, audit logs, and settings, built for humans and coding agents.',
  accent: 'oklch(0.75 0.15 150)',
  accentHex: '#5dc879',
  installCommand:
    'curl -sSfL https://raw.githubusercontent.com/piyush-gambhir/nginxpm-cli/main/install.sh | sh',
};

export const repositoryUrl = `https://github.com/${site.repo}`;
export const licenseUrl = `${repositoryUrl}/blob/main/LICENSE`;
export const projectDescription =
  'nginxpm CLI is an independent, unofficial open-source command-line interface for managing Nginx Proxy Manager from the terminal.';
export const structuredDataDescription = `${projectDescription} Manage proxy hosts, streams, certificates, access lists, users, audit logs, and settings with scriptable output.`;
export const siteMetadataDescription =
  'Independent, unofficial nginxpm CLI. Agent-ready and harness-agnostic, with JSON/YAML, read-only mode, and no-input flags for hosts, streams, and certificates.';
export const siteSocialDescription =
  'nginxpm lets any shell-capable coding agent or harness manage NPM hosts, streams, and certificates with JSON/YAML, read-only mode, and no-input flags.';
