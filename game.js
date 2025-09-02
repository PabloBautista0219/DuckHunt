// Elementos del DOM
const gameContainer = document.getElementById('game-container');
const gameArea = document.getElementById('game-area');
const currentScoreElement = document.getElementById('current-score');
const currentRoundElement = document.getElementById('current-round');
const restartButton = document.getElementById('restart-button');
const startMenu = document.getElementById('start-menu');
const modeButtons = document.querySelectorAll('.mode-button');
const playButton = document.getElementById('play-button');
const dogIntro = document.querySelector('.dog-intro');

const duckElement = document.querySelector('.duck');
const flyAwayText = document.getElementById('fly-away-text');
const dogWithDuckElement = document.querySelector('.dog-with-duck');
const dogLaughingElement = document.querySelector('.dog-laughing');
const floatingScoreElement = document.getElementById('floating-score');
const bulletsContainer = document.querySelector('.bullets-container');
const bullets = document.querySelectorAll('.bullet');
const ducksShotSpan = document.getElementById('ducks-shot');
const ducksEscapedSpan = document.getElementById('ducks-escaped');
const ducksNeededSpan = document.getElementById('ducks-needed');



// Estados del juego
let score = 0;
let ducksShot = 0;
let round = 1;
let duckInterval;
let duckX, duckY; // Posición actual del pato
let duckDirectionX, duckDirectionY; // Dirección del pato
let horizontalBoost = 0;
let duckSpeed = 5; // Velocidad del pato
let duckSpeedAway = 20;
let missedShots = 0;
let ducksInRound = 0;
let ducksShotInRound = 0;
let isDogAnimating = false;
let ducksRequired = 5;
let flyAwayTimer = null;
let ducksEscapedInRound = 0;
const ducksPerRoundIncrement = 2;
let ducksMode = 1;
let activeDucks = 0;
let isPaused = false;

let introSound;
let flapAudio = new Audio('mp3/duck-flapping-101soundboards.mp3'); // sonido de aleteo
flapAudio.loop = true; // se repite hasta que se detenga
flapAudio.volume = 0.4;
flapAudio.load();

const shootAudio = new Audio('mp3/gunshot-101soundboards.mp3'); 
shootAudio.volume = 0.5;
let duckFallAudio = new Audio('mp3/duck-falling-w-drop-101soundboards.mp3'); 
duckFallAudio.volume = 0.4;

const perfectAudio = new Audio('mp3/high-score-101soundboards.mp3'); 
perfectAudio.volume = 0.5;

const dogCatchAudio = new Audio('mp3/duck-caught-101soundboards.mp3');
dogCatchAudio.volume = 0.5;

const dogLaughAudio = new Audio('mp3/dog-laughing-101soundboards.mp3');
dogLaughAudio.volume = 0.5;



function updateDucksRequired() {
    const ducksShotSpan = document.getElementById("ducks-shot");
    const ducksEscapedSpan = document.getElementById("ducks-escaped");
    const ducksNeededSpan = document.getElementById("ducks-needed");

    if (!ducksShotSpan || !ducksEscapedSpan || !ducksNeededSpan) {
        console.error("No se encontraron los elementos del contador de patos");
        return;
    }

    ducksShotSpan.textContent = ducksShotInRound;
    ducksEscapedSpan.textContent = ducksEscapedInRound;
    ducksNeededSpan.textContent = ducksRequired;
/*
    console.log({
    shot: document.getElementById("ducks-shot"),
    escaped: document.getElementById("ducks-escaped"),
    needed: document.getElementById("ducks-needed")
    
});*/

}



function playShotWithEchoSimple() {
    const echoCount = 7;        // número de "ecos"
    const initialVolume = 0.5;  // volumen inicial
    const decay = 0.5;          // atenuación por eco
    const delayTime = 100;      // retraso en ms entre cada eco

    for (let i = 0; i < echoCount; i++) {
        setTimeout(() => {
            const audio = new Audio('mp3/gunshot-101soundboards.mp3');
            audio.volume = initialVolume * Math.pow(decay, i); // cada eco más suave
            audio.play().catch(err => console.log("Audio bloqueado:", err));
        }, i * delayTime);
    }
}
const pauseAudio = new Audio('mp3/pause-101soundboards.mp3')
pauseAudio.volume = 0.5;




