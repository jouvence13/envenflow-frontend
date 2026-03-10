const variants = {
  primary:
    'bg-gradient-to-r from-brand-500 to-cyan-500 text-white shadow-premium hover:from-brand-400 hover:to-cyan-400',
  secondary:
    'border border-white/20 bg-white/5 text-white hover:bg-white/10 dark:text-white light:text-slate-800 light:border-slate-300 light:bg-white/80 light:hover:bg-white',
  ghost:
    'text-brand-200 hover:bg-brand-500/10 hover:text-brand-100 light:text-brand-700'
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
