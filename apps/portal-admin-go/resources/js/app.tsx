import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';

if (typeof document !== 'undefined') {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
    } else if (savedTheme === 'light') {
        document.documentElement.classList.remove('dark');
    }
}

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
});