// Botón para iniciar el juego
playButton.addEventListener('click', () => {
    if (introSound && !introSound.paused) {
        introSound.pause();
        introSound.currentTime = 0;
    }

    startMenu.classList.add('hidden');

    // Desbloqueamos el audio inicial
    flapAudio.play().then(() => {
        flapAudio.pause();
        flapAudio.currentTime = 0;
    }).catch(err => console.log("Audio bloqueado hasta interacción:", err));

    window.userInteracted = true;

    // Forzamos modo 1 pato
    ducksMode = 1;

    // Iniciamos el juego directamente
    startGame();
});


// Botón para reiniciar el juego
restartButton.addEventListener('click', () => {
    location.reload();

});

// Inicia el juego una vez que la página carga
document.addEventListener('DOMContentLoaded', () => {
    startMenu.classList.remove('hidden'); // Asegura que el menú sea visible al cargar
    introSound = new Audio('mp3/start-101soundboards.mp3');
    introSound.volume= 0.4;
    introSound.play().catch(err =>{
        console.log("No se pudo reproducir el sonido automáticamente",err);
    });
    updateDucksRequired();

});
const activeButton = document.querySelector('.mode-button.active');
function startGame() {
    score = 0;
    round = 1;
    missedShots = 0;
    ducksInRound = 0;
    ducksShotInRound = 0;
    duckSpeed = 5;

    currentScoreElement.textContent = score;
    currentRoundElement.textContent = round;

    // Inicializa el contador de patos requeridos
    updateDucksRequired();

    // Añade el evento de clic SÓLO cuando el juego inicia
    gameArea.addEventListener('mousedown', (event) => {
        event.stopPropagation();

        // Ocultar bala siempre que se dispare
        if (missedShots < 3) {
            bullets[missedShots].style.visibility = 'hidden';
            missedShots++;
        }

        if (event.target === duckElement) {
            playShotWithEchoSimple();
            shotDuck();
        } else {
            playShotWithEchoSimple();
            if (missedShots >= 3) {
                duckFlyAway();
            }
        }
    });

    showIntroDogAnimation(()=>{
        startRound();
    });
}


function showIntroDogAnimation() {
    isDogAnimating = true;
    gameArea.style.pointerEvents = 'none'
    dogIntro.style.display = 'block';
    dogIntro.style.zIndex = '10'

    const dogAudio = new Audio('mp3/duck-hunt-intro-101soundboards.mp3');
    dogAudio.volume = 0.5;
    dogAudio.play().catch(err => {
        console.log("Audio del perro bloqueado hasta interacción:", err);
    });

    // Paso 1: Camina un tramo
    dogIntro.style.animation = 'dog-walk 0.8s steps(3) 3 forwards';
    dogIntro.style.transition = 'left 1.2s linear';
    dogIntro.style.left = '20%';

    setTimeout(() => {
        // Paso 2: Se detiene y olfatea
        dogIntro.style.animation = 'dog-sniff 0.5s steps(2) infinite';
        dogIntro.style.transition = 'none';

        setTimeout(() => {
            // Paso 3: Quita el olfateo y termina de caminar
            dogIntro.style.animation = 'dog-walk 0.8s steps(3) 3 forwards';
            dogIntro.style.transition = 'left 1.2s linear';
            dogIntro.style.left = '40%';

            setTimeout(() => {
                // Paso 4: Se detiene y olfatea por segunda vez
                dogIntro.style.animation = 'dog-sniff 0.5s steps(2) infinite';
                dogIntro.style.transition = 'none';

                setTimeout(() => {
                    // Paso 6: Nueva animación de salto y desaparición
                    dogIntro.style.animation = 'dog-parabola-move 5s ease-out forwards, dog-jump-frames 3.442s steps(3, end)';
                    setTimeout(() => {
                        dogIntro.style.zIndex = '0' ; // Por debajo del fondo
                        }, 2000); // 1000ms = 50% de los 2s

                        // Cuando termina la animación, lo ocultamos completamente
                        setTimeout(() => {
                            dogIntro.style.display = "none";
                            dogIntro.style.zIndex = "10"; // Lo restauramos para próximas animaciones
                            dogIntro.style.left = "10%";
                            isDogAnimating = false;
                            if (typeof callback === "function"){
                                callback();
                            }
                            startRound();
                        }, 4600);
                }, 1500); // 1.5s (0.5s * 3 repeticiones) para el segundo olfateo

            }, 1200); // 1.2s para el segundo tramo de caminata

        }, 1500); // 1.5s (0.5s * 3 repeticiones) para el primer olfateo

    }, 1200); // 1.2s para el primer tramo de caminata
}

