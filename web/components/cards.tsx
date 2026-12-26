import {
  ACCENT,
  BAD,
  Command,
  Cross,
  DEEP,
  FOG,
  GOOD,
  INK,
  Line,
  NIGHT,
  PANEL,
  PAPER,
  R,
  SOFT,
  SUN,
  Sheet,
  T,
  Tick,
} from '@/components/card-kit';

const Padlock = ({ x, y, s = 1, fill = INK }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-5-1v-5a5 5 0 0 1 10 0v5" strokeWidth="2.6" style={{ fill: 'none', stroke: fill }} />
    <rect x="-8" y="-1" width="16" height="13" rx="3" style={{ fill }} />
  </g>
);

/** Everything behind one front door. */
export const cards = [
  <Sheet key="route">
    <T y={30} size={14} weight={600}>
      Proxy host
    </T>
    <R x={12} y={44} w={176} h={46} r={10} fill={DEEP} />
    <Padlock x={32} y={65} s={0.95} fill="#ffffff" />
    <T x={50} y={71.5} size={13} weight={600} fill="#ffffff">
      api.example.com
    </T>
    <Line d="M100 98V136M88 126l12 12 12-12" color={INK} width={5} />
    <R x={12} y={148} w={176} h={62} r={10} fill="#eef1f0" />
    {[0, 1].map((row) => (
      <g key={row}>
        <R x={22} y={160 + row * 20} w={34} h={15} r={3} fill={INK} />
        <circle cx="29" cy={167.5 + row * 20} r="2.4" style={{ fill: ACCENT }} />
        <R x={37} y={166.5 + row * 20} w={13} h={2.5} r={1} fill="#5c6068" />
      </g>
    ))}
    <T x={66} y={176} size={13} weight={600}>
      10.0.0.12
    </T>
    <T x={66} y={191} size={9.5} fill={SOFT}>
      Port 8080
    </T>
    <Command>nginxpm proxy get 2</Command>
  </Sheet>,
  <Sheet key="redirect" fill="#2166c9">
    <R x={8} y={8} w={184} h={256} r={8} fill="#ffffff" />
    <R x={11} y={11} w={178} h={250} r={6} fill="#2166c9" />
    <T x={22} y={42} size={13} weight={600} fill="#ffffff">
      old.example.com
    </T>
    <Line d="M46 196V126Q46 98 74 98H142" color="#ffffff" width={15} />
    <path d="M132 70 170 98 132 126Z" style={{ fill: '#ffffff' }} />
    <T x={72} y={152} size={13} weight={600} fill="#ffffff">
      Now at
    </T>
    <T x={72} y={169} size={13} weight={600} fill="#ffffff">
      example.com
    </T>
    <T x={22} y={249} size={6.6} mono fill="#ffffff">
      nginxpm redirect list
    </T>
  </Sheet>,
  <Sheet key="certificate" fill={PAPER}>
    <R x={10} y={10} w={180} h={252} r={6} fill="#cfe3d2" />
    <R x={14} y={14} w={172} h={244} r={4} fill={PAPER} />
    <path
      d="M20 20H180V252H20Z"
      strokeWidth="2"
      strokeDasharray="1 3"
      style={{ fill: 'none', stroke: DEEP }}
    />
    <T x={100} y={46} size={14} weight={600} middle>
      Certificate
    </T>
    <T x={100} y={64} size={8} fill={SOFT} middle>
      This proves the owner of
    </T>
    <T x={100} y={84} size={13.5} weight={600} fill={DEEP} middle>
      grafana.example.com
    </T>
    <Line d="M44 94H156" color="#cfc7b2" />
    <T x={100} y={110} size={8} fill={SOFT} middle>
      Good until
    </T>
    <T x={100} y={125} size={12} weight={600} middle>
      26 March 2027
    </T>
    <path d="M86 176 76 226 92 216 100 228 108 216 124 226 114 176Z" style={{ fill: DEEP }} />
    {Array.from({ length: 16 }, (_, index) => (
      <circle
        key={index}
        cx={100 + Math.round(Math.cos((index * Math.PI) / 8) * 270) / 10}
        cy={168 + Math.round(Math.sin((index * Math.PI) / 8) * 270) / 10}
        r="6"
        style={{ fill: ACCENT }}
      />
    ))}
    <circle cx="100" cy="168" r="27" style={{ fill: ACCENT }} />
    <circle cx="100" cy="168" r="20" style={{ fill: 'none', stroke: DEEP, strokeWidth: 1.5 }} />
    <Tick x={100} y={168} s={2} color={INK} />
    <T x={100} y={245} size={6.6} mono fill={SOFT} middle>
      nginxpm cert renew 3
    </T>
  </Sheet>,
  <Sheet key="access" fill={NIGHT}>
    <T y={30} size={14} weight={600} fill="#ffffff">
      Who gets in
    </T>
    {[
      ['Office', '203.0.113.0/24', true],
      ['Maya’s laptop', '198.51.100.7', true],
      ['Backups', '192.0.2.40', true],
      ['Everyone else', 'all', false],
    ].map(([name, address, allowed], index) => (
      <g key={String(name)}>
        <R x={10} y={44 + index * 42} w={180} h={37} r={8} fill={allowed ? PANEL : '#54251f'} />
        <circle cx="28" cy={62.5 + index * 42} r="9" style={{ fill: allowed ? '#46c57c' : BAD }} />
        {allowed ? <Tick x={28} y={62.5 + index * 42} s={0.9} color={INK} /> : <Cross x={28} y={62.5 + index * 42} s={0.9} />}
        <T x={46} y={60.5 + index * 42} size={10} weight={600} fill="#ffffff">
          {name}
        </T>
        <T x={46} y={72.5 + index * 42} size={7.4} mono fill={FOG}>
          {address}
        </T>
      </g>
    ))}
    <Command fill={FOG}>nginxpm access list</Command>
  </Sheet>,
  <Sheet key="browser" fill={ACCENT}>
    <R x={12} y={18} w={176} h={32} r={16} fill="#ffffff" />
    <Padlock x={31} y={32} s={0.75} fill={GOOD} />
    <T x={44} y={37.5} size={11} weight={600}>
      files.example.com
    </T>
    <R x={12} y={60} w={176} h={150} r={12} fill={INK} />
    {[
      ['Photos', SUN],
      ['Music', '#ff7a62'],
      ['Films', '#8cc4ff'],
      ['Papers', '#c9a6ff'],
    ].map(([name, color], index) => {
      const [x, y] = [24 + (index % 2) * 80, 74 + Math.floor(index / 2) * 66];
      return (
        <g key={name}>
          <path d={`M${x} ${y + 5}q0-4 4-4h20l6 6h34q4 0 4 4v25q0 4-4 4H${x + 4}q-4 0-4-4z`} style={{ fill: color }} />
          <T x={x} y={y + 53} size={9} weight={600} fill="#ffffff">
            {name}
          </T>
        </g>
      );
    })}
    <Command fill={INK}>nginxpm proxy enable 4</Command>
  </Sheet>,
  <Sheet key="audit">
    <T y={30} size={14} weight={600}>
      Who changed what
    </T>
    <Line d="M26 60V190" width={2} />
    {[
      ['Certificate renewed', 'grafana.example.com', GOOD, 'Today'],
      ['Host turned off', 'staging.example.com', BAD, 'Friday'],
      ['Host added', 'files.example.com', GOOD, 'Thursday'],
      ['Redirect edited', 'old.example.com', '#2166c9', 'Monday'],
    ].map(([action, target, color, day], index) => (
      <g key={action}>
        <circle cx="26" cy={60 + index * 41} r="8" style={{ fill: color }} />
        <T x={44} y={58 + index * 41} size={10.5} weight={600}>
          {action}
        </T>
        <T x={44} y={70 + index * 41} size={8} fill={SOFT}>
          {`${target}, ${day}`}
        </T>
      </g>
    ))}
    <Command>nginxpm audit list</Command>
  </Sheet>,
];
