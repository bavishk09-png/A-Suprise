(() => {
    'use strict';

    const PASSCODE = '9010';
    const PIN_HINT = 'Something special is waiting ·\nHint: Bike';
    const screens = [...document.querySelectorAll('[data-screen]')];
    const passcodeStage = document.querySelector('.pin-screen .pcl-stage');
    const countdownStage = document.querySelector('.cdg-root .pcl-stage');
    const pinSlots = [...document.querySelectorAll('.pcl-slot')];
    const pinStatus = document.querySelector('.pcl-slots');
    const pinSub = document.querySelector('.pcl-sub');
    const balloonScene = document.querySelector('.tpl-b-scene');
    const balloonCells = [...document.querySelectorAll('.tpl-b-cell')];
    const balloonGrid = document.querySelector('.tpl-b-grid');
    const balloonWords = [...document.querySelectorAll('.tpl-b-word')];
    const balloonPhrase = document.querySelector('.tpl-b-phrase');
    const balloonCounter = document.querySelector('.tpl-b-counter span');
    const cakeCard = document.querySelector('.tpl-c-card');
    const cakeWish = document.querySelector('.tpl-c-wish');
    const cakeMic = document.querySelector('.tpl-c-mic');
    const memoryDeck = document.querySelector('.pm-stack__deck');
    const memoryDeckInitial = memoryDeck.innerHTML;
    const memoryContinue = document.querySelector('.tpl-pm-scene .offline-stage-next');
    const memoryHint = document.querySelector('.pm-stack__hint');
    const memoryAdditionalPhotos = Array.from({ length: 32 }, (_, index) => `assets/images/memories/memory-${String(index + 4).padStart(2, '0')}.jpeg`);
    const memoryWishes = [
        'Happy Birthday, Paapu 💕', 'May your smile shine always ✨', 'You make every day brighter ☀️',
        'Wishing you endless happiness 🎂', 'My favorite person, today and always 💗', 'May all your dreams bloom 🌷',
        'Thank you for filling my life with love 💞', 'Here’s to many beautiful memories 💖', 'You deserve every happiness 💝',
        'Sending you all my love 🎁', 'May your year sparkle with joy ✨', 'You make ordinary moments magical 💫',
        'Keep smiling, birthday star 🌟', 'I’m grateful for you every day 💐', 'May today feel as special as you 🎀',
        'More laughter, more love, more you 💕', 'Your heart makes the world sweeter ❤️', 'Celebrate the wonderful person you are 🎉',
        'May all your wishes come true 🌈', 'Forever cheering for you 💗', 'A little extra love just for you 🎂',
        'Keep shining in your beautiful way ✨', 'You deserve a day full of joy 🎈', 'May happiness follow you everywhere 💞',
        'Every memory with you is precious 💖', 'Happy birthday to my sweetest soul 🌸', 'You make life more beautiful 💐',
        'Sending hugs and birthday wishes 🤗', 'I hope today brings you a thousand smiles 😊', 'Here’s to your happiest year yet 🎊',
        'You’re loved more than words can say 💕', 'Always grateful to have you in my life 💗'
    ];
    const letterStage = document.querySelector('.tpl-le-stage');
    const letterAssets = [...document.querySelectorAll('.tpl-le-asset')];
    const letterContinue = document.querySelector('.tpl-le-scene .offline-stage-next');
    const letterText = document.querySelector('.tpl-le-letter-text');
    let currentScreen = 0;
    let entered = '';
    let danceMoves = 0;
    let danceHoverTimer = 0;
    let lastDanceDodge = 0;
    let balloonAdvanceTimer = 0;
    let cakeAdvanceTimer = 0;
    let letterRevealTimer = 0;
    let letterWordsTimer = 0;
    let screenTransitionTimer = 0;
    let memoryGesture = null;
    let memorySeen = new Set();
    let memoryFinished = false;
    let suppressMemoryClick = false;
    let giftTaps = 0;

    function getNextBirthdayTarget(now = new Date()) {
        const target = new Date(now.getFullYear(), 0, 10, 0, 0, 0, 0);
        if (target <= now) target.setFullYear(target.getFullYear() + 1);
        return target.getTime();
    }
    const countdownTarget = getNextBirthdayTarget();

    function showScreen(index) {
        if (index < 0 || index >= screens.length) return;
        if (index === currentScreen && !screens[index].hidden) return;
        const previousScreen = currentScreen;
        if (previousScreen === 3 && index !== 3) {
            window.clearTimeout(balloonAdvanceTimer);
            balloonAdvanceTimer = 0;
        }
        if (previousScreen === 4 && index !== 4) {
            window.clearTimeout(cakeAdvanceTimer);
            cakeAdvanceTimer = 0;
        }
        if (previousScreen === 7 && index !== 7) {
            window.clearTimeout(letterRevealTimer);
            window.clearTimeout(letterWordsTimer);
            letterRevealTimer = 0;
            letterWordsTimer = 0;
        }
        window.clearTimeout(screenTransitionTimer);
        screens.forEach((screen, i) => {
            if (i !== previousScreen) {
                screen.hidden = true;
                screen.classList.remove('screen-enter', 'screen-leaving');
            }
        });
        const outgoing = screens[previousScreen];
        const incoming = screens[index];
        if (outgoing !== incoming) outgoing.classList.add('screen-leaving');
        incoming.hidden = false;
        incoming.classList.add('screen-enter');
        incoming.classList.add('is-active');
        currentScreen = index;
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
                if (currentScreen === index) incoming.classList.remove('screen-enter');
            });
        });
        screenTransitionTimer = window.setTimeout(() => {
            if (currentScreen !== index) return;
            screens.forEach((screen, i) => {
                const active = i === index;
                screen.hidden = !active;
                screen.classList.toggle('is-active', active);
                screen.classList.remove('screen-enter', 'screen-leaving');
            });
        }, 700);
        if (index === 2) {
            resetDanceButton();
            initBirthdayConfetti();
        }
        if (index === 3 && previousScreen !== 3) resetBalloons();
        if (index === 4 && previousScreen !== 4) resetCandle();
        if (index === 6 && previousScreen !== 6) resetMemoryDeck();
        if (index === 7 && previousScreen !== 7) resetLetter();
        if (index === 8 && previousScreen !== 8) resetGift();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function resetGift() {
        giftTaps = 0;
        const giftScene = document.querySelector('.tpl-g-scene');
        giftScene?.classList.remove('is-revealed', 'is-final');
        const giftCounter = document.querySelector('.tpl-g-counter');
        if (giftCounter) {
            giftCounter.textContent = '1';
            giftCounter.hidden = true;
        }
        const confettiLayer = document.querySelector('.tpl-g-confetti-layer');
        confettiLayer?.replaceChildren();
        confettiLayer?.removeAttribute('data-confetti-launched');
        document.querySelector('.tpl-g-gift')?.classList.remove('is-shaking');
    }

    function resetCandle() {
        window.clearTimeout(cakeAdvanceTimer);
        cakeAdvanceTimer = 0;
        cakeCard.classList.remove('is-blown');
        cakeWish.classList.remove('is-show');
        cakeMic.hidden = false;
    }

    function layoutMemoryDeck() {
        const cards = [...memoryDeck.querySelectorAll('.pm-card')];
        const topCard = cards[0];
        if (topCard) memorySeen.add(topCard);
        memoryFinished = !!topCard && memorySeen.size >= cards.length;
        cards.forEach((card, index) => {
            const stackLevel = Math.min(index, 2);
            card.hidden = memoryFinished && index > 0;
            card.classList.toggle('pm-card--top', index === 0);
            card.style.transition = 'transform 320ms cubic-bezier(.22,1,.36,1), opacity 240ms ease';
            card.style.opacity = index === 0 ? '1' : memoryFinished ? '0' : index < 3 ? '.92' : '0';
            card.style.zIndex = String(cards.length - index);
            card.style.transform = index === 0 ?
                'translate(0px, 0px) rotate(0deg) scale(1)' :
                `translate(0px, ${stackLevel * 16}px) rotate(${index % 2 ? -4 : 5}deg) scale(${1 - stackLevel * .05})`;
        });
        memoryContinue.hidden = !memoryFinished;
        memoryHint.hidden = memoryFinished;
    }

    function resetMemoryDeck() {
        memoryDeck.innerHTML = memoryDeckInitial;
        memoryAdditionalPhotos.forEach((src, index) => {
            const card = document.createElement('div');
            card.className = 'pm-card';
            const frame = document.createElement('div');
            frame.className = 'pm-card__frame';
            frame.style.aspectRatio = '4 / 3';
            const photo = document.createElement('img');
            photo.className = 'pm-card__photo';
            photo.src = src;
            photo.alt = `Birthday memory photo ${index + 4}`;
            photo.draggable = false;
            photo.loading = 'lazy';
            frame.appendChild(photo);
            const caption = document.createElement('div');
            caption.className = 'pm-card__caption pm-card__caption--longer';
            caption.textContent = memoryWishes[index];
            card.append(frame, caption);
            memoryDeck.appendChild(card);
        });
        memorySeen = new Set();
        memoryFinished = false;
        memoryHint.hidden = false;
        memoryContinue.hidden = true;
        layoutMemoryDeck();
    }

    function advanceMemoryCard(direction = 1, vertical = 0) {
        if (memoryFinished) return;
        const topCard = memoryDeck.querySelector('.pm-card--top');
        if (!topCard) return;
        const cards = [...memoryDeck.querySelectorAll('.pm-card')];
        const travelX = direction * Math.max(120, memoryDeck.clientWidth * .62);
        topCard.style.transition = 'transform 260ms ease-out, opacity 260ms ease-out';
        topCard.style.transform = `translate(${travelX}px, ${vertical + 18}px) rotate(${direction * 14}deg) scale(.86)`;
        topCard.style.opacity = '0';
        window.setTimeout(() => {
            if (memorySeen.size >= cards.length) {
                memoryFinished = true;
                memoryContinue.hidden = false;
                return;
            }
            memoryDeck.appendChild(topCard);
            layoutMemoryDeck();
        }, 270);
    }

    function resetBalloons() {
        window.clearTimeout(balloonAdvanceTimer);
        balloonAdvanceTimer = 0;
        balloonScene.querySelectorAll('.tpl-b-balloon').forEach(balloon => balloon.classList.remove('is-popping'));
        balloonWords.forEach(word => word.classList.remove('is-shown'));
        balloonGrid.classList.remove('is-complete');
        balloonPhrase.classList.remove('is-shown');
        balloonCounter.textContent = '0';
    }

    function initBirthdayConfetti() {
        const layer = document.querySelector('.tpl-l-confetti');
        if (!layer || layer.dataset.ready) return;
        layer.dataset.ready = 'true';
        const colors = ['#f04e82', '#ffd44d', '#53c9c6', '#9c74dc', '#f2766b'];
        for (let i = 0; i < 56; i += 1) {
            const piece = document.createElement('i');
            const color = colors[Math.floor(Math.random() * colors.length)];
            piece.style.setProperty('--c', color);
            layer.appendChild(piece);
        }
        const burstPoints = [
            [18, 27],
            [49, 18],
            [82, 28],
            [31, 49],
            [68, 45],
            [50, 61]
        ];
        [...layer.querySelectorAll('i')].forEach((piece, i) => {
            const burstIndex = i % burstPoints.length;
            const [x, y] = burstPoints[burstIndex];
            const withinBurst = Math.floor(i / burstPoints.length);
            const angle = (withinBurst / 17) * Math.PI * 2 + Math.random() * 0.22;
            const radius = 78 + Math.random() * 145;
            const dx = Math.round(Math.cos(angle) * radius);
            const dy = Math.round(Math.sin(angle) * radius);
            const spin = Math.round(Math.random() * 560 - 280);
            const delay = (burstIndex * 0.52 + Math.random() * 0.22).toFixed(2);
            piece.style.setProperty('--burst-x', `${x}%`);
            piece.style.setProperty('--burst-y', `${y}%`);
            piece.style.setProperty('--dx', `${dx}px`);
            piece.style.setProperty('--dy', `${dy}px`);
            piece.style.setProperty('--dx-fall', `${Math.round(dx * 1.16)}px`);
            piece.style.setProperty('--dy-fall', `${dy + 88}px`);
            piece.style.setProperty('--spin', `${spin}deg`);
            piece.style.setProperty('--d', `${delay}s`);
        });
    }

    function paintPin() {
        pinSlots.forEach((slot, i) => { slot.textContent = entered[i] || ''; });
        pinStatus.setAttribute('aria-label', `${entered.length} of 4 digits entered`);
    }

    function addDigit(digit) {
        if (entered.length >= 4) return;
        entered += digit;
        pinSub.textContent = PIN_HINT;
        paintPin();
        if (entered.length !== 4) return;
        if (entered === PASSCODE) {
            window.setTimeout(() => showScreen(1), 220);
            return;
        }
        pinSub.textContent = 'Not quite — try 9010.';
        pinStatus.classList.remove('is-shake');
        void pinStatus.offsetWidth;
        pinStatus.classList.add('is-shake');
        window.setTimeout(() => {
            entered = '';
            pinSub.textContent = PIN_HINT;
            paintPin();
        }, 700);
    }

    function updateCountdown() {
        const remaining = Math.max(0, Math.floor((countdownTarget - Date.now()) / 1000));
        const values = [
            Math.floor(remaining / 86400),
            Math.floor((remaining % 86400) / 3600),
            Math.floor((remaining % 3600) / 60),
            remaining % 60
        ];
        document.querySelectorAll('.cdg-num').forEach((node, i) => { node.textContent = String(values[i]).padStart(2, '0'); });
        if (remaining === 0) document.querySelector('.cdg-begins').textContent = 'The magic is here!';
    }

    function fitCountdownStage() {
        const viewportWidth = window.visualViewport?.width || window.innerWidth;
        const viewportHeight = window.visualViewport?.height || window.innerHeight;
        if (!viewportWidth || !viewportHeight) return;
        const scale = Math.min(0.82, viewportWidth / 393, viewportHeight / 852);

        [passcodeStage, countdownStage].forEach((stage) => {
            if (!stage) return;
            stage.style.width = '393px';
            stage.style.height = '852px';
            stage.style.marginLeft = '0';
            stage.style.marginTop = '0';
            stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
        });
    }

    function resetDanceButton() {
        danceMoves = 0;
        window.clearTimeout(danceHoverTimer);
        danceHoverTimer = 0;
        const button = document.querySelector('.tpl-l-btn--no');
        button.classList.remove('is-dancing', 'is-caught');
        button.style.transform = '';
    }

    function moveDanceButton() {
        const button = document.querySelector('.tpl-l-btn--no');
        const scene = document.querySelector('.tpl-l-scene');
        danceMoves += 1;
        const maxX = Math.min(118, Math.max(42, (scene.clientWidth - button.offsetWidth) / 2 - 28));
        const x = Math.round((Math.random() * 2 - 1) * maxX);
        const y = Math.round((Math.random() * 2 - 1) * 62);
        const rotation = Math.round((Math.random() * 2 - 1) * 9);
        button.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;
        button.classList.add('is-dancing');
    }

    function popBalloon(balloon) {
        if (balloon.classList.contains('is-popping')) return;
        balloon.classList.add('is-popping');
        const word = balloon.closest('.tpl-b-cell')?.querySelector('.tpl-b-word');
        if (word) word.classList.add('is-shown');
        const popped = document.querySelectorAll('.tpl-b-balloon.is-popping').length;
        balloonCounter.textContent = String(popped);
        if (popped === 4) {
            balloonGrid.classList.add('is-complete');
            balloonPhrase.classList.add('is-shown');
            balloonAdvanceTimer = window.setTimeout(() => showScreen(4), 2800);
        }
    }

    function openLetter() {
        const closed = letterAssets.find(asset => asset.alt === 'Envelope closed');
        const open = letterAssets.find(asset => asset.alt === 'Envelope open');
        const letter = document.querySelector('.tpl-le-letter-wrap');
        const letterScene = document.querySelector('.tpl-le-scene');
        const letterHint = document.querySelector('.tpl-le-hint');
        if (!closed || !open || !letter || !letterScene || closed.classList.contains('is-hidden')) return;
        closed.classList.add('is-hidden');
        open.classList.remove('is-hidden');
        letterHint.hidden = true;
        letterScene.classList.add('is-opening');
        letterRevealTimer = window.setTimeout(() => {
            open.classList.add('is-hidden');
            letter.classList.remove('is-hidden');
            letter.classList.add('is-settled');
            letterScene.classList.remove('is-opening');
            letterScene.classList.add('is-opened');
            letterStage.setAttribute('aria-label', 'Birthday message for Paapu');
            animateLetterWords();
            letterRevealTimer = 0;
        }, 760);
    }

    function animateLetterWords() {
        const words = [];
        letterText.querySelectorAll('p').forEach(paragraph => {
            const original = paragraph.textContent;
            paragraph.replaceChildren();
            original.split(/(\s+)/).forEach(part => {
                if (!part) return;
                if (/^\s+$/.test(part)) {
                    paragraph.appendChild(document.createTextNode(part));
                    return;
                }
                const word = document.createElement('span');
                word.className = 'tpl-le-word';
                word.textContent = part;
                word.style.animationDelay = `${350 + words.length * 90}ms`;
                word.addEventListener('animationend', () => {
                    const letterCard = letterText.closest('.tpl-le-letter-card');
                    const wordBounds = word.getBoundingClientRect();
                    const textBounds = letterText.getBoundingClientRect();
                    const visibleBottom = textBounds.bottom - Math.min(42, letterText.clientHeight * 0.1);
                    const maxCardHeight = Math.min(letterStage.clientHeight * 0.92, window.innerHeight - 170);
                    const neededHeight = Math.min(maxCardHeight, wordBounds.bottom - letterCard.getBoundingClientRect().top + 54);
                    const currentCardHeight = letterCard.getBoundingClientRect().height;
                    const isGrowing = neededHeight > currentCardHeight;
                    if (isGrowing) {
                        letterCard.style.height = `${Math.ceil(neededHeight)}px`;
                    }
                    if (!isGrowing && wordBounds.bottom > visibleBottom) {
                        letterText.scrollTo({
                            top: letterText.scrollTop + wordBounds.bottom - visibleBottom,
                            behavior: 'smooth'
                        });
                    }
                }, { once: true });
                words.push(word);
                paragraph.appendChild(word);
            });
        });
        letterText.scrollTop = 0;
        const revealTime = 350 + Math.max(0, words.length - 1) * 90 + 260;
        letterWordsTimer = window.setTimeout(() => {
            letterContinue.hidden = false;
            letterWordsTimer = 0;
        }, revealTime);
    }

    function resetLetter() {
        window.clearTimeout(letterRevealTimer);
        window.clearTimeout(letterWordsTimer);
        letterRevealTimer = 0;
        letterWordsTimer = 0;
        const closed = letterAssets.find(asset => asset.alt === 'Envelope closed');
        const letterScene = document.querySelector('.tpl-le-scene');
        letterScene.classList.remove('is-opening', 'is-opened');
        document.querySelector('.tpl-le-hint').hidden = false;
        letterAssets.forEach(asset => asset.classList.toggle('is-hidden', asset !== closed));
        document.querySelector('.tpl-le-letter-wrap').classList.remove('is-settled');
        letterStage.setAttribute('aria-label', 'Tap to open the letter');
        letterContinue.hidden = true;
        const letterCard = letterText.closest('.tpl-le-letter-card');
        letterCard.style.removeProperty('height');
        letterText.scrollTop = 0;
        letterText.querySelectorAll('p').forEach(paragraph => {
            paragraph.querySelectorAll('.tpl-le-word').forEach(word => word.replaceWith(document.createTextNode(word.textContent)));
            paragraph.normalize();
        });
    }

    function resetSurprise() {
        entered = '';
        pinSub.textContent = PIN_HINT;
        paintPin();
        document.querySelectorAll('.tpl-b-balloon').forEach(balloon => balloon.classList.remove('is-popping'));
        balloonWords.forEach(word => word.classList.remove('is-shown'));
        balloonGrid.classList.remove('is-complete');
        balloonPhrase.classList.remove('is-shown');
        window.clearTimeout(balloonAdvanceTimer);
        balloonAdvanceTimer = 0;
        balloonCounter.textContent = '0';
        cakeCard.classList.remove('is-blown');
        cakeWish.classList.remove('is-show');
        cakeMic.hidden = false;
        window.clearTimeout(cakeAdvanceTimer);
        cakeAdvanceTimer = 0;
        resetMemoryDeck();
        resetLetter();
        resetGift();
        showScreen(0);
    }

    document.querySelector('.pcl-pad').addEventListener('click', event => {
        const key = event.target.closest('.pcl-key');
        if (!key) return;
        if (key.classList.contains('pcl-key--del')) {
            entered = entered.slice(0, -1);
            pinSub.textContent = PIN_HINT;
            paintPin();
            return;
        }
        const digit = key.querySelector('.pcl-key-digit')?.textContent.trim();
        if (/^\d$/.test(digit || '')) addDigit(digit);
    });

    document.addEventListener('keydown', event => {
        if (currentScreen === 0) {
            if (/^\d$/.test(event.key)) addDigit(event.key);
            if (event.key === 'Backspace' || event.key === 'Delete') {
                entered = entered.slice(0, -1);
                pinSub.textContent = PIN_HINT;
                paintPin();
            }
            return;
        }
        if (currentScreen === 3 && (event.key === 'Enter' || event.key === ' ')) {
            const balloon = document.activeElement.closest?.('.tpl-b-balloon');
            if (balloon) {
                event.preventDefault();
                popBalloon(balloon);
            }
        }
        if (currentScreen === 7 && (event.key === 'Enter' || event.key === ' ')) {
            if (document.activeElement === letterStage) {
                event.preventDefault();
                openLetter();
            }
        }
        if (event.key === 'Escape') showScreen(currentScreen - 1);
    });

    document.addEventListener('click', event => {
        const control = event.target.closest('[data-action]');
        if (!control) return;
        switch (control.dataset.action) {
            case 'back':
                showScreen(currentScreen - 1);
                break;
            case 'next':
                showScreen(currentScreen + 1);
                break;
            case 'dance-no':
                moveDanceButton();
                break;
            case 'blow':
                cakeCard.classList.add('is-blown');
                cakeWish.classList.add('is-show');
                control.hidden = true;
                window.clearTimeout(cakeAdvanceTimer);
                cakeAdvanceTimer = window.setTimeout(() => showScreen(5), 4500);
                break;
            case 'replay':
                resetSurprise();
                break;
            case 'open-gift':
                giftTaps += 1;
                const giftButton = control;
                const giftCounter = giftButton.querySelector('.tpl-g-counter');
                giftCounter.textContent = String(giftTaps);
                giftCounter.hidden = false;
                giftButton.classList.remove('is-shaking');
                void giftButton.offsetWidth;
                giftButton.classList.add('is-shaking');
                launchGiftBurst();
                if (giftTaps >= 3) {
                    const finalScene = document.querySelector('.tpl-g-scene');
                    finalScene?.classList.add('is-revealed', 'is-final');
                    launchGiftConfetti();
                }
                break;
        }
    });

    function launchGiftConfetti() {
        const layer = document.querySelector('.tpl-g-confetti-layer');
        if (!layer || layer.dataset.confettiLaunched === 'true') return;
        layer.dataset.confettiLaunched = 'true';
        const colors = ['#f25584', '#f78fb1', '#ffd86b', '#8ed9dc', '#a48be8'];
        for (let i = 0; i < 90; i += 1) {
            const piece = document.createElement('i');
            piece.className = 'tpl-g-confetti';
            piece.style.left = `${Math.random() * 100}%`;
            piece.style.backgroundColor = colors[i % colors.length];
            piece.style.setProperty('--drift', `${Math.round(Math.random() * 180 - 90)}px`);
            piece.style.setProperty('--rot', `${Math.round(Math.random() * 720 - 360)}deg`);
            piece.style.animation = `tpl-g-fall ${2.8 + Math.random() * 2.2}s ease-in ${Math.random() * 1.1}s forwards`;
            piece.style.width = `${5 + Math.random() * 7}px`;
            piece.style.height = `${7 + Math.random() * 9}px`;
            layer.appendChild(piece);
        }
    }

    function launchGiftBurst() {
        const layer = document.querySelector('.tpl-g-confetti-layer');
        if (!layer) return;
        const sceneBounds = layer.getBoundingClientRect();
        const colors = ['#f25584', '#f78fb1', '#ffd86b', '#8ed9dc', '#a48be8'];
        for (let i = 0; i < 160; i += 1) {
            const piece = document.createElement('i');
            piece.className = 'tpl-g-burst-piece';
            piece.style.left = `${Math.random() * sceneBounds.width}px`;
            piece.style.top = `${Math.random() * 44 - 34}px`;
            piece.style.backgroundColor = colors[i % colors.length];
            piece.style.width = `${6 + Math.random() * 7}px`;
            piece.style.height = `${8 + Math.random() * 10}px`;
            piece.style.setProperty('--burst-x', `${Math.random() * 150 - 75}px`);
            piece.style.setProperty('--burst-y', `${sceneBounds.height * (0.9 + Math.random() * 0.35)}px`);
            piece.style.setProperty('--burst-rot', `${Math.round(Math.random() * 720 - 360)}deg`);
            piece.style.animationDelay = `${Math.random() * 550}ms`;
            layer.appendChild(piece);
            window.setTimeout(() => piece.remove(), 4600);
        }
    }

    balloonScene.addEventListener('click', event => {
        const balloon = event.target.closest('.tpl-b-balloon');
        if (balloon) popBalloon(balloon);
    });
    const noButton = document.querySelector('.tpl-l-btn--no');
    noButton.addEventListener('pointerenter', event => {
        if (event.pointerType === 'touch') return;
        window.clearTimeout(danceHoverTimer);
        // Dodge quickly as the pointer reaches the button.
        danceHoverTimer = window.setTimeout(moveDanceButton, 100);
    });
    noButton.addEventListener('pointerleave', () => {
        window.clearTimeout(danceHoverTimer);
        danceHoverTimer = 0;
    });
    document.querySelector('.tpl-l-scene').addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        const rect = noButton.getBoundingClientRect();
        const nearX = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
        const nearY = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
        if (Math.hypot(nearX, nearY) > 34 || performance.now() - lastDanceDodge < 260) return;
        lastDanceDodge = performance.now();
        window.clearTimeout(danceHoverTimer);
        danceHoverTimer = window.setTimeout(moveDanceButton, 70);
    });
    letterStage.addEventListener('click', openLetter);
    memoryDeck.addEventListener('pointerdown', event => {
        const topCard = event.target.closest('.pm-card--top');
        if (!topCard) return;
        memoryGesture = { card: topCard, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, dx: 0, dy: 0 };
        topCard.setPointerCapture(event.pointerId);
        topCard.style.transition = 'none';
    });
    memoryDeck.addEventListener('pointermove', event => {
        if (!memoryGesture || event.pointerId !== memoryGesture.pointerId) return;
        memoryGesture.dx = event.clientX - memoryGesture.startX;
        memoryGesture.dy = event.clientY - memoryGesture.startY;
        memoryGesture.card.style.transform = `translate(${memoryGesture.dx}px, ${memoryGesture.dy}px) rotate(${memoryGesture.dx * .045}deg) scale(1)`;
    });
    memoryDeck.addEventListener('pointerup', event => {
        if (!memoryGesture || event.pointerId !== memoryGesture.pointerId) return;
        const { dx, dy } = memoryGesture;
        memoryGesture = null;
        suppressMemoryClick = true;
        window.setTimeout(() => { suppressMemoryClick = false; }, 0);
        const isTap = Math.abs(dx) < 30 && Math.abs(dy) < 30;
        const direction = isTap ? (Math.random() < .5 ? -1 : 1) : (dx < 0 ? -1 : 1);
        advanceMemoryCard(direction, dy);
    });
    memoryDeck.addEventListener('pointercancel', () => {
        memoryGesture = null;
        layoutMemoryDeck();
    });
    memoryDeck.addEventListener('click', event => {
        if (suppressMemoryClick || !event.target.closest('.pm-card--top')) return;
        advanceMemoryCard(Math.random() < .5 ? -1 : 1);
    });

    updateCountdown();
    fitCountdownStage();
    window.addEventListener('resize', fitCountdownStage, { passive: true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fitCountdownStage, { passive: true });
    window.setInterval(updateCountdown, 1000);
    paintPin();
})();