function startRound() {
    if (ducksInRound === 10) {
        const achievedRequired = ducksShotInRound >= ducksRequired;
        if (!achievedRequired) {
            showGameOver();
            return;
        }

        const endRoundAudio = new Audio('mp3/next-round-101soundboards.mp3');
        endRoundAudio.volume = 0.5;
        endRoundAudio.play().catch(err => console.log("Audio de fin de ronda bloqueado:", err));

        const roundTextElement = document.getElementById("round-text");
        const currentRoundElement = document.getElementById("current-round");
        roundTextElement.classList.add("round-flash");
        currentRoundElement.classList.add('round-flash-text');
        // Removemos la clase después de la animación para poder reutilizarla
        setTimeout(() => {
            roundTextElement.classList.remove("round-flash");
            currentRoundElement.classList.remove('round-flash');
        }, 3000); // duración = animación * repeticiones

        const endRoundAudioDuration = 3200; // duración estimada
        setTimeout(() => {
            const perfectDuration = checkPerfectBonus(); // 0 si no hay PERFECT!
            const extraDelay = 1500; // tiempo extra para separar PERFECT del perro

            setTimeout(() => {
                round++;
                duckSpeed += 5;
                ducksInRound = 0;
                ducksShotInRound = 0;
                ducksEscapedInRound = 0;
                // 🦆 Aumentar patos requeridos cada 5 rondas, hasta un máximo de 10
                const previousRequired = ducksRequired;

                if (round > 5) {
                    ducksRequired = Math.min(5 + Math.floor((round - 1) / 5), 10);
                } else {
                    ducksRequired = 5;
                }
                updateDucksRequired();
                currentRoundElement.textContent = round;
                // ✨ Si los patos requeridos aumentaron, hacemos parpadear el número
                if (ducksRequired > previousRequired) {
                    const ducksNeededSpan = document.getElementById("ducks-needed");
                    ducksNeededSpan.classList.add("highlight-increase");
                    setTimeout(() => {
                        ducksNeededSpan.classList.remove("highlight-increase");
                    }, 1000); // dura 1 segundo
                };
                // Ahora sí: animación del perro
                showIntroDogAnimation(() => spawnDuck());
            }, perfectDuration + extraDelay);
        }, endRoundAudioDuration);

        return;
    }

    ducksInRound += ducksMode;

    activeDucks = ducksMode;
    for (let i = 0; i < ducksMode; i++){
        spawnDuck();
    }
}



