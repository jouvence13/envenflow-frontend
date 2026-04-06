import { Ticket } from 'lucide-react';

const sizeMap = {
  sm: {
    mark: 'h-8 w-8 rounded-lg',
    icon: 'h-4 w-4',
    text: 'text-xl'
  },
  md: {
    mark: 'h-9 w-9 rounded-xl',
    icon: 'h-4.5 w-4.5',
    text: 'text-[30px]'
  },
  lg: {
    mark: 'h-11 w-11 rounded-[14px]',
    icon: 'h-5 w-5',
    text: 'text-[36px]'
  }
};

function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}

export default function BrandLogo({
  brand = 'EVENFLOW',
  size = 'md',
  onClick,
  className,
  showWordmark = true
}) {
  const config = sizeMap[size] || sizeMap.md;

  const content = (
    <>
      <span
        className={cx(
          'inline-flex items-center justify-center border border-red-700 bg-red-600 text-white shadow-soft',
          config.mark
        )}
        aria-hidden="true"
      >
        <Ticket className={cx(config.icon, 'brand-logo-icon text-white')} strokeWidth={2.4} />
      </span>
      {showWordmark ? (
        <span
          className={cx(
            'font-display font-extrabold italic uppercase leading-none tracking-[-0.03em]',
            config.text
          )}
          translate="no"
        >
          <span className="text-red-600">EVEN</span>
          <span className="text-black">FLOW</span>
        </span>
      ) : null}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cx('notranslate inline-flex items-center gap-2.5', className)}
        translate="no"
      >
        {content}
      </button>
    );
  }

  return (
    <div className={cx('notranslate inline-flex items-center gap-2.5', className)} translate="no">
      {content}
    </div>
  );
}
