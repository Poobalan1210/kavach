import { useCurrentFrame } from "remotion";

/**
 * Kamala, the fake "officer" and Arjun, from web/components/landing/people.tsx, with the
 * motion/react loops replaced by frame-driven ones so every render is identical.
 * All fictional; the officer wears a plain khaki shirt and cap with no real agency's emblem.
 */

export type Mood = "calm" | "scared" | "relieved";

/** 1 when the eyes are open, near 0 for three frames each blink. */
const blinkScale = (f: number, period: number, offset = 0) => {
  const p = (f + offset) % period;
  return p >= period - 4 && p < period - 1 ? 0.08 : 1;
};
const bob = (f: number, period: number, amp: number) => Math.sin((f / period) * Math.PI * 2) * amp;

export function KamalaFace({ mood }: { mood: Mood }) {
  const f = useCurrentFrame();
  const scared = mood === "scared";
  const lips = {
    calm: { up: "M87 136 Q94 133 100 135 Q106 133 113 136", low: "M88 137 Q100 143 112 137" },
    scared: { up: "M89 138 Q100 133 111 138", low: "M90 139 Q100 146 110 139" },
    relieved: { up: "M85 134 Q100 140 115 134", low: "M87 135 Q100 147 113 135" },
  }[mood];
  const b = blinkScale(f, 120);
  const tear = (f % 54) / 54;
  return (
    <g>
      <ellipse cx="100" cy="46" rx="22" ry="17" fill="url(#k-hair)" />
      <path d="M84 44 Q100 36 116 44 M86 50 Q100 43 114 50" stroke="#a9a59e" strokeWidth="1.4" fill="none" />
      <path d="M56 104 Q50 58 100 52 Q150 58 144 104 L140 122 Q132 84 100 80 Q68 84 60 122 Z" fill="url(#k-hair)" />
      <path d="M86 150 Q86 168 80 178 L120 178 Q114 168 114 150 Z" fill="#b07448" />
      <ellipse cx="60" cy="110" rx="6.5" ry="11" fill="#b57849" />
      <ellipse cx="140" cy="110" rx="6.5" ry="11" fill="#b57849" />
      <circle cx="60" cy="123" r="3.2" fill="#e8c14f" stroke="#b8902a" strokeWidth="0.8" />
      <circle cx="140" cy="123" r="3.2" fill="#e8c14f" stroke="#b8902a" strokeWidth="0.8" />
      <path d="M62 104 Q61 70 100 66 Q139 70 138 104 Q138 138 120 154 Q100 166 80 154 Q62 138 62 104 Z" fill="url(#k-skin)" />
      <path d="M62 102 Q64 70 100 68 Q136 70 138 102 Q128 80 103 78 L100 70 L97 78 Q72 80 62 102 Z" fill="url(#k-hair)" />
      <path d="M100 68 L100 79" stroke="#9e9a93" strokeWidth="1.2" />
      {[72, 80, 120, 128].map((x) => (
        <path key={x} d={`M${x} 84 Q${x < 100 ? x - 4 : x + 4} 92 ${x < 100 ? x - 6 : x + 6} 98`} stroke="#c9c5be" strokeWidth="1" fill="none" />
      ))}
      <circle cx="100" cy="88" r="3" fill="#b3192a" />
      <path d="M86 84 Q100 81 114 84" stroke="#9c6640" strokeOpacity="0.35" strokeWidth="1" fill="none" />
      <path d={scared ? "M74 96 Q82 90 92 93" : "M74 97 Q83 93 92 96"} stroke="#8d877f" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d={scared ? "M108 93 Q118 90 126 96" : "M108 96 Q117 93 126 97"} stroke="#8d877f" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      {[83, 117].map((cx) => (
        <g key={cx}>
          <path d={`M${cx - 9} 106 Q${cx} ${scared ? 99 : 101} ${cx + 9} 106 Q${cx} ${scared ? 111 : 110} ${cx - 9} 106 Z`} fill="#f6efe6" />
          <g transform={`translate(0 106) scale(1 ${b}) translate(0 -106)`}>
            <circle cx={cx} cy="106" r={scared ? 3.6 : 3.2} fill="#4a2e1d" />
            <circle cx={cx} cy="106" r="1.6" fill="#140c07" />
            <circle cx={cx + 1.2} cy="104.8" r="0.8" fill="#fff" />
          </g>
          <path d={`M${cx - 9.5} 106 Q${cx} ${scared ? 98 : 100.5} ${cx + 9.5} 106`} stroke="#5b3a26" strokeWidth="1.6" fill="none" />
          <path d={`M${cx - 7} 112 Q${cx} 115 ${cx + 7} 112`} stroke="#9c6640" strokeOpacity="0.5" strokeWidth="1" fill="none" />
        </g>
      ))}
      <path d="M97 104 Q95 118 92 124 Q96 128 100 127 Q104 128 108 124" stroke="#9c6640" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="92.5" cy="123" r="1.4" fill="#e8c14f" />
      <path d="M84 126 Q80 136 84 144 M116 126 Q120 136 116 144" stroke="#9c6640" strokeOpacity="0.4" strokeWidth="1.3" fill="none" />
      <ellipse cx="76" cy="124" rx="8" ry="5" fill="#d9786a" opacity="0.25" />
      <ellipse cx="124" cy="124" rx="8" ry="5" fill="#d9786a" opacity="0.25" />
      <path d={lips.up} stroke="#7d3a2c" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d={lips.low} stroke="#a2564a" strokeWidth="2" strokeLinecap="round" fill="none" />
      <g fill="#ffffff" fillOpacity="0.08" stroke="#b58a3c" strokeWidth="1.8">
        <rect x="70" y="97" width="26" height="19" rx="7" />
        <rect x="104" y="97" width="26" height="19" rx="7" />
      </g>
      <path d="M96 104 Q100 101 104 104" stroke="#b58a3c" strokeWidth="1.8" fill="none" />
      <path d="M70 103 L62 100 M130 103 L138 100" stroke="#b58a3c" strokeWidth="1.6" />
      <path d="M74 101 l6 -2 M108 101 l6 -2" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
      {scared && (
        <path d="M128 110 q3 7 0 10 q-3 -3 0 -10z" fill="#bfe4ff" transform={`translate(0 ${tear * 16})`} opacity={1 - tear} />
      )}
    </g>
  );
}

