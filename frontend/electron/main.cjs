const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;
let backendProcess;

const BACKEND_PORT = 8000;
const FRONTEND_PORT = 5173;

const isDev = !app.isPackaged;

function startBackend() {
    console.log('Starting Python backend...');

    // In dev, we look for the backend in the sibling directory
    // In prod, we expect the executable (TODO: Packaging logic)
    const backendPath = isDev
        ? path.join(__dirname, '../../backend/main.py')
        : path.join(process.resourcesPath, 'backend/main.py');

    const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';

    // Spawn python uvicorn
    // Note: We run uvicorn directly if we can, or via python script
    backendProcess = spawn(pythonCmd, [backendPath], {
        cwd: path.dirname(backendPath),
        stdio: 'inherit' // Pipe output to console
    });

    backendProcess.on('error', (err) => {
        console.error('Failed to start backend:', err);
    });

    backendProcess.on('exit', (code, signal) => {
        console.log(`Backend exited with code ${code} and signal ${signal}`);
    });
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false, // For simple IPC if needed (security warning in prod, but ok for local tool)
        },
        title: "Mermaid Live Desktop",
        backgroundColor: '#0f172a',
        show: false, // Don't show until ready
        icon: path.join(__dirname, '../public/icon.png')
    });

    // Load the app
    if (isDev) {
        // Wait for Vite to be ready (user usually runs concurrently)
        mainWindow.loadURL(`http://localhost:${FRONTEND_PORT}`);
        // Open DevTools
        // mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

app.on('ready', () => {
    startBackend();
    // Give backend a moment? Or strictly wait?
    // Let's just create window, it will fail to fetch models until backend is up, which is fine (handled by UI)
    createWindow();
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', function () {
    if (mainWindow === null) {
        createWindow();
    }
});

app.on('will-quit', () => {
    if (backendProcess) {
        console.log('Killing backend process...');
        backendProcess.kill();
    }
});
