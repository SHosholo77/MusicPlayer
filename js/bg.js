
function setup() {
  createCanvas(windowWidth, windowHeight, canvasBg);
  frameRate(60);
  createSpirals();
}

function draw() {
  canvasWidth = windowWidth;
  canvasHeight = windowHeight;
  background(bgColor);

  const safeDelta = min(deltaTime || 16.67, 50);
  const frameFactor = min(safeDelta / 16.67, 3);

  if (roundsEnable) {
    const xEffect = map(mouseX, 0, width, 0.01, 2);
    const yEffect = map(mouseY, 0, height, 0.01, 2);

    targetRounds = (xEffect + yEffect) / 2;
    rounds = lerp(rounds, targetRounds, roundsSmoothness);
  } else if (customRounds !== null) {
    rounds = customRounds;
  } else {
    rounds = 0.04;
  }

  for (const spiral of spirals) {
    let targetX = spiral.baseX;
    let targetY = spiral.baseY;

    if (rgbEnabled) {
      targetX += (mouseX - spiral.baseX) * spiral.followStrength;
      targetY += (mouseY - spiral.baseY) * spiral.followStrength;
    }

    const smoothing = 1 - Math.pow(1 - spiral.followSmoothness, frameFactor);
    spiral.drawX += (targetX - spiral.drawX) * smoothing;
    spiral.drawY += (targetY - spiral.drawY) * smoothing;

    if (Math.hypot(targetX - spiral.drawX, targetY - spiral.drawY) < 0.01) {
      spiral.drawX = targetX;
      spiral.drawY = targetY;
    }

    drawSpiral({
      ...spiral,
      x: spiral.drawX,
      y: spiral.drawY,
    });
  }

  Grid(windowWidth, windowHeight, rect);
}