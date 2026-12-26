import { Badge, Box, Canvas, Draw, Move, type SceneProps, Text, Traveller, View } from '@/components/scene-kit';

const certificates = [
  { name: 'example.com', until: '20 Feb', left: 0.71 },
  { name: 'api', until: '20 Feb', left: 0.71 },
  { name: 'grafana', until: '4 Jan', left: 0.19 },
  { name: 'files', until: '11 Mar', left: 0.92 },
];
const hosts = ['example.com', 'api.example.com', 'files.example.com', 'staging.example.com'];
const turn = 2 * Math.PI * 34;

/** Certificates count down and refill, a request finds its service, a switch gets a name. */
export function Scene({ session, step }: SceneProps) {
  const listed = session === 0 && step >= 1;
  const renewed = session === 0 && step >= 2;
  return (
    <Canvas>
      <View on={session === 0}>
        {certificates.map(({ name, until, left }, index) => {
          const low = index === 2;
          const part = !listed ? 0 : low && renewed ? 1 : left;
          return (
            <g key={name} transform={`translate(${14 + (index % 2) * 232} ${14 + Math.floor(index / 2) * 172})`}>
              <Box w={220} h={160} r={14} stroke={low && listed ? (renewed ? 'good' : 'bad') : undefined} />
              <g transform="translate(58 80)">
                <circle r="34" fill="none" stroke="var(--line)" strokeWidth="9" />
                <circle
                  r="34"
                  fill="none"
                  strokeWidth="9"
                  strokeLinecap="round"
                  transform="rotate(-90)"
                  className="scene-ring"
                  style={{
                    stroke: low ? (renewed ? 'var(--good)' : 'var(--bad)') : 'var(--site-accent)',
                    strokeDasharray: `${turn * part} ${turn}`,
                    opacity: listed ? 1 : 0,
                  }}
                />
                <Move scale={low && renewed ? 1 : 0} show={low && renewed} delay={600}>
                  <Badge kind="good" r={17} />
                </Move>
              </g>
              <Text x={112} y={76} size={15} bold>
                {name}
              </Text>
              <Move show={listed} delay={index * 100}>
                <Text x={112} y={98} color="soft">
                  {low && renewed ? 'Renewed' : `until ${until}`}
                </Text>
              </Move>
            </g>
          );
        })}
      </View>

      <View on={session === 1}>
        {[0, 1, 2].map((index) => (
          <Traveller key={index} path="M80 180H400" on={session === 1 && step >= 1} delay={index * 700} time={2100} r={7} />
        ))}
        <Draw d="M80 180H400" on={session === 1} color="line" width={3} />
        <g transform="translate(12 130)">
          <Box w={156} h={100} r={14} />
          <Text x={78} y={46} size={15} anchor="middle" bold>
            api
          </Text>
          <Text x={78} y={68} anchor="middle" color="soft">
            .example.com
          </Text>
        </g>
        <circle cx="240" cy="180" r="30" fill="var(--site-accent)" />
        <path d="M230 172 240 180 230 188M246 188H254" fill="none" stroke="#17191c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <Move x={session === 1 && step >= 1 ? 312 : 332} y={130} show={session === 1 && step >= 1}>
          <Box w={156} h={100} r={14} stroke="accent" />
          <Text x={78} y={46} size={15} anchor="middle" bold>
            10.0.0.12
          </Text>
          <Text x={78} y={68} anchor="middle" color="soft">
            port 8080
          </Text>
        </Move>
      </View>

      <View on={session === 2}>
        {hosts.map((host, index) => {
          const off = index === 3 && session === 2 && step >= 1;
          return (
            <g key={host} transform={`translate(30 ${14 + index * 68})`}>
              <Box w={420} h={56} r={12} stroke={off ? 'bad' : undefined} />
              <Text x={20} y={34} size={15} bold={off}>
                {host}
              </Text>
              <rect x="352" y="15" width="48" height="26" rx="13" className="scene-fill" style={{ fill: off ? 'var(--line)' : 'var(--site-accent)' }} />
              <Move x={off ? 365 : 387} y={28}>
                <circle r="9" fill="var(--page)" />
              </Move>
            </g>
          );
        })}
        <Move y={session === 2 && step >= 2 ? 0 : 20} show={session === 2 && step >= 2}>
          <Text x={50} y={320} size={15}>
            Switched off by user 1, 18 December at 09:41 UTC
          </Text>
        </Move>
      </View>
    </Canvas>
  );
}