function spawnDuck(){
    bullets.forEach(bullet => bullet.style.visibility = 'visible');
    gameArea.style.pointerEvents = 'auto';
    duckElement.style.display = 'block';
    duckElement.style.pointerEvents = 'auto';
    duckElement.style.zIndex = '1';
    // Probabilidad de vuelo horizontal: 40%
    const useHorizontal = Math.random() < 0.4; // 40% horizontal, 60% hacia arriba

    missedShots = 0;
    duckX = Math.random() * (gameArea.offsetWidth-duckElement.offsetWidth);
    duckY = gameArea.offsetHeight ; // Empieza desde abajo
    duckElement.style.left = `${duckX}px`;
    duckElement.style.top = `${duckY}px`;

    // Dirección inicial aleatoria (izquierda o derecha) y sube
    duckDirectionX = Math.random() < 0.5 ? 1 : -1;
    duckDirectionY = -1;

    // Selecciona un color de pato aleatorio (0, 1, 2)
    const duckColor = Math.floor(Math.random() * 3);
    let animationClass;

    if (useHorizontal) {
        // 40% horizontal
        if (duckColor === 0) animationClass = 'duck-fly-horizontal-pink';
        else if (duckColor === 1) animationClass = 'duck-fly-horizontal-black';
        else if (duckColor === 2) animationClass = 'duck-fly-horizontal-brown';
    } else {
        // 60% hacia arriba
        if (duckColor === 0) animationClass = 'duck-fly-up-pink';
        else if (duckColor === 1) animationClass = 'duck-fly-up-black';
        else if (duckColor === 2) animationClass = 'duck-fly-up-brown';
    }
    // Boost de velocidad horizontal solo si es horizontal
    horizontalBoost = 0;
    if (useHorizontal) {
        horizontalBoost = 3; // puedes ajustar el valor para que se vea natural
    }


    duckElement.style.animation = `${animationClass} 0.12s steps(3) infinite`;

    // Efecto espejo inicial según dirección
    duckElement.style.transform = duckDirectionX === 1
        ? "scale(-3.5, 3.5)" // Derecha → espejado
        : "scale(3.5, 3.5)";  // Izquierda → normal

    // Inicia el movimiento
    // Reproducir sonido de aleteo solo si no está ya sonando
    if (window.userInteracted) {
        flapAudio.currentTime = 0;
        flapAudio.play().catch(err => console.log("Audio bloqueado:", err));
    }
    moveDuck();
    // Timer de escape automático
    if (flyAwayTimer) {
        clearTimeout(flyAwayTimer);
    }  
    flyAwayTimer = setTimeout(() => {
        // Solo si el pato aún está visible y no ha sido abatido
        if (duckElement.style.display !== 'none' && duckElement.style.pointerEvents !== 'none') {
            duckFlyAway();
        }
    }, 14000); // 14 segundos

    // 🔹 Limpiar el timer si el pato es abatido
    duckElement.addEventListener('mousedown', () => {
        clearTimeout(flyAwayTimer);
    }, { once: true });
}

