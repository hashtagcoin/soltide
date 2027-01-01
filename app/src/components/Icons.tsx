import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

export function SunIcon({ size = 22, color = '#F5B841' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="4.5" fill={color} />
      <Path
        d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.28 5.28L7.05 7.05M16.95 16.95L18.72 18.72M18.72 5.28L16.95 7.05M7.05 16.95L5.28 18.72"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function SunriseIcon({ size = 24, color = '#FF8A4C' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 17H20" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <Path d="M7.5 17A4.5 4.5 0 0 1 16.5 17" fill={color} opacity="0.9" />
      <Path
        d="M12 6.5V9M6.2 10.2L7.8 11.8M17.8 10.2L16.2 11.8M3.5 14H5.5M18.5 14H20.5"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function MoonCrescentIcon({ size = 24, color = '#7C88FF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Defs>
        <LinearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F5D782" />
          <Stop offset="0.55" stopColor={color} />
          <Stop offset="1" stopColor="#3B45A8" />
        </LinearGradient>
      </Defs>
      <Path
        d="M19.5 14.8A8 8 0 0 1 9.2 4.5a8 8 0 1 0 10.3 10.3Z"
        fill="url(#moonGrad)"
      />
    </Svg>
  );
}

export function EnergyWaveIcon({ size = 22, color = '#9BA3B8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 12H6.5L9 5.5L13 18.5L15.8 10.5L17.6 12H21"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function RitualOrbIcon({ size = 22, color = '#9BA3B8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="5.5" stroke={color} strokeWidth="1.8" />
      <Circle cx="12" cy="12" r="9.2" stroke={color} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
      <Circle cx="17.8" cy="6.2" r="1.7" fill={color} />
    </Svg>
  );
}

export function InsightsBarsIcon({ size = 22, color = '#9BA3B8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="4" y="12" width="3.6" height="8" rx="1.8" fill={color} />
      <Rect x="10.2" y="7.5" width="3.6" height="12.5" rx="1.8" fill={color} />
      <Rect x="16.4" y="4" width="3.6" height="16" rx="1.8" fill={color} />
    </Svg>
  );
}

export function ProfileIcon({ size = 20, color = '#D7DCE8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8.5" r="3.6" fill={color} opacity="0.88" />
      <Path
        d="M5.2 19.2C6.4 15.8 9 14.3 12 14.3C15 14.3 17.6 15.8 18.8 19.2"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.88"
      />
    </Svg>
  );
}

export function CheckIcon({ size = 14, color = '#07090F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5.5 12.5L10 17L18.5 7.5"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SoundWaveMiniIcon({ size = 16, color = '#D7DCE8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 10V14M8 7V17M12 4V20M16 7V17M20 10V14"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ResetIcon({ size = 20, color = '#D7DCE8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.5 12A7.5 7.5 0 1 0 7 6.3L4.5 8.5M4.5 4.5V8.5H8.5"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function VolumeIcon({ size = 20, color = '#D7DCE8', muted = false }: IconProps & { muted?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4.5 9.5H8L12.5 5.5V18.5L8 14.5H4.5V9.5Z" fill={color} />
      {muted ? (
        <Path d="M16 9.5L20.5 14M20.5 9.5L16 14" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
      ) : (
        <>
          <Path d="M16 9.2C17.2 10.4 17.2 13.6 16 14.8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <Path d="M18.6 6.8C21 9.2 21 14.8 18.6 17.2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
}

export function PlayIcon({ size = 24, color = '#F7F8FC' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M8 5.5L19 12L8 18.5V5.5Z" fill={color} />
    </Svg>
  );
}

export function PauseIcon({ size = 24, color = '#F7F8FC' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="6.5" y="5" width="4" height="14" rx="1.6" fill={color} />
      <Rect x="13.5" y="5" width="4" height="14" rx="1.6" fill={color} />
    </Svg>
  );
}

export function CloseIcon({ size = 18, color = '#D7DCE8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
    </Svg>
  );
}

export function LockOpenIcon({ size = 18, color = '#F5B841' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="5" y="11" width="14" height="9.5" rx="2.6" stroke={color} strokeWidth="2" />
      <Path d="M8.5 11V7.8A3.5 3.5 0 0 1 15 6" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export function BellIcon({ size = 18, color = '#FF8A4C' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 16.5H17.5L16.2 14.3V10.5A4.2 4.2 0 0 0 7.8 10.5V14.3L6.5 16.5Z"
        stroke={color}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <Path d="M10.2 19A2 2 0 0 0 13.8 19" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
    </Svg>
  );
}

export function StarIcon({ size = 16, color = '#F5B841' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3L14.7 8.5L20.8 9.4L16.4 13.7L17.4 19.8L12 16.9L6.6 19.8L7.6 13.7L3.2 9.4L9.3 8.5L12 3Z"
        fill={color}
      />
    </Svg>
  );
}

export function TrendUpIcon({ size = 14, color = '#38D9A9' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 16L9.5 10.5L13.5 14.5L20 8M20 8H15M20 8V13"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function DrinkGlyph({
  type,
  size = 24,
}: {
  type: 'espresso' | 'pourover' | 'matcha' | 'coldbrew' | 'tea';
  size?: number;
}) {
  if (type === 'matcha') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <Path d="M6 12C6 18 9.2 21 14 21C18.8 21 22 18 22 12H6Z" fill="#2A3342" stroke="#8FA1B3" strokeWidth="1.3" />
        <Path d="M7.5 12C9 10.5 19 10.5 20.5 12C18.8 13.8 9.2 13.8 7.5 12Z" fill="#6BCB77" />
        <Path d="M9 22.5H19" stroke="#707B93" strokeWidth="1.6" strokeLinecap="round" />
      </Svg>
    );
  }
  if (type === 'pourover') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <Path d="M9 7H19L15.8 13.2H12.2L9 7Z" fill="#D5DCEB" opacity="0.88" />
        <Path d="M11 13.2H17L19.2 21.5C19.4 22.3 18.8 23 18 23H10C9.2 23 8.6 22.3 8.8 21.5L11 13.2Z" fill="#5D3721" stroke="#A6B0C8" strokeWidth="1.2" />
        <Path d="M10.4 17.5H17.6" stroke="#C67D3B" strokeWidth="2.2" />
      </Svg>
    );
  }
  if (type === 'coldbrew') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <Path d="M9 8H19L17.6 22.5H10.4L9 8Z" fill="#4A2A1A" stroke="#9AA5BC" strokeWidth="1.3" />
        <Rect x="10.8" y="10.2" width="3" height="2.6" rx="0.6" fill="#D8E4F8" opacity="0.7" />
        <Rect x="14.5" y="11" width="2.8" height="2.5" rx="0.6" fill="#D8E4F8" opacity="0.55" />
        <Path d="M15.5 4.5L13.5 14" stroke="#E0B679" strokeWidth="1.5" strokeLinecap="round" />
      </Svg>
    );
  }
  // Espresso / default
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path d="M7 11H19V16.5C19 19.2 16.8 21 13 21C9.2 21 7 19.2 7 16.5V11Z" fill="#E8ECF4" />
      <Path d="M19 12.5H21C22.2 12.5 23 13.4 23 14.5C23 15.6 22.2 16.5 21 16.5H19" stroke="#C9D0DF" strokeWidth="1.7" />
      <Path d="M8.5 11.4C10 10.3 16 10.3 17.5 11.4C16 12.6 10 12.6 8.5 11.4Z" fill="#5B3318" />
      <Path d="M7.5 22.5H18.5" stroke="#8C96AD" strokeWidth="1.7" strokeLinecap="round" />
    </Svg>
  );
}
