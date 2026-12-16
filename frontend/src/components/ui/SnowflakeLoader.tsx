'use client';

import { useReducedMotion } from 'motion/react';

export function SnowflakeLoader({
  label = 'Preparing your events…',
}: {
  label?: string;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <div
      className="festisync-snowflake-loader"
      role="status"
      aria-live="polite"
    >
      <img
        src="/assets/festisync-2d/snowflake-crystal-a.svg"
        alt=""
        className={
          reduceMotion
            ? 'festisync-loader-crystal is-static'
            : 'festisync-loader-crystal'
        }
      />
      <span>{label}</span>
    </div>
  );
}