function moveDuck() {
    duckInterval = setInterval(() => {
        if (isPaused) return;
        // Lógica de movimiento
        duckX += (duckSpeed + horizontalBoost ) * duckDirectionX;
        duckY += duckSpeed * duckDirectionY;

        // **1. Lógica de rebote horizontal**
        if (duckX > gameArea.offsetWidth - duckElement.offsetWidth || duckX < 0) {
            duckDirectionX *= -1; // Invierte la dirección
        }
        
        // **2. Aplica la transformación en cada tick del juego**
        // Esta línea es clave. Se ejecuta en cada fotograma para mantener la orientación.
        duckElement.style.transform = `scale(${duckDirectionX === 1 ? 3.5 : -3.5}, 3.5)`;

        // Lógica de rebote vertical
        // Limite inferior (no baja mas alla del 80%)
        const maxBottom = gameArea.offsetHeight * 0.7;
        if (duckY > maxBottom) {
            duckY = maxBottom;
            duckDirectionY = -1; // Comienza a subir
        }

        // Rebote en el techo
        if (duckY < 0) {
            duckY = 0;
            duckDirectionY = 1; // Comienza a bajar
        }
        
        // Actualiza la posición en pantalla
        duckElement.style.left = `${duckX}px`;
        duckElement.style.top = `${duckY}px`;
    }, 50);
}
function shotDuck() {
    gameArea.style.pointerEvents = 'none';
    clearInterval(duckInterval);
    if (flyAwayTimer) {
        clearTimeout(flyAwayTimer);
        flyAwayTimer = null;
    }
    flapAudio.pause();             
    flapAudio.currentTime = 0;

    ducksShot++;
    ducksShotInRound++;
    updateDucksRequired(ducksShotInRound, ducksEscapedInRound, ducksRequired);

    duckDirectionY = 1;
    duckElement.style.zIndex = 1;
    duckElement.style.pointerEvents = 'none';


    // Obtiene el color del pato a partir de su clase de animación actual
    const currentAnimation = duckElement.style.animation;
    let duckColor;
    if (currentAnimation.includes('pink')) {
        duckColor = 'pink';
    } else if (currentAnimation.includes('black')) {
        duckColor = 'black';
    } else if (currentAnimation.includes('brown')) {
        duckColor = 'brown';
    }

    // Suma puntos según el color del pato
    let points = 0;
    if (duckColor === 'pink') {
        points = 1000;
    } else if (duckColor === 'black') {
        points = 500;
    } else if (duckColor === 'brown') {
        points = 1500;
    }
    score +=points
    showHitScoreOverDuck(duckElement,points)
    currentScoreElement.textContent = score;

    // Aplica el sprite de caída estático
    let backgroundPosition;
    if (duckColor === 'pink') {
        backgroundPosition = '0px -235px'; // Posición del primer sprite de caída rosa
    } else if (duckColor === 'black') {
        backgroundPosition = '-125px -235px'; // Posición del primer sprite de caída negro
    } else if (duckColor === 'brown') {
        backgroundPosition = '-259px -235px'; // Posición del primer sprite de caída café
    }

    duckElement.style.animation = 'none';
    duckElement.style.backgroundPosition = backgroundPosition;
    // Espera un momento y luego cambia al segundo sprite y empieza la caída
    setTimeout(() => {
        // *** SEGUNDO CAMBIO DE SPRITE (Pato muerto, segunda posición) ***
        let secondFallSpritePosition;
        if (duckColor === 'pink') {
            secondFallSpritePosition = '-42px -234px'; // Ajustar si es necesario
        } else if (duckColor === 'black') {
            secondFallSpritePosition = '-167px -234px'; // Ajustar si es necesario
        } else if (duckColor === 'brown') {
            secondFallSpritePosition = '-301px -234px'; // Ajustar si es necesario
        }
        duckElement.style.backgroundPosition = secondFallSpritePosition;
        duckFallAudio.currentTime = 0;  // reinicia si acaso estaba sonando
        duckFallAudio.play().catch(err => console.log("Audio de caída bloqueado:", err));
        // Inicia el movimiento de caída (ahora con el segundo sprite)
        duckFallAndReset();
    }, 200); // Pequeña pausa de 200ms para mostrar el primer sprite
}
function showHitScoreOverDuck(duckEl, value) {
    const hitScore = document.createElement("span");
    hitScore.classList.add("hit-score");
    hitScore.textContent = `+${value}`;

    // Posicionar el texto sobre el pato
    const rect = duckEl.getBoundingClientRect();
    hitScore.style.left = `${rect.left + rect.width / 2}px`;
    hitScore.style.top = `${rect.top}px`;
    hitScore.style.transform = 'translate(-50%, 0)'; // centrar horizontalmente

    document.body.appendChild(hitScore);

    // Activar animación de desvanecido
    setTimeout(() => {
        hitScore.classList.add("fade-out");
    }, 50);

    // Eliminar el elemento cuando termina la animación
    setTimeout(() => {
        hitScore.remove();
    }, 1050);
}


