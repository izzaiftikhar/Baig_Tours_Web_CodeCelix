import type { CSSProperties, ReactNode } from 'react';

export default function PageHero({
  image,
  title,
  children,
}: {
  image: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header
      className="lx-hero"
      style={{ '--luxe-image': `url("${image}")` } as CSSProperties}
    >
      <div className="lx-hero-in">
        <h1>{title}</h1>
        {children ? <p>{children}</p> : null}
      </div>
    </header>
  );
}
