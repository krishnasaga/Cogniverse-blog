// Pieces shared by the interactive diagrams in posts. Text and borders follow the page's text colour.

import './diagram.css';

type Position = { x: number; y: number };
type ChoicesProps<T extends string> = {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
};

/** A row of buttons, one of them pressed. */
export function Choices<T extends string>({ label, options, value, onChange }: ChoicesProps<T>) {
  return (
    <div className="chtd-buttons" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ClickHouseIcon({ x, y }: Position) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="40" height="40" rx="6" fill="#1e1e1e" />
      <path
        transform="translate(8 8)"
        fill="#faff69"
        d="M21.333 10H24v4h-2.667ZM16 1.335h2.667v21.33H16Zm-5.333 0h2.666v21.33h-2.666ZM0 22.665V1.335h2.667v21.33zm5.333-21.33H8v21.33H5.333Z"
      />
    </g>
  );
}

export function EbsIcon({ x, y }: Position) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      fill="#7aa116"
      fillRule="evenodd"
      d="M13.419 4H33.88l4.416 5.873H9.005zM7 11.873h33.3a1 1 0 0 0 .894-.554 1 1 0 0 0-.096-1.047l-5.92-7.873A1 1 0 0 0 34.38 2H12.92a1 1 0 0 0-.8.399l-5.918 7.873a1 1 0 0 0-.096 1.047c.168.34.516.554.894.554m1.06 32.112H39.3V15.371H8.06zM40.3 13.371H7.06a1 1 0 0 0-1 1v30.614a1 1 0 0 0 1 1H40.3a1 1 0 0 0 1-1V14.371a1 1 0 0 0-1-1"
    />
  );
}

export function S3Icon({ x, y }: Position) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#7aa116" d="M0 0h64v64H0z" />
      <path
        fill="#fff"
        fillRule="evenodd"
        d="m47.759 33.948.234-1.817c2.173 1.254 2.849 1.99 3.044 2.293-.324.061-1.205.085-3.278-.476M30.499 21c-10.374 0-17.117-2.512-17.5-4.304v-.185c.35-1.119 6.14-4.51 17.5-4.51 11.34 0 17.133 3.38 17.5 4.504v.111C47.725 18.446 40.962 21 30.5 21m15.319 12.362c-4.765-1.565-10.906-4.383-13.224-5.474a2.09 2.09 0 0 0-2.082-1.982A2.097 2.097 0 0 0 28.418 28c0 1.154.94 2.094 2.094 2.094.457 0 .877-.152 1.22-.4 2.4 1.128 8.887 4.104 13.826 5.686l-1.721 13.344C43.583 50.352 38.919 52 30.497 52c-8.425 0-13.092-1.648-13.342-3.249l-3.72-28.937C16.945 21.915 23.749 23 30.5 23c6.75 0 13.554-1.085 17.065-3.185zM50 16.5c0-3.069-8.34-6.5-19.5-6.5S11 13.431 11 16.5v.543l4.174 31.99C15.874 53.516 26.123 54 30.497 54c4.372 0 14.616-.484 15.32-4.993l1.684-13.06c1.277.332 2.31.51 3.115.508.99 0 1.657-.252 2.08-.758.35-.416.489-.94.389-1.476-.228-1.22-1.682-2.509-4.715-4.177l-.1-.055L50 17.044z"
      />
    </g>
  );
}
