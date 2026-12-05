import { usePage } from '@inertiajs/react';
import { Toast } from '@base-ui/react/toast';
import { cn } from 'cn';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useEffect } from 'react';

export const toastManager = Toast.createToastManager();

export function useFlashToast() {
    const page = usePage();
    const toast = typeof page.flash?.toast === 'string' ? page.flash.toast : null;

    useEffect(() => {
        if (!toast) return;
        toastManager.add({
            title: 'Success',
            description: toast,
            type: 'success',
        });
    }, [page.flash, toast]);
}

function ToastList() {
    const { toasts } = Toast.useToastManager();

    return (
        <Toast.Portal>
            <Toast.Viewport className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 outline-none">
                {toasts.map((toast) => (
                    <Toast.Root
                        key={toast.id}
                        toast={toast}
                        className={cn(
                            'group pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 text-card-foreground shadow-lg transition-all duration-200',
                            'data-[starting]:translate-y-2 data-[starting]:opacity-0',
                            'data-[ending]:translate-x-4 data-[ending]:opacity-0',
                        )}
                    >
                        {toast.type === 'success' && (
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {toast.type === 'error' && <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />}
                        {toast.type !== 'success' && toast.type !== 'error' && (
                            <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                        )}

                        <Toast.Content className="flex min-w-0 flex-1 flex-col gap-0.5">
                            {toast.title && (
                                <Toast.Title className="text-sm font-semibold leading-tight">{toast.title}</Toast.Title>
                            )}
                            {toast.description && (
                                <Toast.Description className="text-sm text-muted-foreground">
                                    {toast.description}
                                </Toast.Description>
                            )}
                        </Toast.Content>

                        <Toast.Close
                            aria-label="Close"
                            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                            <X className="size-4" />
                        </Toast.Close>
                    </Toast.Root>
                ))}
            </Toast.Viewport>
        </Toast.Portal>
    );
}

export function Toaster() {
    return (
        <Toast.Provider toastManager={toastManager} timeout={4000}>
            <ToastList />
        </Toast.Provider>
    );
}
