/** Redrawn from a screenshot. Replace the paths with the original logo file before launch. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-4 -4 168 172" aria-hidden="true" className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M80 16C78 2 50-3 42 17C38 30 50 43 58 40C67 36 60 18 46 17C28 18 17 30 19 47C19 62 34 71 40 62C42 52 30 44 19 47C2 52-3 78 12 84C30 90 42 66 60 69C76 74 74 90 68 99C60 112 48 117 34 117C14 118 1 104 4 82" />
        <path d="M80 16V64C80 80 71 88 70 102C69 116 74 122 62 129C48 131 35 120 37 106C41 88 64 86 70 102M62 129C75 134 75 146 75 158C76 164 84 164 85 158C84 140 81 122 88 110C98 98 126 95 133 110C135 126 122 132 108 132C96 132 88 135 86 146" />
        <path d="M80 16C82 2 110-3 118 17C122 30 108 43 102 40C92 36 98 18 114 17C134 18 143 32 140 48C140 62 118 62 117 76C118 88 142 87 154 82M140 46C158 52 162 74 154 84C162 104 148 118 132 116C112 114 86 100 83 78C81 66 90 55 100 57C105 66 97 77 85 73" />
      </g>
    </svg>
  );
}