function KamalaDefs() {
  return (
    <defs>
      <radialGradient id="k-skin" cx="0.45" cy="0.4" r="0.75">
        <stop offset="0" stopColor="#d9a375" />
        <stop offset="0.7" stopColor="#c28658" />
        <stop offset="1" stopColor="#a86d44" />
      </radialGradient>
      <linearGradient id="k-hair" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ecebe7" />
        <stop offset="1" stopColor="#b9b5ae" />
      </linearGradient>
      <linearGradient id="k-saree" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#9e1f45" />
        <stop offset="1" stopColor="#6e1230" />
      </linearGradient>
      <linearGradient id="k-pallu" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#b82a55" />
        <stop offset="1" stopColor="#8a1b3c" />
      </linearGradient>
    </defs>
  );
}

export function KamalaBust({ mood, size = 300 }: { mood: Mood; size?: number }) {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 200 250" width={size} height={size * 1.25}>
      <KamalaDefs />
      <g transform={`translate(0 ${bob(f, 108, 1.2)})`}>
        <path d="M22 250 Q26 190 100 176 Q174 190 178 250 Z" fill="url(#k-saree)" />
        <path d="M100 178 Q150 182 176 224 L180 250 L136 250 Q130 210 98 188 Z" fill="url(#k-pallu)" />
        <path d="M100 180 Q148 186 172 226" stroke="#e1b64a" strokeWidth="5" fill="none" />
        <path d="M102 186 Q144 194 166 232" stroke="#e1b64a" strokeWidth="1.5" fill="none" strokeDasharray="2 4" />
        <path d="M80 178 Q100 196 120 178" stroke="#5e0f28" strokeWidth="3" fill="none" />
        <path d="M86 184 Q100 194 114 184" stroke="#e1b64a" strokeWidth="1.6" fill="none" />
        <KamalaFace mood={mood} />
      </g>
    </svg>
  );
}

