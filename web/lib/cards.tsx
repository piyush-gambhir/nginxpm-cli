import {
  ACCENT,
  type CardData,
  CORAL,
  DEEP,
  FOG,
  HIGHLIGHT,
  INK,
  Line,
  R,
  SOFT,
  T,
  Tick,
} from '@/components/card-kit';

const SIGN = '#1d5fc4';

const streams = [
  ['2222', '10.0.0.31:22', 'TCP'],
  ['5432', '10.0.0.20:5432', 'TCP'],
  ['51820', '10.0.0.50:51820', 'UDP'],
];

/** One server, five jobs. Each card shows only what its command prints, with the facts of demo.json. */
export const cards: CardData[] = [
  {
    command: 'nginxpm proxy get 2',
    fill: ACCENT,
    face: (
      <>
        <T y={36} size={20} weight={650}>
          Behind the domain
        </T>
        <R x={12} y={52} w={176} h={50} r={25} fill="#ffffff" />
        <path d="M29 76v-5a6 6 0 0 1 12 0v5" strokeWidth="3" style={{ fill: 'none', stroke: INK }} />
        <R x={26} y={75} w={18} h={14} r={3.5} fill={INK} />
        <T x={54} y={82.5} size={16} weight={600}>
          api.example.com
        </T>
        <Line d="M100 110V132M90 123l10 10 10-10" width={5} />
        <R x={12} y={142} w={176} h={64} r={10} fill={INK} />
        {[0, 1].map((row) => (
          <g key={row}>
            <R x={24} y={155 + row * 21} w={34} h={17} r={4} fill="#ffffff" />
            <circle cx="32" cy={163.5 + row * 21} r="3" style={{ fill: ACCENT }} />
            <Line d={`M40 ${163.5 + row * 21}h12`} width={2.5} />
          </g>
        ))}
        <T x={70} y={172} size={19} weight={650} fill="#ffffff">
          10.0.0.12
        </T>
        <T x={70} y={189} size={12} fill={FOG}>
          Port 8080
        </T>
      </>
    ),
  },
  {
    command: 'nginxpm cert renew 3',
    fill: '#ffffff',
    face: (
      <>
        <T y={32} size={12} weight={600} fill={SOFT}>
          Certificate 3
        </T>
        <T y={62} size={29} weight={650}>
          Renewed
        </T>
        <path d="M78 140 62 208 86 197 100 213 114 197 138 208 122 140Z" style={{ fill: DEEP }} />
        {Array.from({ length: 18 }, (_, index) => (
          <circle
            key={index}
            cx={100 + Math.round(Math.cos((index * Math.PI) / 9) * 430) / 10}
            cy={126 + Math.round(Math.sin((index * Math.PI) / 9) * 430) / 10}
            r="8.5"
            style={{ fill: HIGHLIGHT }}
          />
        ))}
        <circle cx="100" cy="126" r="43" style={{ fill: HIGHLIGHT }} />
        <circle cx="100" cy="126" r="33" style={{ fill: INK }} />
        <Tick x={100} y={126} s={3.5} color={HIGHLIGHT} />
      </>
    ),
  },
  {
    command: 'nginxpm redirect list',
    fill: SIGN,
    dark: true,
    face: (
      <>
        <R x={9} y={9} w={182} h={196} r={14} fill="#ffffff" />
        <R x={13} y={13} w={174} h={188} r={11} fill={SIGN} />
        <T x={26} y={42} size={16} weight={600} fill="#ffffff">
          old.example.com
        </T>
        <Line d="M42 184V112Q42 82 72 82H132" width={19} color="#ffffff" />
        <path d="M126 52 172 82 126 112Z" style={{ fill: '#ffffff' }} />
        <T x={66} y={146} size={34} weight={650} fill={HIGHLIGHT}>
          301
        </T>
        <T x={66} y={166} size={13} fill="#ffffff">
          Goes to
        </T>
        <T x={66} y={184} size={16} weight={600} fill="#ffffff">
          example.com
        </T>
      </>
    ),
  },
  {
    command: 'nginxpm proxy disable 5',
    fill: CORAL,
    face: (
      <>
        <T y={36} size={20} weight={650}>
          Staging, off
        </T>
        <R x={14} y={62} w={172} h={86} r={43} fill={INK} />
        <circle cx="57" cy="105" r="33" style={{ fill: CORAL }} />
        <Line d="M50 98l14 14M64 98l-14 14" width={5} />
        <T x={160} y={114} size={26} weight={650} fill="#ffffff" end>
          Off
        </T>
        <T y={182} size={16} weight={600}>
          Proxy host 5
        </T>
        <T y={200} size={13}>
          Disabled
        </T>
      </>
    ),
  },
  {
    command: 'nginxpm stream list',
    fill: HIGHLIGHT,
    face: (
      <>
        <T y={36} size={20} weight={650}>
          Open ports
        </T>
        {streams.map(([port, to, protocol], index) => (
          <g key={port}>
            <R x={12} y={50 + index * 53} w={176} h={48} r={10} fill={INK} />
            <path
              d={`M22 ${60 + index * 53}h30v20h-7v7h-16v-7h-7z`}
              style={{ fill: HIGHLIGHT }}
            />
            {[0, 1, 2, 3].map((pin) => (
              <Line
                key={pin}
                d={`M${28 + pin * 6} ${61 + index * 53}v6`}
                width={2.4}
              />
            ))}
            <T x={64} y={73 + index * 53} size={18} weight={650} fill="#ffffff">
              {port}
            </T>
            <T x={178} y={72 + index * 53} size={11} weight={600} fill={HIGHLIGHT} end>
              {protocol}
            </T>
            <T x={64} y={88 + index * 53} size={11} fill={FOG}>
              {`to ${to}`}
            </T>
          </g>
        ))}
      </>
    ),
  },
];
