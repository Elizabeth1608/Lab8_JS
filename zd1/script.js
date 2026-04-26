const funnyNames = [
    'Toilet Mail', 'Puppy Solar', 'Burnt Toast', 'Sock Lover',
    'Moon Moon', 'Potato King', 'Sleepy Snail', 'Disco Duck',
    'Walmart Bag', 'Staring Frog', 'Yawning Llama'
];

let currentAnimal = '';
let currentUserName = '';
let nameChosen = false;

const animalIcons = {
    cat: 'fa-cat',
    dog: 'fa-dog',
    fox: 'fa-paw'
};

const animalTexts = {
    cat: 'Коты',
    dog: 'Собаки',
    fox: 'Лисы'
};

const englishFacts = {
    cat: 'Cats rule the internet. And your soul too. Meow.',
    dog: 'Dogs are the only creatures that love you more than themselves.',
    fox: 'Foxes are mysterious creatures. What does the fox say? Nobody knows...'
};

const messages = {
    cat: {
        avatarIcon: 'fa-cat',
        dialog: 'Мудрый выбор. Коты одобряют.'
    },
    dog: {
        avatarIcon: 'fa-dog',
        dialog: 'Хороший выбор! *виляет хвостом*'
    },
    fox: {
        avatarIcon: 'fa-paw',
        dialog: 'Лиса? Серьёзно? Ну ладно...'
    }
};

