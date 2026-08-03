let message = $state<string | null>(null);
let timeoutId: ReturnType<typeof setTimeout> | undefined;

export const toast = {
  get message(): string | null {
    return message;
  },
  show(nextMessage: string): void {
    message = nextMessage;
    if (timeoutId) globalThis.clearTimeout(timeoutId);
    timeoutId = globalThis.setTimeout(() => {
      message = null;
      timeoutId = undefined;
    }, 3_200);
  },
};