export function ArjunBust({ size = 300 }: { size?: number }) {
  const f = useCurrentFrame();
  const b = blinkScale(f, 102, 40);
  return (
    <svg viewBox="0 0 200 320" width={size} height={size * 1.6}>
      <defs>
        <radialGradient id="a-skin" cx="0.45" cy="0.4" r="0.75">
          <stop offset="0" stopColor="#c58a5e" />
          <stop offset="1" stopColor="#9c643d" />
        </radialGradient>
        <linearGradient id="a-shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fa8d8" />
          <stop offset="1" stopColor="#5a85bd" />
        </linearGradient>
      </defs>
      <g transform={`translate(0 ${bob(f, 96, 1)})`}>
        <path d="M12 320 Q16 200 100 188 Q184 200 188 320 Z" fill="url(#a-shirt)" />
        <path d="M80 190 L100 222 L92 232 L70 200 Z M120 190 L100 222 L108 232 L130 200 Z" fill="#9dc0e8" />
        <path d="M100 222 V320" stroke="#4f78ad" strokeWidth="1.6" />
        {[244, 270, 296].map((y) => <circle key={y} cx="100" cy={y} r="2.2" fill="#e8eef6" />)}
        <path d="M86 150 Q86 176 80 192 L120 192 Q114 176 114 150 Z" fill="#9a623b" />
        <ellipse cx="57" cy="110" rx="7" ry="12" fill="#a46a42" />
        <ellipse cx="143" cy="110" rx="7" ry="12" fill="#a46a42" />
        <path d="M60 104 Q60 64 100 60 Q140 64 140 104 Q140 140 122 158 Q100 170 78 158 Q60 140 60 104 Z" fill="url(#a-skin)" />
        <path d="M66 126 Q74 156 100 164 Q126 156 134 126 Q128 150 100 156 Q72 150 66 126 Z" fill="#2a1d14" opacity="0.22" />
        <path d="M84 138 Q100 134 116 138 Q108 144 100 143 Q92 144 84 138 Z" fill="#2a1d14" opacity="0.3" />
        <path d="M58 100 Q52 52 102 48 Q150 50 144 98 Q140 74 122 70 Q104 78 78 72 Q64 80 58 100 Z" fill="#1c1612" />
        <path d="M78 72 Q100 58 128 66" stroke="#3a2c22" strokeWidth="2" fill="none" />
        <path d="M72 96 Q82 91 92 95 M108 95 Q118 91 128 96" stroke="#1c1612" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        {[82, 118].map((cx) => (
          <g key={cx}>
            <path d={`M${cx - 9} 106 Q${cx} 100 ${cx + 9} 106 Q${cx} 110 ${cx - 9} 106 Z`} fill="#f6efe6" />
            <g transform={`translate(0 105) scale(1 ${b}) translate(0 -105)`}>
              <circle cx={cx} cy="105.5" r="3.3" fill="#3b2416" />
              <circle cx={cx + 1} cy="104.5" r="0.8" fill="#fff" />
            </g>
            <path d={`M${cx - 9.5} 106 Q${cx} 99.5 ${cx + 9.5} 106`} stroke="#2a1a10" strokeWidth="1.6" fill="none" />
          </g>
        ))}
        <path d="M98 106 Q96 120 93 125 Q97 129 101 128 Q105 129 108 125" stroke="#7d4a2a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M89 141 Q100 145 111 141" stroke="#6b3524" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}

/** The fake "officer" on the video call. Generic khaki and cap, a plain badge, a fictional name. */
export function Officer({ size = 600, talking = false }: { size?: number; talking?: boolean }) {
  const f = useCurrentFrame();
  const rot = talking ? Math.sin(f / 11) * 1.3 : 0;
  const mouth = talking ? 1.2 + Math.abs(Math.sin(f * 0.42) * Math.sin(f * 0.13 + 1)) * 3.4 : 2.4;
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1}>
      <defs>
        <radialGradient id="o-skin" cx="0.45" cy="0.4" r="0.75">
          <stop offset="0" stopColor="#b98057" />
          <stop offset="1" stopColor="#8e5a37" />
        </radialGradient>
        <linearGradient id="o-khaki" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8976a" />
          <stop offset="1" stopColor="#7f7049" />
        </linearGradient>
      </defs>
      <path d="M0 220 Q6 150 100 138 Q194 150 200 220 Z" fill="url(#o-khaki)" />
      <path d="M78 140 L100 170 L122 140 L112 138 L100 154 L88 138 Z" fill="#8c7c52" />
      <path d="M100 170 V220" stroke="#6b5e3c" strokeWidth="1.5" />
      <path d="M20 168 L62 154 L64 164 L24 178 Z M180 168 L138 154 L136 164 L176 178 Z" fill="#6b5e3c" />
      <rect x="30" y="184" width="40" height="26" rx="3" fill="none" stroke="#6b5e3c" strokeWidth="1.5" />
      <path d="M30 192 H70" stroke="#6b5e3c" strokeWidth="1.5" />
      <rect x="128" y="182" width="42" height="11" rx="2" fill="#f1ece0" />
      <text x="149" y="190.5" textAnchor="middle" fontSize="7" fontWeight="700" fill="#2b2b2b">R. VERMA</text>
      <path d="M86 112 Q86 132 82 142 L118 142 Q114 132 114 112 Z" fill="#87532f" />
      <g transform={`rotate(${rot} 100 120)`}>
        <ellipse cx="59" cy="96" rx="7" ry="11" fill="#93603f" />
        <ellipse cx="141" cy="96" rx="7" ry="11" fill="#93603f" />
        <path d="M62 92 Q62 56 100 54 Q138 56 138 92 Q138 124 122 138 Q100 148 78 138 Q62 124 62 92 Z" fill="url(#o-skin)" />
        <path d="M70 84 L92 90 M108 90 L130 84" stroke="#1c1612" strokeWidth="4.5" strokeLinecap="round" />
        {[83, 117].map((cx) => (
          <g key={cx}>
            <path d={`M${cx - 8} 97 Q${cx} 93 ${cx + 8} 97 Q${cx} 100 ${cx - 8} 97 Z`} fill="#efe6da" />
            <circle cx={cx} cy="96.8" r="2.8" fill="#1c1612" />
          </g>
        ))}
        <path d="M98 98 Q95 110 92 114 Q97 118 101 117 Q105 118 109 114" stroke="#6f4126" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M78 122 Q88 114 100 119 Q112 114 122 122 Q114 128 100 124 Q86 128 78 122 Z" fill="#1c1612" />
        <ellipse cx="100" cy="131" rx="8" ry={mouth} fill="#3a1610" />
        <path d="M54 60 Q56 20 100 18 Q144 20 146 60 Z" fill="#2c3a55" />
        <path d="M48 60 Q100 52 152 60 L150 70 Q100 62 50 70 Z" fill="#1b2538" />
        <path d="M56 70 Q100 80 144 70 L140 76 Q100 86 60 76 Z" fill="#0f1626" />
        <circle cx="100" cy="40" r="7" fill="#c9a44a" />
        <circle cx="100" cy="40" r="3.5" fill="#2c3a55" />
      </g>
    </svg>
  );
}
