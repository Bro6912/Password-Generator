const passwordDisplay = document.getElementById('password-display');
const copyBtn = document.getElementById('copy-btn');
const copyText = document.getElementById('copy-text');
const lengthSlider = document.getElementById('length-slider');
const lengthVal = document.getElementById('length-val');

const uppercaseEl = document.getElementById('uppercase');
const lowercaseEl = document.getElementById('lowercase');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');

const generateBtn = document.getElementById('generate-btn');
const errorMessage = document.getElementById('error-message');
const strengthText = document.getElementById('strength-text');
const strengthBar = document.getElementById('strength-bar');

const characterPools = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

function generatePassword() {
    const length = +lengthSlider.value;
    const selectedPools = [];

    if (uppercaseEl.checked) selectedPools.push(characterPools.uppercase);
    if (lowercaseEl.checked) selectedPools.push(characterPools.lowercase);
    if (numbersEl.checked) selectedPools.push(characterPools.numbers);
    if (symbolsEl.checked) selectedPools.push(characterPools.symbols);

    if (selectedPools.length === 0) {
        errorMessage.classList.remove('error-hidden');
        passwordDisplay.value = '';
        updateStrengthMeter(0);
        return;
    }

    errorMessage.classList.add('error-hidden');

    const availableCharacters = selectedPools.join('');
    const characters = selectedPools.map(pool => randomCharacter(pool));
    while (characters.length < length) {
        characters.push(randomCharacter(availableCharacters));
    }

    for (let i = characters.length - 1; i > 0; i--) {
        const j = secureRandomIndex(i + 1);
        [characters[i], characters[j]] = [characters[j], characters[i]];
    }

    const generatedPassword = characters.join('');

    passwordDisplay.value = generatedPassword;
    calculateStrength(generatedPassword);
}

function secureRandomIndex(max) {
    const values = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    do {
        crypto.getRandomValues(values);
    } while (values[0] >= limit);
    return values[0] % max;
}

function randomCharacter(pool) {
    return pool[secureRandomIndex(pool.length)];
}

function calculateStrength(password) {
    let score = 0;
    if (!password) return updateStrengthMeter(score);

    if (password.length >= 8) score++;
    if (password.length >= 14) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    updateStrengthMeter(score);
}

function updateStrengthMeter(score) {
    if (score === 0) {
        strengthText.innerText = 'None';
        strengthBar.style.width = '0%';
        strengthBar.style.backgroundColor = 'transparent';
    } else if (score <= 2) {
        strengthText.innerText = 'Weak';
        strengthBar.style.width = '33%';
        strengthBar.style.backgroundColor = '#c64b43';
    } else if (score <= 4) {
        strengthText.innerText = 'Medium';
        strengthBar.style.width = '66%';
        strengthBar.style.backgroundColor = '#d49b38';
    } else {
        strengthText.innerText = 'Strong';
        strengthBar.style.width = '100%';
        strengthBar.style.backgroundColor = '#2f8063';
    }
}
lengthSlider.addEventListener('input', (e) => {
    lengthVal.innerText = e.target.value;
    const percent = ((e.target.value - e.target.min) / (e.target.max - e.target.min)) * 100;
    e.target.style.setProperty('--range-progress', `${percent}%`);
    generatePassword();
});

generateBtn.addEventListener('click', generatePassword);

[uppercaseEl, lowercaseEl, numbersEl, symbolsEl].forEach(checkbox => {
    checkbox.addEventListener('change', generatePassword);
});

copyBtn.addEventListener('click', async () => {
    const password = passwordDisplay.value;
    
    if (!password) return;

    try {
        await navigator.clipboard.writeText(password);
        copyText.innerText = 'Copied!';
        copyBtn.classList.add('copied');
        setTimeout(() => {
            copyText.innerText = 'Copy';
            copyBtn.classList.remove('copied');
        }, 2000);
    } catch (err) {
        console.error('Failed to copy text: ', err);
    }
});

lengthSlider.style.setProperty('--range-progress', '26.0869565%');
generatePassword(); 