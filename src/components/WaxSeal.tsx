import { SEAL_COLORS, SealColorId } from '../types';

interface WaxSealProps {
  color: SealColorId;
  initial: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function WaxSeal({ color, initial, size = 'md', className = '' }: WaxSealProps) {
  const seal = SEAL_COLORS[color] || SEAL_COLORS.burgundy;
  const letter = (initial || 'D').trim().toUpperCase().slice(0, 1);

  const dims =
    size === 'sm'
      ? 'w-7 h-7 text-sm'
      : size === 'lg'
        ? 'w-16 h-16 text-3xl'
        : 'w-11 h-11 text-xl';

  const innerRing =
    size === 'sm'
      ? 'inset-[3px] border'
      : size === 'lg'
        ? 'inset-[6px] border-2'
        : 'inset-[4px] border';

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 select-none shadow-sm ${dims} ${className}`}
      style={{
        backgroundColor: seal.hex,
        color: seal.textHex,
        boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.16), 0 4px 12px rgba(22,25,37,0.18)',
      }}
      aria-hidden="true"
    >
      <span
        className={`absolute rounded-full pointer-events-none ${innerRing}`}
        style={{ borderColor: seal.ringHex, opacity: 0.9 }}
      />
      <span className="font-serif font-semibold leading-none relative z-10">{letter}</span>
    </span>
  );
}
