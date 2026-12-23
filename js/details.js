// js/details.js

const mouseObj = {
    x: undefined,
    y: undefined,
};

let isSettingsOpen = false;

const menuTimeline = gsap.timeline({
    paused: true,
    reversed: true,
});

menuTimeline.set(setting, {
    display: "flex",
    duration: 0,
});

menuTimeline.set(player, {
    display: "none",
}, 0);

menuTimeline.to(".menu .line:nth-child(1)", {
    y: 9,
    rotation: 45,
    duration: 0.3,
    ease: "power2.inOut",
});

menuTimeline.to(".menu .line:nth-child(2)", {
    opacity: 0,
    duration: 0.2,
}, "<");

menuTimeline.to(".menu .line:nth-child(3)", {
    y: -8,
    rotation: -45,
    duration: 0.3,
    ease: "power2.inOut",
}, "<");

const blinking = gsap.to(lines, {
    background: "red",
    boxShadow: "0 0 5px red",
    duration: 0.5,
    repeat: -1,
    yoyo: true,
    paused: true,
    ease: "power1.inOut",
});


$(window).on("mousemove", (e) => {
    mouseObj.x = e.clientX;
    mouseObj.y = e.clientY;
});

const lerpFn = (current, target, factor) => {
    return current * (1 - factor) + target * factor;
};

const calculateDistance = (x1, y1, x2, y2) => {
    return Math.hypot(x2 - x1, y2 - y1);
};

const magneticInstances = [];

class MagneticEffect {
    constructor(element) {
        this.element = element;
        this.triggerArea = 150;
        this.interpolationFactor = 0.2;
        this.isPaused = false;
        this.lerpingData = {
            x: { current: 0, target: 0 },
            y: { current: 0, target: 0 },
        };
        this.watchMouseMove();
    }

    getBaseCenter() {
        const rect = this.element.getBoundingClientRect();
        return {
            x: rect.left - this.lerpingData.x.current + rect.width / 2,
            y: rect.top - this.lerpingData.y.current + rect.height / 2,
        };
    }

    reset() {
        this.isPaused = true;
        this.lerpingData.x = { current: 0, target: 0 };
        this.lerpingData.y = { current: 0, target: 0 };
        gsap.killTweensOf(this.element, "x,y");
        gsap.set(this.element, { x: 0, y: 0 });
    }

    watchMouseMove() {
        $(window).on("mousemove", () => {
            if (this.isPaused) {
                this.isPaused = false;
            }
        });
    }

    update(isWinner) {
        if (this.isPaused || mouseObj.x === undefined || !this.element) return;

        const center = this.getBaseCenter();
        const distance = calculateDistance(mouseObj.x, mouseObj.y, center.x, center.y);
        const targetHolder = { x: 0, y: 0 };

        if (isWinner && distance < this.triggerArea) {
            targetHolder.x = (mouseObj.x - center.x) * 0.1;
            targetHolder.y = (mouseObj.y - center.y) * 0.1;
        }

        this.lerpingData.x.target = targetHolder.x;
        this.lerpingData.y.target = targetHolder.y;

        for (const item in this.lerpingData) {
            this.lerpingData[item].current = lerpFn(
                this.lerpingData[item].current,
                this.lerpingData[item].target,
                this.interpolationFactor
            );
        }

        gsap.to(this.element, {
            x: this.lerpingData.x.current,
            y: this.lerpingData.y.current,
            duration: 0.35,
            ease: "power4.out"
        });
    }
}

buttonClass.forEach((b) => {
    magneticInstances.push(new MagneticEffect(b));
});

function renderMagnetics() {
    requestAnimationFrame(renderMagnetics);

    if (mouseObj.x === undefined) return;

    let winner = null;
    let bestDistance = Infinity;

    for (const instance of magneticInstances) {
        if (instance.isPaused || !instance.element) continue;
        const center = instance.getBaseCenter();
        const dist = calculateDistance(mouseObj.x, mouseObj.y, center.x, center.y);
        if (dist < instance.triggerArea && dist < bestDistance) {
            bestDistance = dist;
            winner = instance;
        }
    }

    for (const instance of magneticInstances) {
        instance.update(instance === winner);
    }
}

renderMagnetics();

$(menuButton).on("click", function () {
    isSettingsOpen = !isSettingsOpen;

    if (isSettingsOpen) {
        menuTimeline.play();
        blinking.restart();
    } else {
        menuTimeline.reverse();
        blinking.pause();
        gsap.set(lines, {
            background: "#000",
            boxShadow: "none",
        });
    }

    magneticInstances.forEach((instance) => instance.reset());
});