async function translateText(text) {
    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|ru`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data && data.responseData && data.responseData.translatedText) {
            let translated = data.responseData.translatedText;
          
            translated = translated.replace(/&#39;/g, "'");
            return translated;
        }
        return text;
    } catch (error) {
        console.error('Ошибка перевода:', error);
        return text;
    }
}

function disableNameButtons() {
    const buttons = document.querySelectorAll('[data-action="name"], [data-action="random"]');
    buttons.forEach(btn => {
        btn.disabled = true;
        btn.classList.add('disabled');
    });
}

function showMessage(text, avatarIcon = 'fa-paw', isUser = false) {
    const container = document.querySelector('.container');
    const newDialog = document.createElement('div');
    newDialog.className = 'dialog-box';
    newDialog.innerHTML = `
        <div class="avatar">
            <i class="fas ${isUser ? 'fa-user' : avatarIcon}"></i>
        </div>
        <div class="message" style="${isUser ? 'background: #533483;' : ''}">${text}</div>
    `;
    
    const allDialogs = document.querySelectorAll('.dialog-box');
    if (allDialogs.length > 0 && !isUser) {
        allDialogs[allDialogs.length - 1].remove();
    }
    
    const optionsDiv = document.getElementById('options');
    const animalChoice = document.getElementById('animalChoice');
    const animalInfo = document.getElementById('animalInfo');
    
    let insertBefore = null;
    if (animalInfo && animalInfo.style.display === 'block') {
        insertBefore = animalInfo;
    } else if (animalChoice && animalChoice.style.display === 'block') {
        insertBefore = animalChoice;
    } else if (optionsDiv && optionsDiv.style.display !== 'none') {
        insertBefore = optionsDiv;
    }
    
    if (insertBefore) {
        container.insertBefore(newDialog, insertBefore);
    } else {
        container.appendChild(newDialog);
    }
    
    setTimeout(() => {
        newDialog.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
}

function getRandomFunnyName() {
    return funnyNames[Math.floor(Math.random() * funnyNames.length)];
}

function askForAnimal() {
    const optionsDiv = document.getElementById('options');
    if (optionsDiv) optionsDiv.style.display = 'flex';
    const animalChoice = document.getElementById('animalChoice');
    if (animalChoice) animalChoice.style.display = 'block';
    showMessage('На чьей ты стороне?', 'fa-paw');
}

async function loadAnimalImage(animal) {
    const imageElement = document.getElementById('animalImg');
    if (!imageElement) return;
    
    imageElement.style.opacity = '0.5';
    imageElement.style.transition = 'opacity 0.3s ease';
    
    if (animal === 'cat') {
        try {
            const response = await fetch('https://api.thecatapi.com/v1/images/search?limit=1');
            const data = await response.json();
            if (data && data[0] && data[0].url) {
                imageElement.src = data[0].url;
            } else {
                imageElement.src = 'https://cdn2.thecatapi.com/images/MTY3ODIyMQ.jpg';
            }
        } catch (error) {
            console.error('Ошибка загрузки кошки:', error);
            imageElement.src = 'https://cdn2.thecatapi.com/images/MTY3ODIyMQ.jpg';
        }
    } 
    else if (animal === 'dog') {
        try {
            const response = await fetch('https://dog.ceo/api/breeds/image/random');
            const data = await response.json();
            if (data && data.message) {
                imageElement.src = data.message;
            } else {
                imageElement.src = 'https://images.dog.ceo/breeds/hound-afghan/n02088094_1003.jpg';
            }
        } catch (error) {
            console.error('Ошибка загрузки собаки:', error);
            imageElement.src = 'https://images.dog.ceo/breeds/hound-afghan/n02088094_1003.jpg';
        }
    } 
    else if (animal === 'fox') {
        try {
            const response = await fetch('https://randomfox.ca/floof/');
            const data = await response.json();
            if (data && data.image) {
                imageElement.src = data.image;
            } else {
                imageElement.src = 'https://randomfox.ca/images/1.jpg';
            }
        } catch (error) {
            console.error('Ошибка загрузки лисы:', error);
            imageElement.src = 'https://randomfox.ca/images/1.jpg';
        }
    }
    
    imageElement.onload = () => {
        imageElement.style.opacity = '1';
    };
}

async function showAnimalInfo(animal) {
    currentAnimal = animal;
    const data = messages[animal];
    
    showMessage(data.dialog, data.avatarIcon);
    
    const originalFact = englishFacts[animal];
    const translatedFact = await translateText(originalFact);
    showMessage(translatedFact, data.avatarIcon);
    
    const animalAvatar = document.getElementById('animalAvatar');
    if (animalAvatar) {
        animalAvatar.innerHTML = `<i class="fas ${data.avatarIcon}"></i>`;
    }
    
    const factText = document.getElementById('factText');
    if (factText) factText.innerHTML = translatedFact;
    
    const animalInfo = document.getElementById('animalInfo');
    const animalChoice = document.getElementById('animalChoice');
    const optionsDiv = document.getElementById('options');
    
    if (animalInfo) animalInfo.style.display = 'block';
    if (animalChoice) animalChoice.style.display = 'none';
    if (optionsDiv) optionsDiv.style.display = 'none';
    
    loadAnimalImage(animal);
}

document.querySelectorAll('[data-action="name"]').forEach(btn => {
    btn.addEventListener('click', () => {
        if (nameChosen) return;
        
        const userName = prompt('Как мне тебя называть?', 'Путник');
        if (userName && userName.trim()) {
            currentUserName = userName;
            showMessage(`Приятно познакомиться, ${currentUserName}!`, 'fa-paw');
        } else {
            const funny = getRandomFunnyName();
            currentUserName = funny;
            showMessage(`Хм... Тогда буду знать тебя как ${funny}, ок?`, 'fa-paw');
        }
        
        nameChosen = true;
        disableNameButtons();
        
        setTimeout(() => {
            showMessage(`Ладно... ${currentUserName}, выбор за тобой!`, 'fa-paw');
            askForAnimal();
        }, 1500);
    });
});

document.querySelectorAll('[data-action="random"]').forEach(btn => {
    btn.addEventListener('click', () => {
        if (nameChosen) return;
        
        const funny = getRandomFunnyName();
        currentUserName = funny;
        showMessage(`Ну допустим, ${funny}. Хотя странное имя...`, 'fa-paw');
        
        nameChosen = true;
        disableNameButtons();
        
        setTimeout(() => {
            showMessage(`А может не надо? Ладно, ${funny}, решай сам!`, 'fa-paw');
            askForAnimal();
        }, 1500);
    });
});

document.querySelectorAll('.animal-option').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const animal = e.target.closest('.animal-option').getAttribute('data-animal');
        showAnimalInfo(animal);
    });
});

const backBtn = document.getElementById('backBtn');
if (backBtn) {
    backBtn.addEventListener('click', () => {
        const animalInfo = document.getElementById('animalInfo');
        const animalChoice = document.getElementById('animalChoice');
        const optionsDiv = document.getElementById('options');
        
        if (animalInfo) animalInfo.style.display = 'none';
        if (animalChoice) animalChoice.style.display = 'block';
        if (optionsDiv) optionsDiv.style.display = 'flex';
        showMessage('Передумал? Выбирай ещё раз!', 'fa-paw');
    });
}