import { Route, ScrollText, ShieldCheck } from 'lucide-react';
import { structuredDataDescription } from './site';

/** The words on the home page. */
export const home = {
  heading: 'Manage your proxies from the shell',
  intro:
    'Route domains, renew certificates and see who changed what in Nginx Proxy Manager, or let your coding agent do it.',
  /** Tabs of the demo, in the order of the sessions in demo.json. */
  examples: [
    { title: 'Renew', icon: ShieldCheck },
    { title: 'Trace', icon: Route },
    { title: 'Audit', icon: ScrollText },
  ],
  /** The social card's description. */
  lede:
    'Your agent can put a service on a domain, renew a certificate and find out who changed what.',
  installNote: 'This gets the latest release and puts it on your machine.',
  structuredDescription: structuredDataDescription,
  keywords: [
    'coding agent',
    'AI agent CLI',
    'agent harness',
    'MCP-free shell integration',
    'terminal automation',
    'nginxpm automation',
  ],
  agent: {
    service: 'Nginx Proxy Manager',
    skillPath: 'nginxpm/SKILL.md',
    skillCommand: 'npx skills add piyush-gambhir/nginxpm-cli@nginxpm',
    loginCommand: 'nginxpm login',
    checkCommand: 'nginxpm user current -o json',
    resolveCommand: 'nginxpm commands resolve -- proxy delete 4',
    envPrefix: 'NGINXPM',
    reads: ['cert list', 'proxy list'],
    writes: ['cert renew', 'proxy delete'],
  },
  cards: {
    title: 'Every card is one command',
    body: 'Pick one to copy the command behind it.',
  },
  coversIntro: 'Everything in the Nginx Proxy Manager admin page.',
  areas: [
    {
      title: 'Hosts',
      body: 'Create, change, enable and disable proxy hosts, redirections and 404 hosts.',
      href: '/docs/commands/hosts',
    },
    {
      title: 'Streams, certificates and access',
      body: 'Forward TCP and UDP ports, create and renew certificates, and control who gets in.',
      href: '/docs/commands/streams-certificates-access',
    },
    {
      title: 'Users and settings',
      body: 'Manage users, read the audit log and change server settings.',
      href: '/docs/commands/administration',
    },
    {
      title: 'Accounts',
      body: 'Sign in with your email and password, or set them as environment variables for scripts.',
      href: '/docs/authentication',
    },
  ],
  signIn: {
    title: 'Sign in',
    body: 'Enter your server address, email and password.',
    command: 'nginxpm login',
  },
};
