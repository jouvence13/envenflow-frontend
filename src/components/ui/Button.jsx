const variants = {
  primary:
    'bg-brand-600 text-white shadow-soft hover:bg-brand-700',
  secondary:
    'border border-red-200 bg-white text-slate-900 hover:border-red-400 hover:text-red-700',
  ghost:
    'text-brand-700 hover:bg-brand-50 hover:text-brand-800'
};

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base'
};

function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-wide transition-all duration-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {LeftIcon ? <LeftIcon className="h-4 w-4" aria-hidden="true" /> : null}
      {children}
      {RightIcon ? <RightIcon className="h-4 w-4" aria-hidden="true" /> : null}
    </button>
  );
}
