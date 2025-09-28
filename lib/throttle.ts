export const throttle = <T extends (...args: any[]) => void>(
  fn: T,
  delay: number,
  { leading = true, trailing = true } = {}
): T => {
  let lastTime = 0;
  let timer: NodeJS.Timeout | null = null;
  let queued: any[] | null = null;

  const run = (args: any[]) => {
    fn(...args);
    lastTime = Date.now();
  };

  return ((...args: any[]) => {
    const now = Date.now();
    const shouldRun = lastTime === 0 || now - lastTime >= delay;
    if (shouldRun) {
      if (leading) run(args);
    } else if (trailing) {
      queued = args;
      if (!timer) {
        timer = setTimeout(() => {
          timer = null;
          if (queued) {
            run(queued);
            queued = null;
          }
        }, delay - (now - lastTime));
      }
    }
  }) as T;
};
