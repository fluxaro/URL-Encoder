// Types
interface HistoryItem {
    type: 'encode' | 'decode';
    input: string;
    output: string;
    timestamp: Date;
}

// State
let history: HistoryItem[] = [];
const MAX_HISTORY = 10;

// DOM Elements
const encodeInput = document.getElementById('encodeInput') as HTMLTextAreaElement;
const encodeOutput = document.getElementById('encodeOutput') as HTMLTextAreaElement;
const decodeInput = document.getElementById('decodeInput') as HTMLTextAreaElement;
const decodeOutput = document.getElementById('decodeOutput') as HTMLTextAreaElement;

const encodeBtn = document.getElementById('encodeBtn') as HTMLButtonElement;
const decodeBtn = document.getElementById('decodeBtn') as HTMLButtonElement;
const copyEncoded = document.getElementById('copyEncoded') as HTMLButtonElement;
const copyDecoded = document.getElementById('copyDecoded') as HTMLButtonElement;
const downloadEncoded = document.getElementById('downloadEncoded') as HTMLButtonElement;
const downloadDecoded = document.getElementById('downloadDecoded') as HTMLButtonElement;
const copyAll = document.getElementById('copyAll') as HTMLButtonElement;
const clearHistory = document.getElementById('clearHistory') as HTMLButtonElement;
const themeToggle = document.getElementById('themeToggle') as HTMLButtonElement;

const encodeInputCount = document.getElementById('encodeInputCount') as HTMLSpanElement;
const encodeOutputCount = document.getElementById('encodeOutputCount') as HTMLSpanElement;
const decodeInputCount = document.getElementById('decodeInputCount') as HTMLSpanElement;
const decodeOutputCount = document.getElementById('decodeOutputCount') as HTMLSpanElement;

const encodeInputError = document.getElementById('encodeInputError') as HTMLSpanElement;
const decodeInputError = document.getElementById('decodeInputError') as HTMLSpanElement;

const historyList = document.getElementById('historyList') as HTMLDivElement;
const toast = document.getElementById('toast') as HTMLDivElement;
const toastMessage = document.getElementById('toastMessage') as HTMLSpanElement;

// Utility Functions
function cleanInput(text: string): string {
    return text.trim().replace(/\r\n/g, '\n');
}

function updateCharCount(element: HTMLTextAreaElement, countElement: HTMLSpanElement): void {
    const count = element.value.length;
    countElement.textContent = `${count} character${count !== 1 ? 's' : ''}`;
}

function showError(inputElement: HTMLTextAreaElement, errorElement: HTMLSpanElement, message: string): void {
    inputElement.classList.add('border-red-500', 'shake', 'ring-2', 'ring-red-200', 'dark:ring-red-900');
    const errorSpan = errorElement.querySelector('span') || errorElement;
    errorSpan.textContent = message;
    errorElement.classList.remove('hidden');
    
    setTimeout(() => {
        inputElement.classList.remove('shake');
    }, 300);
}

function clearError(inputElement: HTMLTextAreaElement, errorElement: HTMLSpanElement): void {
    inputElement.classList.remove('border-red-500', 'ring-2', 'ring-red-200', 'dark:ring-red-900');
    errorElement.classList.add('hidden');
}

function showToast(message: string): void {
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    toast.classList.add('slide-in');
    
    setTimeout(() => {
        toast.classList.add('hidden');
        toast.classList.remove('slide-in');
    }, 3000);
}

function addToHistory(type: 'encode' | 'decode', input: string, output: string): void {
    const item: HistoryItem = {
        type,
        input: input.substring(0, 50) + (input.length > 50 ? '...' : ''),
        output: output.substring(0, 50) + (output.length > 50 ? '...' : ''),
        timestamp: new Date()
    };
    
    history.unshift(item);
    if (history.length > MAX_HISTORY) {
        history = history.slice(0, MAX_HISTORY);
    }
    
    renderHistory();
}

function renderHistory(): void {
    if (history.length === 0) {
        historyList.innerHTML = `
            <div class="text-center py-12">
                <i data-lucide="inbox" class="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3"></i>
                <p class="text-sm text-gray-500 dark:text-gray-400">No history yet</p>
            </div>
        `;
        (window as any).lucide.createIcons();
        return;
    }
    
    historyList.innerHTML = history.map((item, index) => `
        <div class="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-600 fade-in hover:shadow-md transition-all">
            <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                    <div class="w-6 h-6 rounded-lg ${item.type === 'encode' ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-orange-100 dark:bg-orange-900/30'} flex items-center justify-center">
                        <i data-lucide="${item.type === 'encode' ? 'arrow-up' : 'arrow-down'}" class="w-3 h-3 ${item.type === 'encode' ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400'}"></i>
                    </div>
                    <span class="text-xs font-bold uppercase tracking-wide ${item.type === 'encode' ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400'}">
                        ${item.type}
                    </span>
                </div>
                <span class="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    ${formatTime(item.timestamp)}
                </span>
            </div>
            <div class="text-xs space-y-2">
                <div class="text-gray-700 dark:text-gray-300 truncate bg-white dark:bg-gray-900 p-2 rounded-lg">
                    <span class="font-semibold text-gray-500 dark:text-gray-400">Input:</span> ${escapeHtml(item.input)}
                </div>
                <div class="text-gray-700 dark:text-gray-300 truncate font-mono bg-white dark:bg-gray-900 p-2 rounded-lg">
                    <span class="font-semibold text-gray-500 dark:text-gray-400">Output:</span> ${escapeHtml(item.output)}
                </div>
            </div>
        </div>
    `).join('');
    (window as any).lucide.createIcons();
}

function formatTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return date.toLocaleDateString();
}

function escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function copyToClipboard(text: string, successMessage: string): void {
    navigator.clipboard.writeText(text).then(() => {
        showToast(successMessage);
    }).catch(() => {
        showToast('Failed to copy');
    });
}

function downloadText(text: string, filename: string): void {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`);
}

// Encoding/Decoding Functions
function encodeText(): void {
    const input = cleanInput(encodeInput.value);
    
    clearError(encodeInput, encodeInputError);
    
    if (!input) {
        showError(encodeInput, encodeInputError, 'Input cannot be empty');
        return;
    }
    
    try {
        const lines = input.split('\n');
        const encodedLines = lines.map(line => encodeURIComponent(line));
        const output = encodedLines.join('\n');
        
        encodeOutput.value = output;
        encodeOutput.classList.add('fade-in');
        updateCharCount(encodeOutput, encodeOutputCount);
        
        addToHistory('encode', input, output);
        showToast('✅ Text encoded successfully');
        
        setTimeout(() => {
            encodeOutput.classList.remove('fade-in');
        }, 300);
    } catch (error) {
        showError(encodeInput, encodeInputError, 'Encoding failed');
    }
}

function decodeText(): void {
    const input = cleanInput(decodeInput.value);
    
    clearError(decodeInput, decodeInputError);
    
    if (!input) {
        showError(decodeInput, decodeInputError, 'Input cannot be empty');
        return;
    }
    
    try {
        const lines = input.split('\n');
        const decodedLines = lines.map(line => {
            try {
                return decodeURIComponent(line);
            } catch {
                throw new Error('Invalid URL encoding');
            }
        });
        const output = decodedLines.join('\n');
        
        decodeOutput.value = output;
        decodeOutput.classList.add('fade-in');
        updateCharCount(decodeOutput, decodeOutputCount);
        
        addToHistory('decode', input, output);
        showToast('✅ Text decoded successfully');
        
        setTimeout(() => {
            decodeOutput.classList.remove('fade-in');
        }, 300);
    } catch (error) {
        showError(decodeInput, decodeInputError, 'Invalid URL-encoded text');
    }
}

// Theme Toggle
function initTheme(): void {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    }
}

function toggleTheme(): void {
    document.documentElement.classList.toggle('dark');
    const isDark = document.documentElement.classList.contains('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    showToast(`${isDark ? '🌙' : '☀️'} ${isDark ? 'Dark' : 'Light'} mode enabled`);
}

// Preset Handlers
function handlePreset(preset: string): void {
    switch (preset) {
        case 'space':
            encodeInput.value = 'Hello World! This is a test.';
            break;
        case 'email':
            encodeInput.value = 'user@example.com?subject=Hello&body=Test message';
            break;
        case 'url':
            encodeInput.value = 'https://example.com/search?q=hello world&lang=en';
            break;
    }
    updateCharCount(encodeInput, encodeInputCount);
    encodeText();
}

// Event Listeners
encodeBtn.addEventListener('click', encodeText);
decodeBtn.addEventListener('click', decodeText);

copyEncoded.addEventListener('click', () => {
    if (encodeOutput.value) {
        copyToClipboard(encodeOutput.value, '📋 Encoded text copied!');
    }
});

copyDecoded.addEventListener('click', () => {
    if (decodeOutput.value) {
        copyToClipboard(decodeOutput.value, '📋 Decoded text copied!');
    }
});

downloadEncoded.addEventListener('click', () => {
    if (encodeOutput.value) {
        downloadText(encodeOutput.value, 'encoded.txt');
    }
});

downloadDecoded.addEventListener('click', () => {
    if (decodeOutput.value) {
        downloadText(decodeOutput.value, 'decoded.txt');
    }
});

copyAll.addEventListener('click', () => {
    const allOutputs = [];
    if (encodeOutput.value) allOutputs.push(`ENCODED:\n${encodeOutput.value}`);
    if (decodeOutput.value) allOutputs.push(`DECODED:\n${decodeOutput.value}`);
    
    if (allOutputs.length > 0) {
        copyToClipboard(allOutputs.join('\n\n'), '📋 All outputs copied!');
    } else {
        showToast('No outputs to copy');
    }
});

clearHistory.addEventListener('click', () => {
    history = [];
    renderHistory();
    showToast('🗑️ History cleared');
});

themeToggle.addEventListener('click', toggleTheme);

// Character count updates
encodeInput.addEventListener('input', () => {
    updateCharCount(encodeInput, encodeInputCount);
    clearError(encodeInput, encodeInputError);
});

decodeInput.addEventListener('input', () => {
    updateCharCount(decodeInput, decodeInputCount);
    clearError(decodeInput, decodeInputError);
});

// Keyboard shortcuts
document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'e') {
        e.preventDefault();
        encodeText();
    } else if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        decodeText();
    }
});

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const preset = (e.target as HTMLElement).getAttribute('data-preset');
        if (preset) handlePreset(preset);
    });
});

// Initialize
initTheme();
updateCharCount(encodeInput, encodeInputCount);
updateCharCount(encodeOutput, encodeOutputCount);
updateCharCount(decodeInput, decodeInputCount);
updateCharCount(decodeOutput, decodeOutputCount);

// Initialize Lucide icons after a short delay to ensure DOM is ready
setTimeout(() => {
    if (typeof (window as any).lucide !== 'undefined') {
        (window as any).lucide.createIcons();
    }
}, 100);
