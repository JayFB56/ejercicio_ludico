class CarSimulator {
    constructor() {
        this.state = {
            power: false,
            IN1: 0,
            IN2: 0,
            IN3: 0,
            IN4: 0,
            ENA: false,
            ENB: false,
            speedA: 0,
            speedB: 0
        };

        this.motorState = {
            A: 'stopped',
            B: 'stopped'
        };

        this.wheelRotation = {
            A: 0,
            B: 0
        };

        this.carState = 'idle';
        this.animationFrameId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateAllDisplays();
        this.startAnimationLoop();
    }

    setupEventListeners() {
        document.querySelector('.power-toggle').addEventListener('click', (e) => this.togglePower(e));
        document.querySelectorAll('.pin-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => this.togglePin(e));
        });
        document.querySelectorAll('.enable-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => this.toggleEnable(e));
        });
        document.querySelectorAll('.speed-slider').forEach(slider => {
            slider.addEventListener('input', (e) => this.updateSpeed(e));
        });
        document.querySelector('.drive-btn').addEventListener('click', () => this.simulate());
        document.querySelector('.reset-btn').addEventListener('click', () => this.reset());
    }

    togglePower(event) {
        const btn = event.target;
        this.state.power = !this.state.power;
        btn.setAttribute('data-state', this.state.power ? 'on' : 'off');
        btn.textContent = this.state.power ? 'ENCENDIDO' : 'APAGADO';

        if (!this.state.power) {
            this.state.speedA = 0;
            this.state.speedB = 0;
            this.state.ENA = false;
            this.state.ENB = false;
            this.motorState.A = 'stopped';
            this.motorState.B = 'stopped';
            this.updateAllSliders();
            this.updateAllEnableButtons();
        }

        this.updateAllDisplays();
    }

    togglePin(event) {
        if (!this.state.power) return;

        const btn = event.target;
        const pin = btn.getAttribute('data-pin');
        const value = parseInt(btn.getAttribute('data-value'));
        const newValue = value === 0 ? 1 : 0;

        btn.setAttribute('data-value', newValue);
        btn.textContent = newValue;
        this.state[pin] = newValue;

        this.updateAllDisplays();
    }

    toggleEnable(event) {
        if (!this.state.power) return;

        const btn = event.target;
        const motor = btn.getAttribute('data-motor');
        const state = btn.getAttribute('data-state') === 'on';
        const newState = !state;

        btn.setAttribute('data-state', newState ? 'on' : 'off');
        btn.textContent = newState ? 'ENCENDIDO' : 'APAGADO';
        this.state[`EN${motor}`] = newState;

        if (!newState) {
            this.motorState[motor] = 'stopped';
        }

        this.updateAllDisplays();
    }

    updateSpeed(event) {
        if (!this.state.power) {
            event.target.value = 0;
            return;
        }

        const motor = event.target.getAttribute('data-motor');
        const value = parseInt(event.target.value);
        this.state[`speed${motor}`] = value;

        const valueDisplay = document.querySelector(`.speed-value[data-motor="${motor}"]`);
        valueDisplay.textContent = value + '%';

        this.updateAllDisplays();
    }

    updateAllSliders() {
        document.querySelectorAll('.speed-slider').forEach(slider => {
            const motor = slider.getAttribute('data-motor');
            slider.value = this.state[`speed${motor}`];
            const valueDisplay = document.querySelector(`.speed-value[data-motor="${motor}"]`);
            valueDisplay.textContent = this.state[`speed${motor}`] + '%';
        });
    }

    updateAllEnableButtons() {
        document.querySelectorAll('.enable-toggle').forEach(btn => {
            const motor = btn.getAttribute('data-motor');
            const isEnabled = this.state[`EN${motor}`];
            btn.setAttribute('data-state', isEnabled ? 'on' : 'off');
            btn.textContent = isEnabled ? 'ON' : 'OFF';
        });
    }

    calculateMotorStates() {
        const { IN1, IN2, IN3, IN4, ENA, ENB, speedA, speedB, power } = this.state;

        if (!power) {
            this.motorState.A = 'stopped';
            this.motorState.B = 'stopped';
            return;
        }

        if (ENA && speedA > 0) {
            if (IN1 === 1 && IN2 === 0) {
                this.motorState.A = 'rotating-forward';
            } else if (IN1 === 0 && IN2 === 1) {
                this.motorState.A = 'rotating-backward';
            } else {
                this.motorState.A = 'stopped';
            }
        } else {
            this.motorState.A = 'stopped';
        }

        if (ENB && speedB > 0) {
            if (IN3 === 1 && IN4 === 0) {
                this.motorState.B = 'rotating-forward';
            } else if (IN3 === 0 && IN4 === 1) {
                this.motorState.B = 'rotating-backward';
            } else {
                this.motorState.B = 'stopped';
            }
        } else {
            this.motorState.B = 'stopped';
        }
    }

    calculateCarState() {
        const { A, B } = this.motorState;

        if (A === 'stopped' && B === 'stopped') {
            this.carState = 'idle';
        } else if (A === 'rotating-forward' && B === 'rotating-forward') {
            this.carState = 'moving-forward';
        } else if (A === 'rotating-backward' && B === 'rotating-backward') {
            this.carState = 'moving-backward';
        } else if (A === 'rotating-forward' && B === 'stopped') {
            this.carState = 'turning-right';
        } else if (A === 'stopped' && B === 'rotating-forward') {
            this.carState = 'turning-left';
        } else if (A === 'rotating-backward' && B === 'stopped') {
            this.carState = 'turning-backward-right';
        } else if (A === 'stopped' && B === 'rotating-backward') {
            this.carState = 'turning-backward-left';
        } else if (A === 'rotating-forward' && B === 'rotating-backward') {
            this.carState = 'spinning';
        } else if (A === 'rotating-backward' && B === 'rotating-forward') {
            this.carState = 'spinning';
        } else {
            this.carState = 'idle';
        }
    }

    updateWheelAnimations() {
    }

    startAnimationLoop() {
        const animate = () => {
            if (this.motorState.A === 'rotating-forward') {
                this.wheelRotation.A += (this.state.speedA / 100) * 8;
            } else if (this.motorState.A === 'rotating-backward') {
                this.wheelRotation.A -= (this.state.speedA / 100) * 8;
            }

            if (this.motorState.B === 'rotating-forward') {
                this.wheelRotation.B += (this.state.speedB / 100) * 8;
            } else if (this.motorState.B === 'rotating-backward') {
                this.wheelRotation.B -= (this.state.speedB / 100) * 8;
            }

            this.applyWheelRotations();
            this.animationFrameId = requestAnimationFrame(animate);
        };
        animate();
    }

    applyWheelRotations() {
        const wheelLeft = document.querySelector('.wheel-left');
        const wheelRight = document.querySelector('.wheel-right');

        if (wheelLeft) {
            wheelLeft.setAttribute('transform', `translate(-60, 35) rotate(${this.wheelRotation.A} 0 0)`);
        }

        if (wheelRight) {
            wheelRight.setAttribute('transform', `translate(60, 35) rotate(${this.wheelRotation.B} 0 0)`);
        }
    }

    updateCarAnimation() {
        if (this.carState === 'moving-forward' || this.carState === 'moving-backward') {
            this.spawnDust();
        }
    }

    updateStatusDisplay() {
        const leftStatus = document.querySelector('.left-status');
        const rightStatus = document.querySelector('.right-status');
        const carStateText = document.querySelector('.car-state');

        const getStatusText = (motor) => {
            if (this.motorState[motor] === 'rotating-forward') {
                return 'Adelante ▶';
            } else if (this.motorState[motor] === 'rotating-backward') {
                return 'Atrás ◀';
            } else {
                return 'Detenido';
            }
        };

        leftStatus.textContent = getStatusText('A');
        rightStatus.textContent = getStatusText('B');

        let carStatusText = '';
        let isInactive = false;
        if (this.carState === 'moving-forward') {
            carStatusText = 'Estado del Carro: AVANZANDO 🚗';
        } else if (this.carState === 'moving-backward') {
            carStatusText = 'Estado del Carro: RETROCEDIENDO 🚗';
        } else if (this.carState === 'turning-right' || this.carState === 'turning-backward-right') {
            carStatusText = 'Estado del Carro: GIRANDO DERECHA ↻';
        } else if (this.carState === 'turning-left' || this.carState === 'turning-backward-left') {
            carStatusText = 'Estado del Carro: GIRANDO IZQUIERDA ↺';
        } else if (this.carState === 'spinning') {
            carStatusText = 'Estado del Carro: ¡GIRANDO! 🌀';
        } else {
            carStatusText = 'Estado del Carro: INACTIVO';
            isInactive = true;
        }

        carStateText.textContent = carStatusText;
        carStateText.classList.remove('car-state-active', 'car-state-inactive');
        carStateText.classList.add(isInactive ? 'car-state-inactive' : 'car-state-active');
    }

    updateOutputPins() {
        const { IN1, IN2, IN3, IN4, power } = this.state;
        const { ENA, ENB } = this.state;

        const outputs = {
            OUT1: power && ENA ? IN1 : 0,
            OUT2: power && ENA ? IN2 : 0,
            OUT3: power && ENB ? IN3 : 0,
            OUT4: power && ENB ? IN4 : 0
        };

        Object.entries(outputs).forEach(([pin, value]) => {
            const led = document.querySelector(`.pin-led[data-pin="${pin}"]`);
            led.classList.remove('high', 'low');
            if (value === 1) {
                led.classList.add('high');
            } else {
                led.classList.add('low');
            }
        });
    }

    updatePolarity() {
        const polarityA = document.querySelector('.polarity[data-motor="A"]');
        const polarityB = document.querySelector('.polarity[data-motor="B"]');

        const getPolarity = (motor) => {
            const in1 = motor === 'A' ? this.state.IN1 : this.state.IN3;
            const in2 = motor === 'A' ? this.state.IN2 : this.state.IN4;

            if (in1 === 1 && in2 === 0) {
                return '+ | -';
            } else if (in1 === 0 && in2 === 1) {
                return '- | +';
            } else {
                return '± | ±';
            }
        };

        polarityA.textContent = getPolarity('A');
        polarityB.textContent = getPolarity('B');

        if ((this.state.IN1 === 1 && this.state.IN2 === 1) || (this.state.IN1 === 0 && this.state.IN2 === 0)) {
            polarityA.classList.remove('reversed');
        } else if (this.state.IN1 === 0 && this.state.IN2 === 1) {
            polarityA.classList.add('reversed');
        } else {
            polarityA.classList.remove('reversed');
        }

        if ((this.state.IN3 === 1 && this.state.IN4 === 1) || (this.state.IN3 === 0 && this.state.IN4 === 0)) {
            polarityB.classList.remove('reversed');
        } else if (this.state.IN3 === 0 && this.state.IN4 === 1) {
            polarityB.classList.add('reversed');
        } else {
            polarityB.classList.remove('reversed');
        }
    }

    updateInfoPanel() {
        document.querySelector('[data-info="power"]').textContent = this.state.power ? 'ENCENDIDO' : 'APAGADO';
        document.querySelector('[data-info="speedA"]').textContent = this.state.speedA + '%';
        document.querySelector('[data-info="speedB"]').textContent = this.state.speedB + '%';
        document.querySelector('[data-info="enableA"]').textContent = this.state.ENA ? 'ENCENDIDO' : 'APAGADO';
        document.querySelector('[data-info="enableB"]').textContent = this.state.ENB ? 'ENCENDIDO' : 'APAGADO';
    }

    updateAllDisplays() {
        this.calculateMotorStates();
        this.calculateCarState();
        this.updateWheelAnimations();
        this.updateCarAnimation();
        this.updateStatusDisplay();
        this.updateOutputPins();
        this.updatePolarity();
        this.updateInfoPanel();
    }

    spawnDust() {
        const dustParticles = document.querySelectorAll('.dust');
        dustParticles.forEach((dust, index) => {
            const offsetX = dust.getAttribute('cx-offset');
            const offsetY = dust.getAttribute('cy-offset');
            const newDust = dust.cloneNode();
            newDust.setAttribute('cx', offsetX);
            newDust.setAttribute('cy', offsetY);
            newDust.style.animation = 'none';
            dust.parentElement.appendChild(newDust);

            setTimeout(() => {
                newDust.style.animation = 'dustFloat 1s ease-out forwards';
            }, 10);

            setTimeout(() => {
                newDust.remove();
            }, 1000);
        });
    }

    simulate() {
        this.updateAllDisplays();
    }

    reset() {
        this.state = {
            power: false,
            IN1: 0,
            IN2: 0,
            IN3: 0,
            IN4: 0,
            ENA: false,
            ENB: false,
            speedA: 0,
            speedB: 0
        };

        this.motorState = {
            A: 'stopped',
            B: 'stopped'
        };

        this.wheelRotation = {
            A: 0,
            B: 0
        };

        this.carState = 'idle';

        document.querySelector('.power-toggle').setAttribute('data-state', 'off');
        document.querySelector('.power-toggle').textContent = 'APAGADO';

        document.querySelectorAll('.pin-toggle').forEach(btn => {
            btn.setAttribute('data-value', '0');
            btn.textContent = '0';
        });

        this.updateAllEnableButtons();
        this.updateAllSliders();
        this.applyWheelRotations();
        this.updateAllDisplays();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new CarSimulator();
});