function duckFlyAway() {
    // Detiene el movimiento horizontal
    duckElement.style.pointerEvents = 'none';
    gameArea.style.pointerEvents = 'none';
    clearInterval(duckInterval);
    ducksEscapedInRound++;
    updateDucksRequired(ducksShotInRound, ducksEscapedInRound, ducksRequired);
    // Muestra el letrero "FLY AWAY" y cambia el fondo
    flyAwayText.style.display = 'block';
    gameContainer.classList.add('background-fly-away');

    // Obtiene el color del pato
    const currentAnimation = duckElement.style.animation;
    let duckColor;
    if (currentAnimation.includes('pink')) {
        duckColor = 'pink';
    } else if (currentAnimation.includes('black')) {
        duckColor = 'black';
    } else if (currentAnimation.includes('brown')) {
        duckColor = 'brown';
    }

    // Aplica la animación de "fly-away"
    duckElement.style.animation = `duck-fly-away-${duckColor} 0.5s steps(3) infinite`;

    // Cambia la dirección para que suba y acelera
    duckDirectionY = -1; // -1 para ir hacia arriba

    // Inicia un nuevo intervalo para el movimiento de escape
    duckInterval = setInterval(() => {
        duckY += duckSpeedAway * duckDirectionY;
        //duckX += duckSpeedAway * duckDirectionX; // mantiene el movimiento horizontal

        // Actualiza la posición
        duckElement.style.left = `${duckX}px`;
        duckElement.style.top = `${duckY}px`;
        
        updateDucksRequired(ducksShotInRound, ducksEscapedInRound, ducksRequired);
        // Si el pato se va por la parte superior de la pantalla
        if (duckY < -duckElement.offsetHeight) {
            stopDuck();
            flapAudio.pause();
            flapAudio.currentTime = 0;
            // Oculta el letrero y revierte el fondo después de 2 segundos extra
            setTimeout(() => {
                flyAwayText.style.display = 'none';
                gameContainer.classList.remove('background-fly-away');
                
                // Prepara para la siguiente ronda o finaliza el juego
                duckElement.style.display = 'none';
                showLaughingDog();
            }, 1000); // 2 segundos adicionales
        }
    }, 50);
}
function duckFallAndReset() {
    // Distancia restante hasta el suelo
    const remainingDistance = gameArea.offsetHeight - duckY;

    // Queremos que la caída dure 1 segundo = 1000 ms
    // Nuestro intervalo actual es cada 50 ms => 1000 / 50 = 20 pasos
    const steps = 1000 / 50;

    // Calculamos la velocidad exacta según la distancia
    const fallSpeed = remainingDistance / steps;

    let fallInterval = setInterval(() => {
        duckY += fallSpeed * duckDirectionY;
        duckElement.style.top = `${duckY}px`;

        // Si llegó al suelo
        if (duckY > gameArea.offsetHeight) {
            clearInterval(fallInterval);
            // Muestra al perro con el pato donde cayó
            duckFallAudio.onended =() =>{
                setTimeout(() => {
                    showDogWithDuck(duckX);
                },900);
            }
        }
    }, 50);
}

function stopDuck() {
    clearInterval(duckInterval);
}
function showDogWithDuck(duckXPosition) {
    // Sincroniza la posición del perro con la posición de caída del pato
    dogWithDuckElement.style.left = `${duckXPosition}px`
    
    dogWithDuckElement.style.display = 'block';
    
    dogCatchAudio.currentTime = 0;
    dogCatchAudio.play().catch(err => console.log("Audio del perro con pato bloqueado:", err));

    // Aplica la animación de "deslizamiento"
    dogWithDuckElement.style.animation = 'dog-pop-up-down 1.5s linear forwards';
    
    // Oculta al perro y prepara la siguiente ronda después de que termine la animación
    setTimeout(() => {
        dogWithDuckElement.style.display = 'none';
        dogWithDuckElement.style.animation = 'none';
        
        // Oculta el pato y reinicia el juego para la siguiente ronda
        duckElement.style.display = 'none';
        duckElement.style.pointerEvents = 'auto'; // Vuelve a permitir clics
        startRound();
    }, 1500); // El tiempo de espera debe coincidir con la duración de la animación
}
function showLaughingDog() {
    dogLaughingElement.style.display = 'block';
    
    dogLaughAudio.currentTime = 0;
    dogLaughAudio.play().catch(err => console.log("Audio del perro riendo bloqueado:", err));

    // Aplica ambas animaciones: la de sprite y la de movimiento
    dogLaughingElement.style.animation = 'dog-laugh-sprite 0.7s steps(2) infinite, dog-laugh-move 3s linear forwards';

    // Oculta al perro riéndose y empieza la siguiente ronda después de 3 segundos
    setTimeout(() => {
        dogLaughingElement.style.display = 'none';
        dogLaughingElement.style.animation = 'none'; // Resetea las animaciones
        
        duckElement.style.pointerEvents = 'auto'; // Vuelve a permitir clics
        startRound(); // Inicia la siguiente ronda
    }, 3000); // Duración de la animación de movimiento del perro
}
function checkPerfectBonus() {
    const perfectAudioDuration = 700;
    if (ducksShotInRound === 10) {
        score += 10000;
        currentScoreElement.textContent = score;

        // Mostrar mensaje PERFECT!
        const perfectText = document.createElement('div');
        perfectText.textContent = 'PERFECT!';
        perfectText.id = 'perfect-text';
        perfectText.style.position = 'absolute';
        perfectText.style.top = '20%';
        perfectText.style.left = '50%';
        perfectText.style.transform = 'translate(-50%, -50%)';
        perfectText.style.fontSize = '3rem';
        perfectText.style.color = '#fff';
        perfectText.style.textShadow = '4px 4px 0 #000';
        perfectText.style.zIndex = '20';
        gameArea.appendChild(perfectText);

        perfectAudio.currentTime = 0;
        perfectAudio.play().catch(err => console.log("Audio PERFECT bloqueado:", err));
        // Mostrar bonus +10000 justo debajo de PERFECT!
        setTimeout(() => {
            const perfectRect = perfectText.getBoundingClientRect();
            const bonusX = perfectRect.left + perfectRect.width / 2;   // Centro horizontal de PERFECT!
            const bonusY = perfectRect.bottom + 10;                    // Justo debajo de PERFECT!
            showBonusScore("+10000", bonusX, bonusY);
        }, 50);

        // Remover mensaje después de unos segundos
        setTimeout(() => {
            perfectText.remove();
        }, 700);
        return 700;
    }
    return 0;
}

