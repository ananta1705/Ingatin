export function HeroSceneArtwork() {
  return (
    <svg
      viewBox="0 0 360 150"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="xMidYMax slice"
    >
      {/* Awan lembut di langit biru */}
      <g opacity="0.22">
        <path
          d="M210 42C210 35.3726 215.373 30 222 30C224.8 30 227.37 30.96 229.41 32.56C231.95 27.49 237.2 24 243.25 24C251.81 24 258.75 30.94 258.75 39.5C258.75 40.38 258.68 41.24 258.54 42.08C262.78 43.3 265.88 47.21 265.88 51.85C265.88 57.46 261.33 62 255.72 62H219C214.03 62 210 57.97 210 53V42Z"
          fill="#FFFFFF"
        />
        <path
          d="M36 96C36 91.58 39.58 88 44 88C46.07 88 47.96 88.79 49.38 90.08C51.23 86.48 54.98 84 59.31 84C65.49 84 70.5 89.01 70.5 95.19C70.5 95.8 70.45 96.4 70.36 96.99C73.32 97.92 75.5 100.68 75.5 103.95C75.5 107.84 72.34 111 68.45 111H43C39.13 111 36 107.87 36 104V96Z"
          fill="#FFFFFF"
        />
      </g>

      {/* Matahari hangat dengan sinar putus-putus */}
      <g transform="translate(238, 18)">
        <circle cx="20" cy="20" r="18" fill="#F5A524" opacity="0.24" />
        <circle cx="20" cy="20" r="12.5" fill="#FDE047" />
        <circle cx="20" cy="20" r="9.5" fill="#F5A524" />
        <path
          d="M20 2V5M20 35V38M2 20H5M35 20H38M7.3 7.3L9.5 9.5M30.5 30.5L32.7 32.7M32.7 7.3L30.5 9.5M9.5 30.5L7.3 32.7"
          stroke="#FDE047"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      {/* Maskot asli Ingatin: Tino si Burung Hantu Jam Pengingat */}
      <g transform="translate(274, 34)">
        {/* Lonceng telinga */}
        <circle cx="14" cy="14" r="6.5" fill="#F5A524" stroke="#3B2F25" strokeWidth="2" />
        <circle cx="48" cy="14" r="6.5" fill="#F5A524" stroke="#3B2F25" strokeWidth="2" />
        {/* Badan */}
        <rect
          x="8"
          y="13"
          width="46"
          height="46"
          rx="21"
          fill="#FFF9EC"
          stroke="#3B2F25"
          strokeWidth="2.2"
        />
        {/* Sayap */}
        <path
          d="M8 34C2 37 2 48 9 51"
          fill="#FFE3C2"
          stroke="#3B2F25"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M54 34C60 37 60 48 53 51"
          fill="#FFE3C2"
          stroke="#3B2F25"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Syal oranye */}
        <path
          d="M15 41C24 46 38 46 47 41"
          stroke="#F5A524"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Mata ramah */}
        <circle cx="23" cy="29" r="5.5" fill="#FFFFFF" stroke="#3B2F25" strokeWidth="1.8" />
        <circle cx="39" cy="29" r="5.5" fill="#FFFFFF" stroke="#3B2F25" strokeWidth="1.8" />
        <circle cx="24" cy="29" r="2.4" fill="#3B2F25" />
        <circle cx="40" cy="29" r="2.4" fill="#3B2F25" />
        <circle cx="25" cy="28" r="0.9" fill="#FFFFFF" />
        <circle cx="41" cy="28" r="0.9" fill="#FFFFFF" />
        {/* Paruh */}
        <path d="M29 33L33 33L31 37Z" fill="#F5A524" stroke="#3B2F25" strokeWidth="1.2" />
        {/* Lencana jam kecil di perut */}
        <circle cx="31" cy="51" r="6" fill="#CFEBF6" stroke="#1F6FD1" strokeWidth="1.6" />
        <path d="M31 48V51L33 52.5" stroke="#1F6FD1" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Bukit hijau di bagian dasar kartu */}
      <path
        d="M0 124C58 106 122 114 176 126C236 139 298 112 360 120V150H0V124Z"
        fill="#3FA34D"
        opacity="0.88"
      />
      <path
        d="M0 132C78 122 142 138 214 130C274 123 324 132 360 138V150H0V132Z"
        fill="#2E863B"
      />
      {/* Pohon kecil di bukit */}
      <circle cx="328" cy="122" r="8" fill="#52B75E" />
      <circle cx="318" cy="126" r="6" fill="#63C76F" />
    </svg>
  );
}

export function MiniMascotBadge() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="h-11 w-11 shrink-0"
    >
      <circle cx="24" cy="24" r="22" fill="#FFF9EC" stroke="#E8D9B5" strokeWidth="2" />
      <circle cx="13" cy="12" r="4" fill="#F5A524" stroke="#3B2F25" strokeWidth="1.5" />
      <circle cx="35" cy="12" r="4" fill="#F5A524" stroke="#3B2F25" strokeWidth="1.5" />
      <rect
        x="11"
        y="12"
        width="26"
        height="26"
        rx="12"
        fill="#FFE3C2"
        stroke="#3B2F25"
        strokeWidth="1.8"
      />
      <circle cx="19" cy="22" r="3.2" fill="#FFFFFF" stroke="#3B2F25" strokeWidth="1.4" />
      <circle cx="29" cy="22" r="3.2" fill="#FFFFFF" stroke="#3B2F25" strokeWidth="1.4" />
      <circle cx="19.5" cy="22" r="1.4" fill="#3B2F25" />
      <circle cx="29.5" cy="22" r="1.4" fill="#3B2F25" />
      <path d="M22.5 25.5H25.5L24 28Z" fill="#F5A524" />
      <path d="M18 32C21 34 27 34 30 32" stroke="#1F6FD1" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyStateArtwork() {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      aria-hidden="true"
      className="h-24 w-28"
    >
      <ellipse cx="60" cy="84" rx="44" ry="8" fill="#F1E4C3" />
      <rect
        x="28"
        y="18"
        width="64"
        height="58"
        rx="16"
        fill="#FFF9EC"
        stroke="#3B2F25"
        strokeWidth="2.2"
      />
      <rect x="42" y="12" width="36" height="12" rx="6" fill="#F5A524" stroke="#3B2F25" strokeWidth="2" />
      <path d="M44 45L55 56L77 35" stroke="#3FA34D" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="96" cy="24" r="7" fill="#CFEBF6" />
      <circle cx="20" cy="40" r="5" fill="#FFE3C2" />
    </svg>
  );
}
