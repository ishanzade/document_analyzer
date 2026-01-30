const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const uploadBtn = document.getElementById('upload-btn');
const fileNameDisplay = document.getElementById('file-name');
const chatWindow = document.getElementById('chat-window');
const userInput = document.getElementById('user-input');
const docStatus = document.getElementById('doc-status');
const statusDot = document.querySelector('.dot');
const statusText = document.getElementById('status-indicator');

// Markdown Configuration
marked.setOptions({
    breaks: true,
    highlight: function (code) {
        return code; // Syntax highlighting could be added here
    }
});

// Drag & Drop
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
        handleFileSelect(e.dataTransfer.files[0]);
    }
});

dropZone.addEventListener('click', () => fileInput.click()); // Click to browse

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
        handleFileSelect(e.target.files[0]);
    }
});

function handleFileSelect(file) {
    fileNameDisplay.textContent = file.name;
    fileNameDisplay.style.color = 'var(--text-main)';
    uploadBtn.disabled = false;
    dropZone.selectedFile = file;

    // Stop click propagation if clicking the button inside the zone
    uploadBtn.onclick = (e) => {
        e.stopPropagation();
        uploadFile();
    };
}

function updateStatus(state, message) {
    if (state === 'busy') {
        docStatus.textContent = 'Processing...';
        docStatus.className = 'status-pill';
    } else if (state === 'ready') {
        docStatus.textContent = 'Document Ready';
        docStatus.className = 'status-pill active';
    }
}

async function uploadFile() {
    const file = dropZone.selectedFile;
    if (!file) return;

    uploadBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';
    uploadBtn.disabled = true;
    updateStatus('busy');

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch('/upload', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Upload failed');

        const data = await response.json();
        addMessage('bot', `**File Successfully Processed.**\n\n${data.details}`);

        uploadBtn.innerHTML = '<i class="fa-solid fa-check"></i> Processed';
        updateStatus('ready');

    } catch (error) {
        addMessage('bot', `**Error:** ${error.message}`);
        uploadBtn.innerHTML = '<i class="fa-solid fa-play"></i> Retry';
        uploadBtn.disabled = false;
        uploadBtn.disabled = false;
        // statusDot.className = 'dot error'; // Element removed
    }
}

async function sendMessage() {
    const question = userInput.value.trim();
    if (!question) return;

    // UI Updates
    addMessage('user', question);
    userInput.value = '';

    // Loading State
    const loadingId = addMessage('bot', '<i class="fa-solid fa-circle-notch fa-spin"></i> Analyzing document...');
    updateStatus('busy');

    try {
        const response = await fetch('/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: question })
        });

        const data = await response.json();

        // Remove loader
        document.getElementById(loadingId).remove();

        if (response.ok) {
            addMessage('bot', data.answer);
        } else {
            addMessage('bot', `**Error:** ${data.detail || 'Service unavailable'}`);
        }

    } catch (error) {
        document.getElementById(loadingId).remove();
        addMessage('bot', `**Network Error:** ${error.message}`);
    } finally {
        updateStatus('ready');
    }
}

function addMessage(sender, text) {
    const id = 'msg-' + Date.now();
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    div.id = id;

    const icon = sender === 'bot' ? 'fa-robot' : 'fa-user';
    const content = sender === 'bot' ? marked.parse(text) : text; // Parse Markdown for bot

    div.innerHTML = `
        <div class="avatar"><i class="fa-solid ${icon}"></i></div>
        <div class="bubble">${content}</div>
    `;

    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return id;
}

function handleKeyPress(e) {
    if (e.key === 'Enter') sendMessage();
}

async function resetApp() {
    if (!confirm("Are you sure you want to clear the session?")) return;
    try {
        await fetch('/reset', { method: 'POST' });
        location.reload();
    } catch (e) {
        console.error(e);
    }
}