function showBonusScore(text, x, y) {
    const bonusEl = document.createElement("span");
    bonusEl.classList.add("hit-score");
    bonusEl.textContent = text;

    bonusEl.style.position = 'absolute';
    bonusEl.style.left = `${x}px`;
    bonusEl.style.top = `${y}px`;

    // 🔹 Centrado horizontal como en Word
    bonusEl.style.transform = 'translateX(-50%)';
    bonusEl.style.textAlign = 'center'; 

    bonusEl.style.color = "#FFD700"; // dorado
    bonusEl.style.fontSize = "32px";
    bonusEl.style.fontWeight = 'bold';
    bonusEl.style.textShadow = '2px 2px 4px #000';

    document.body.appendChild(bonusEl);

    // Animación de subida y desvanecimiento
    setTimeout(() => {
        bonusEl.classList.add("fade-out");
    }, 50);

    setTimeout(() => {
        bonusEl.remove();
    }, 750);
}
function showGameOver() {
    const gameOverText = document.createElement('div');
    gameOverText.textContent = 'GAME OVER!';
    gameOverText.id = 'game-over-text';
    gameOverText.style.position = 'absolute';
    gameOverText.style.top = '30%';
    gameOverText.style.left = '50%';
    gameOverText.style.transform = 'translate(-50%, -50%)';
    gameOverText.style.fontSize = '3rem';
    gameOverText.style.color = '#FF0000';
    gameOverText.style.textShadow = '4px 4px 0 #000';
    gameOverText.style.zIndex = '20';
    gameArea.appendChild(gameOverText);

    gameContainer.classList.add('background-fly-away'); // reutiliza estilo fly-away para dramatismo

    // Bloquear interacción
    gameArea.style.pointerEvents = 'none';
    duckElement.style.display = 'none';

    const gameOverAudio = new Audio('mp3/lose-101soundboards.mp3'); // reemplaza con tu archivo
    gameOverAudio.volume = 0.5;
    gameOverAudio.play().catch(err => console.log("Audio GAME OVER bloqueado:", err));

    setTimeout(() => {
        dogLaughingElement.style.display = 'block';
        dogLaughingElement.style.top = '65%'; // arriba
        dogLaughingElement.style.left = '50%';
        dogLaughingElement.style.transform = 'translate(-50%, 0)';
        dogLaughingElement.style.zIndex = '2';

        // Animación opcional del perro
        dogLaughingElement.style.animation = 'dog-laugh-sprite 0.7s steps(2) infinite';

        // 4️⃣ Audio diferente al de risa original
        const dogAudioNew = new Audio('mp3/lose-2-101soundboards.mp3'); // nuevo audio
        dogAudioNew.volume = 0.5;
        dogAudioNew.play().catch(err => console.log("Audio del perro GAME OVER bloqueado:", err));

        // 🔹 Al terminar el segundo audio, reinicia el juego
        dogAudioNew.onended = () => {
            location.reload(); // recarga la página para reiniciar el juego
        };
        
    }, 1800);

    // Opcional: detener audios y animaciones
    flapAudio.pause();
    flapAudio.currentTime = 0;
}


