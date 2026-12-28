import { ArrowDown, Check, Lock, Server } from 'lucide-react';
import type { ReactNode } from 'react';
import { ProductIcon } from '@/components/product-icon';
import { cn } from '@/lib/utils';

const certificates = [
  { name: 'example.com', until: '20 Feb 2027' },
  { name: 'api.example.com', until: '20 Feb 2027' },
  { name: 'grafana.example.com', until: '4 Jan 2027', renewed: true },
  { name: 'files.example.com', until: '11 Mar 2027' },
];

const hosts = [
  { name: 'example.com', on: true },
  { name: 'api.example.com', on: true },
  { name: 'grafana.example.com', on: true },
  { name: 'files.example.com', on: true },
  { name: 'staging.example.com', on: false },
];

const results = [Certificates, Path, Hosts];

/** What the server looks like after each request. */
export function Scene({ session }: { session: number }) {
  const Result = results[session];
  return <Result />;
}

function Frame({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="@container flex h-full flex-col">
      <p className="mb-3 flex justify-between gap-4 px-1 text-sm text-soft">
        <span>{title}</span>
        <span className="text-right">{note}</span>
      </p>
      {children}
    </div>
  );
}

function Certificates() {
  return (
    <Frame title="Certificates" note="1 renewed">
      <ul className="grid flex-1 gap-2 @md:grid-cols-2">
        {certificates.map(({ name, until, renewed }) => (
          <li
            key={name}
            className={cn(
              'flex items-center gap-4 rounded-lg p-4 @md:flex-col @md:items-start @md:justify-between',
              renewed ? 'bg-accent text-on-accent' : 'bg-page',
            )}
          >
            <span
              className={cn(
                'grid size-10 shrink-0 place-items-center rounded-full',
                renewed ? 'bg-on-accent text-accent' : 'bg-lift text-accent-ink',
              )}
            >
              {renewed ? <Check className="size-5" strokeWidth={3} /> : <Lock className="size-4.5" />}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold leading-snug [overflow-wrap:anywhere]">{name}</span>
              <span className={cn('block text-sm', !renewed && 'text-soft')}>
                {renewed ? `Renewed, was due ${until}` : `Until ${until}`}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

function Path() {
  return (
    <Frame title="Proxy host" note="Enabled">
      <div className="grid flex-1 content-center justify-items-center gap-2 rounded-lg bg-page p-4 text-center">
        <Stop icon={<Lock className="size-5" />} title="api.example.com" note="What visitors open" />
        <ArrowDown className="size-6 text-accent-ink" />
        <p className="flex items-center gap-2.5 py-1 font-medium">
          <ProductIcon name="nginxpm" className="size-8 p-1" />
          Nginx Proxy Manager
        </p>
        <ArrowDown className="size-6 text-accent-ink" />
        <Stop
          accent
          icon={<Server className="size-5" />}
          title="10.0.0.12:8080"
          note="The service that answers"
        />
      </div>
    </Frame>
  );
}

function Stop({
  icon,
  title,
  note,
  accent = false,
}: {
  icon: ReactNode;
  title: string;
  note: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex w-full max-w-96 items-center gap-4 rounded-xl px-5 py-4 text-left',
        accent ? 'bg-accent text-on-accent' : 'bg-lift',
      )}
    >
      {icon}
      <span>
        <span className="block text-xl font-semibold tracking-[-0.02em]">{title}</span>
        <span className={cn('block text-sm', !accent && 'text-soft')}>{note}</span>
      </span>
    </div>
  );
}

function Hosts() {
  return (
    <Frame title="Proxy hosts" note="4 on, 1 off">
      <ul className="grid flex-1 gap-2">
        {hosts.map(({ name, on }) => (
          <li
            key={name}
            className={cn(
              'flex items-center justify-between gap-4 rounded-lg px-4 py-2.5',
              on ? 'bg-page' : 'bg-accent text-on-accent',
            )}
          >
            <span>
              <span className="block font-semibold leading-snug [overflow-wrap:anywhere]">{name}</span>
              {on ? null : (
                <span className="block text-sm">Turned off by user 1, 18 Dec 2026, 09:41 UTC</span>
              )}
            </span>
            <span
              className={cn(
                'flex h-6 w-10 shrink-0 rounded-full p-1',
                on ? 'justify-end bg-accent' : 'bg-on-accent',
              )}
            >
              <span className={cn('size-4 rounded-full', on ? 'bg-on-accent' : 'bg-accent')} />
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
